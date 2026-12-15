import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { SensorReadingEntity } from '../entities/sensor-reading.entity';
import { TypeOrmSensorReadingRepository } from './typeorm-sensor-reading.repository';

describe('TypeOrmSensorReadingRepository', () => {
  let repository: TypeOrmSensorReadingRepository;
  let findAndCount: jest.Mock;

  beforeEach(async () => {
    findAndCount = jest.fn().mockResolvedValue([[], 0]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmSensorReadingRepository,
        {
          provide: getRepositoryToken(SensorReadingEntity),
          useValue: { findAndCount },
        },
      ],
    }).compile();

    repository = module.get(TypeOrmSensorReadingRepository);
  });

  it('filters history by device code', async () => {
    await repository.findHistory({ deviceCode: 'DEV-001', page: 1, limit: 50 });

    expect(findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { device: { deviceCode: 'DEV-001' } },
      }),
    );
  });
});
