import { Injectable, Inject } from '@nestjs/common';
import type { IDeviceRepository } from '../ports/device.repository.port';
import { DEVICE_REPOSITORY_PORT } from '../ports/device.repository.port';

export interface DeviceStatusResult {
  id: string;
  deviceCode: string;
  name: string;
  isActive: boolean;
  lastSeenAt: Date | null;
  connectionStatus: string;
  firmwareVersion: string | null;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class GetDeviceStatusUseCase {
  constructor(
    @Inject(DEVICE_REPOSITORY_PORT)
    private readonly deviceRepo: IDeviceRepository,
  ) {}

  async execute(): Promise<DeviceStatusResult[]> {
    const devices = await this.deviceRepo.findAll();
    return devices.map((d) => ({
      id: d.id,
      deviceCode: d.deviceCode,
      name: d.name,
      isActive: d.isActive,
      lastSeenAt: d.lastSeenAt ?? null,
      connectionStatus: d.connectionStatus,
      firmwareVersion: d.firmwareVersion ?? null,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));
  }
}
