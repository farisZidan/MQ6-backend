import { SendDangerAlertUseCase } from './send-danger-alert.use-case';
import type { INotificationPort } from '../ports/notification.port';

describe('SendDangerAlertUseCase', () => {
  it('broadcasts a formatted danger alert', async () => {
    const notificationPort: jest.Mocked<INotificationPort> = {
      sendAlert: jest.fn().mockResolvedValue(undefined),
      sendDirectMessage: jest.fn().mockResolvedValue(undefined),
    };
    const useCase = new SendDangerAlertUseCase(notificationPort);

    await useCase.execute('DEVICE-01', 900, 'DANGER');

    expect(notificationPort.sendAlert).toHaveBeenCalledWith(
      expect.stringContaining('DEVICE-01'),
    );
    expect(notificationPort.sendAlert).toHaveBeenCalledWith(
      expect.stringContaining('900'),
    );
  });
});
