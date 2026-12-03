import { Injectable, Logger, Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { SensorReadingEntity } from '../../infrastructure/database/entities/sensor-reading.entity';
import { DeviceEntity } from '../../infrastructure/database/entities/device.entity';
import { GasEventEntity } from '../../infrastructure/database/entities/gas-event.entity';
import { DashboardGateway } from '../../presentation/websocket/dashboard.gateway';
import { SYSTEM_SETTING_REPOSITORY_PORT } from '../ports/system-setting.repository.port';
import { SendDangerAlertUseCase } from './send-danger-alert.use-case';
import type { ISystemSettingRepository } from '../ports/system-setting.repository.port';
import {
  GasClassifier,
  GasStatusType,
} from '../../domain/services/gas-classifier.service';

export interface TelemetryPayloadDto {
  messageId: string;
  deviceCode: string;
  rawValue: number;
  capturedAt: string;
  firmwareVersion?: string;
}

@Injectable()
export class IngestTelemetryUseCase {
  private readonly logger = new Logger(IngestTelemetryUseCase.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly dashboardGateway: DashboardGateway,
    @Inject(SYSTEM_SETTING_REPOSITORY_PORT)
    private readonly settingRepo: ISystemSettingRepository,
    private readonly sendDangerAlertUseCase: SendDangerAlertUseCase,
  ) {}

  async execute(payload: TelemetryPayloadDto): Promise<void> {
    const receivedAt = new Date();

    if (
      !payload ||
      !payload.messageId ||
      !payload.deviceCode ||
      payload.rawValue === undefined ||
      payload.rawValue === null ||
      !payload.capturedAt
    ) {
      this.logger.warn(`[Ingest Rejected] Payload missing required fields`);
      return;
    }

    const dbSettings = await this.settingRepo.getSettings();

    const classifier = new GasClassifier({
      warningThreshold: dbSettings.warningThreshold,
      dangerThreshold: dbSettings.dangerThreshold,
      hysteresisMargin: dbSettings.hysteresisMargin,
      adcMaxValue: dbSettings.adcMaxValue,
    });

    if (!classifier.isValidRawValue(payload.rawValue)) {
      this.logger.warn(
        `[Ingest Rejected] Invalid ADC rawValue (${payload.rawValue})`,
      );
      return;
    }

    if (!classifier.isValidCapturedAt(payload.capturedAt, receivedAt)) {
      this.logger.warn(`[Ingest Rejected] Invalid capturedAt timestamp`);
      return;
    }

    const { messageId, deviceCode, rawValue, capturedAt, firmwareVersion } =
      payload;

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    let resolvedDeviceId = '';
    let eventToEmitGas: GasEventEntity | null = null;
    let isStatusChanged = false;
    let isDeviceReconnected = false;
    let nextGasStatus: GasStatusType = 'NORMAL';

    try {
      let device = await queryRunner.manager.findOneBy(DeviceEntity, {
        deviceCode,
      });

      if (!device) {
        device = queryRunner.manager.create(DeviceEntity, {
          deviceCode,
          name: `Device ${deviceCode}`,
          isActive: true,
          connectionStatus: 'ONLINE',
          firmwareVersion: firmwareVersion || undefined,
        });
        await queryRunner.manager.save(device);
      }

      resolvedDeviceId = device.id;

      const existingReading = await queryRunner.manager.findOne(
        SensorReadingEntity,
        {
          where: { deviceId: device.id, messageId },
        },
      );

      if (existingReading) {
        await queryRunner.rollbackTransaction();
        return;
      }

      const lastReading = await queryRunner.manager.findOne(
        SensorReadingEntity,
        {
          where: { deviceId: device.id },
          order: { capturedAt: 'DESC' },
        },
      );
      const previousGasStatus =
        (lastReading?.gasStatus as GasStatusType) || 'NORMAL';

      nextGasStatus = classifier.classifyWithHysteresis(
        rawValue,
        previousGasStatus,
      );

      const reading = queryRunner.manager.create(SensorReadingEntity, {
        deviceId: device.id,
        messageId,
        rawValue,
        gasStatus: nextGasStatus,
        capturedAt: new Date(capturedAt),
        receivedAt,
      });
      await queryRunner.manager.save(reading);

      if (previousGasStatus !== nextGasStatus) {
        isStatusChanged = true;
        const severity =
          nextGasStatus === 'DANGER'
            ? 'CRITICAL'
            : nextGasStatus === 'WARNING'
              ? 'WARNING'
              : 'INFO';
        eventToEmitGas = queryRunner.manager.create(GasEventEntity, {
          deviceId: device.id,
          eventType: 'GAS_STATUS_CHANGED',
          severity,
          previousStatus: previousGasStatus,
          currentStatus: nextGasStatus,
          description: `Status gas berubah dari ${previousGasStatus} menjadi ${nextGasStatus} (ADC: ${rawValue})`,
          occurredAt: new Date(capturedAt),
        });
        await queryRunner.manager.save(eventToEmitGas);
      }

      if (device.connectionStatus === 'OFFLINE') {
        isDeviceReconnected = true;
        const onlineEvent = queryRunner.manager.create(GasEventEntity, {
          deviceId: device.id,
          eventType: 'DEVICE_ONLINE',
          severity: 'INFO',
          description: `Perangkat ${deviceCode} kembali ONLINE`,
          occurredAt: receivedAt,
        });
        await queryRunner.manager.save(onlineEvent);
      }

      device.lastSeenAt = receivedAt;
      device.connectionStatus = 'ONLINE';
      if (firmwareVersion) device.firmwareVersion = firmwareVersion;
      await queryRunner.manager.save(device);

      await queryRunner.commitTransaction();
    } catch (err: any) {
      await queryRunner.rollbackTransaction();
      if (err?.code === '23505') {
        this.logger.warn(`[Deduplication DB Constraint] Duplicate message ID`);
      } else {
        this.logger.error(
          `[Ingest Error] Transaction failed: ${err?.message || err}`,
        );
      }
      return;
    } finally {
      await queryRunner.release();
    }

    this.dashboardGateway.sendSensorUpdate({
      deviceId: resolvedDeviceId,
      deviceCode,
      rawValue,
      gasStatus: nextGasStatus,
      capturedAt,
      receivedAt,
    });

    if (isStatusChanged && eventToEmitGas) {
      const eventPayload = {
        id: eventToEmitGas.id,
        deviceId: resolvedDeviceId,
        deviceCode,
        eventType: eventToEmitGas.eventType,
        severity: eventToEmitGas.severity,
        previousStatus: eventToEmitGas.previousStatus,
        currentStatus: eventToEmitGas.currentStatus,
        description: eventToEmitGas.description,
        occurredAt: eventToEmitGas.occurredAt,
        createdAt: eventToEmitGas.createdAt,
      };
      this.dashboardGateway.server.emit('gas:status-change', eventPayload);
      this.dashboardGateway.server.emit('event:new', eventPayload);

      if (nextGasStatus === 'DANGER') {
        this.sendDangerAlertUseCase
          .execute(resolvedDeviceId, rawValue, nextGasStatus)
          .catch((err) => {
            this.logger.error(
              `[Alert Error] Gagal kirim Telegram: ${err.message}`,
            );
          });
      }
    }

    if (isDeviceReconnected) {
      this.dashboardGateway.server.emit('device:status', {
        deviceId: resolvedDeviceId,
        deviceCode,
        status: 'ONLINE',
        lastSeen: receivedAt,
      });
    }
  }
}
