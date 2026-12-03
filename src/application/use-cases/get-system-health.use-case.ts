import { Injectable, Inject } from '@nestjs/common';
import type { IDeviceRepository } from '../ports/device.repository.port';
import { DEVICE_REPOSITORY_PORT } from '../ports/device.repository.port';

@Injectable()
export class GetSystemHealthUseCase {
  constructor(
    @Inject(DEVICE_REPOSITORY_PORT)
    private readonly deviceRepo: IDeviceRepository,
  ) {}

  async execute() {
    let dbStatus = 'UP';
    try {
      // Simple query to check database connectivity
      await this.deviceRepo.findAll();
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