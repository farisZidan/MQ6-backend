import { Injectable, Inject } from '@nestjs/common';
import type { IDeviceRepository } from '../ports/device.repository.port';
import { DEVICE_REPOSITORY_PORT } from '../ports/device.repository.port';

@Injectable()
export class GetDeviceStatusUseCase {
  constructor(
    @Inject(DEVICE_REPOSITORY_PORT)
    private readonly deviceRepo: IDeviceRepository,
  ) {}

  async execute() {
    return this.deviceRepo.findAll();
  }
}