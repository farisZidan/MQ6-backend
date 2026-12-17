import { BadRequestException } from '@nestjs/common';
import { ManageSettingsUseCase } from './manage-settings.use-case';
import type { ISystemSettingRepository } from '../ports/system-setting.repository.port';

describe('ManageSettingsUseCase', () => {
  it('rejects warning threshold greater than or equal to danger threshold', async () => {
    const repo = {
      getSettings: jest.fn(),
      updateSettings: jest.fn(),
    } as jest.Mocked<ISystemSettingRepository>;
    const useCase = new ManageSettingsUseCase(repo);

    await expect(
      useCase.updateSettings({ warningThreshold: 800, dangerThreshold: 750 }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(repo.updateSettings).not.toHaveBeenCalled();
  });

  it('updates valid settings', async () => {
    const updated = { warningThreshold: 500, dangerThreshold: 750 };
    const repo = {
      getSettings: jest.fn(),
      updateSettings: jest.fn().mockResolvedValue(updated),
    } as unknown as jest.Mocked<ISystemSettingRepository>;
    const useCase = new ManageSettingsUseCase(repo);

    await expect(
      useCase.updateSettings(updated),
    ).resolves.toEqual(updated);
  });
});
