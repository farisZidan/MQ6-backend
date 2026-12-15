import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { GasEventEntity } from '../entities/gas-event.entity';
import { TypeOrmGasEventRepository } from './typeorm-gas-event.repository';

describe('TypeOrmGasEventRepository', () => {
  let repository: TypeOrmGasEventRepository;
  let findAndCount: jest.Mock;

  beforeEach(async () => {
    findAndCount = jest.fn().mockResolvedValue([[], 0]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmGasEventRepository,
        {
          provide: getRepositoryToken(GasEventEntity),
          useValue: { findAndCount },
        },
      ],
    }).compile();

    repository = module.get(TypeOrmGasEventRepository);
  });

  it('filters events by device code', async () => {
    await repository.findRecent(1, 20, 'DEV-001');

    expect(findAndCount).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { device: { deviceCode: 'DEV-001' } },
      }),
    );
  });
});
