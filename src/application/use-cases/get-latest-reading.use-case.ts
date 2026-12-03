import { Injectable, Inject } from '@nestjs/common';
import type { ISensorReadingRepository } from '../ports/sensor-reading.repository.port';
import { SENSOR_READING_REPOSITORY_PORT } from '../ports/sensor-reading.repository.port';
import type { DeviceStatusResult } from './get-device-status.use-case';

export interface LatestReadingResult {
  id: string;
  deviceId: string;
  messageId: string;
  rawValue: number;
  gasStatus: string;
  capturedAt: Date;
  receivedAt: Date;
  createdAt: Date;
  device?: DeviceStatusResult;
}

@Injectable()
export class GetLatestReadingUseCase {
  constructor(
    @Inject(SENSOR_READING_REPOSITORY_PORT)
    private readonly readingRepo: ISensorReadingRepository,
  ) {}

  async execute(): Promise<LatestReadingResult | null> {
    const latest = await this.readingRepo.findLatest();
    if (!latest) return null;

    return {
      id: latest.id,
      deviceId: latest.deviceId,
      messageId: latest.messageId,
      rawValue: latest.rawValue,
      gasStatus: latest.gasStatus,
      capturedAt: latest.capturedAt,
      receivedAt: latest.receivedAt,
      createdAt: latest.createdAt,
      ...(latest.device
        ? {
            device: {
              id: latest.device.id,
              deviceCode: latest.device.deviceCode,
              name: latest.device.name,
              isActive: latest.device.isActive,
              lastSeenAt: latest.device.lastSeenAt,
              connectionStatus: latest.device.connectionStatus,
              firmwareVersion: latest.device.firmwareVersion,
              createdAt: latest.device.createdAt,
              updatedAt: latest.device.updatedAt,
            },
          }
        : {}),
    };
  }
}
