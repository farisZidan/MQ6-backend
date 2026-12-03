import { Injectable, Inject } from '@nestjs/common';
import type { IDeviceRepository } from '../ports/device.repository.port';
import { DEVICE_REPOSITORY_PORT } from '../ports/device.repository.port';

export interface SystemHealthResult {
  status: 'ok' | 'error';
  timestamp: string;
  services: {
    database: 'UP' | 'DOWN';
    backend: 'UP';
  };
}

@Injectable()
export class GetSystemHealthUseCase {
  constructor(
    @Inject(DEVICE_REPOSITORY_PORT)
    private readonly deviceRepo: IDeviceRepository,
  ) {}

  async execute(): Promise<SystemHealthResult> {
    let dbStatus: 'UP' | 'DOWN' = 'UP';
    try {
      await this.deviceRepo.ping();
    } catch {
      dbStatus = 'DOWN';
    }

    return {
      status: dbStatus === 'UP' ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      services: {
        database: dbStatus,
        backend: 'UP',
      },
    };
  }
}
