import { Injectable, Inject } from '@nestjs/common';
import type { ISensorReadingRepository } from '../ports/sensor-reading.repository.port';
import { SENSOR_READING_REPOSITORY_PORT } from '../ports/sensor-reading.repository.port';

@Injectable()
export class GetLatestReadingUseCase {
  constructor(
    @Inject(SENSOR_READING_REPOSITORY_PORT)
    private readonly readingRepo: ISensorReadingRepository,
  ) {}

  async execute() {
    return this.readingRepo.findLatest();
  }
}