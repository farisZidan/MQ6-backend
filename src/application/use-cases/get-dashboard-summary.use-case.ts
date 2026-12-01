import { Injectable, Inject } from '@nestjs/common';
import type { ISensorReadingRepository } from '../ports/sensor-reading.repository.port';
import { SENSOR_READING_REPOSITORY_PORT } from '../ports/sensor-reading.repository.port';
import type { IDeviceRepository } from '../ports/device.repository.port';
import { DEVICE_REPOSITORY_PORT } from '../ports/device.repository.port';
import type { IGasEventRepository } from '../ports/gas-event.repository.port';
import { GAS_EVENT_REPOSITORY_PORT } from '../ports/gas-event.repository.port';

@Injectable()
export class GetDashboardSummaryUseCase {
  constructor(
    @Inject(SENSOR_READING_REPOSITORY_PORT)
    private readonly readingRepo: ISensorReadingRepository,
    @Inject(DEVICE_REPOSITORY_PORT)
    private readonly deviceRepo: IDeviceRepository,
    @Inject(GAS_EVENT_REPOSITORY_PORT)
    private readonly eventRepo: IGasEventRepository,
  ) {}

  async execute() {
    const latestReading = await this.readingRepo.findLatest();
    const devices = await this.deviceRepo.findAll();
    const [recentEvents] = await this.eventRepo.findRecent(1, 5);

    const deviceMap = new Map(devices.map((d) => [d.id, d]));
    const primaryDevice = devices[0] || null;

    const readingDevice =
      latestReading?.device ||
      (latestReading?.deviceId
        ? deviceMap.get(latestReading.deviceId)
        : null) ||
      null;

    return {
      latestReading: latestReading
        ? {
            readingId: latestReading.id,
            deviceId: latestReading.deviceId || readingDevice?.id || null,
            deviceCode: readingDevice?.deviceCode || null,
            deviceName: readingDevice?.name || null,
            messageId: latestReading.messageId,
            rawValue: latestReading.rawValue,
            gasStatus: latestReading.gasStatus,
            capturedAt: latestReading.capturedAt,
            receivedAt: latestReading.receivedAt,
          }
        : null,
      deviceStatus: primaryDevice
        ? {
            deviceId: primaryDevice.id,
            deviceCode: primaryDevice.deviceCode,
            deviceName: primaryDevice.name,
            status: primaryDevice.connectionStatus,
            lastSeenAt: primaryDevice.lastSeenAt,
            firmwareVersion: primaryDevice.firmwareVersion,
          }
        : {
            deviceId: null,
            deviceCode: null,
            deviceName: null,
            status: 'UNKNOWN',
            lastSeenAt: null,
            firmwareVersion: null,
          },
      recentEvents: recentEvents.map((e) => {
        const eventDevice = e.deviceId ? deviceMap.get(e.deviceId) : null;
        return {
          eventId: e.id,
          deviceId: e.deviceId,
          deviceCode: eventDevice?.deviceCode || null,
          eventType: e.eventType,
          severity: e.severity,
          previousStatus: e.previousStatus,
          currentStatus: e.currentStatus,
          description: e.description,
          occurredAt: e.occurredAt,
        };
      }),
    };
  }
}
