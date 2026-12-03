import { Injectable } from '@nestjs/common';
import { GetLatestReadingUseCase } from './get-latest-reading.use-case';
import { GetDeviceStatusUseCase } from './get-device-status.use-case';
import { GetRecentEventsUseCase } from './get-recent-events.use-case';

@Injectable()
export class GetDashboardSummaryUseCase {
  constructor(
    private readonly getLatestReadingUseCase: GetLatestReadingUseCase,
    private readonly getDeviceStatusUseCase: GetDeviceStatusUseCase,
    private readonly getRecentEventsUseCase: GetRecentEventsUseCase,
  ) {}

  async execute() {
    const [latestReading, devices, recentEvents] = await Promise.all([
      this.getLatestReadingUseCase.execute(),
      this.getDeviceStatusUseCase.execute(),
      this.getRecentEventsUseCase.execute(1, 5),
    ]);

    const deviceMap = new Map(devices.map((d) => [d.id, d]));

    // Prioritas 1: device dari pembacaan sensor paling akhir
    // Prioritas 2: device dengan lastSeenAt paling baru
    const sortedByLastSeen = [...devices].sort((a, b) => {
      const timeA = a.lastSeenAt ? new Date(a.lastSeenAt).getTime() : 0;
      const timeB = b.lastSeenAt ? new Date(b.lastSeenAt).getTime() : 0;
      return timeB - timeA;
    });

    const activeDevice =
      (latestReading?.deviceId
        ? deviceMap.get(latestReading.deviceId)
        : null) ||
      latestReading?.device ||
      sortedByLastSeen[0] ||
      null;

    const readingDevice =
      latestReading?.device ||
      (latestReading?.deviceId
        ? deviceMap.get(latestReading.deviceId)
        : null) ||
      null;

    return {
      latestReading: latestReading
        ? {
            readingId: latestReading.id,
            deviceId: latestReading.deviceId || readingDevice?.id || null,
            deviceCode: readingDevice?.deviceCode || null,
            deviceName: readingDevice?.name || null,
            messageId: latestReading.messageId,
            rawValue: latestReading.rawValue,
            gasStatus: latestReading.gasStatus,
            capturedAt: latestReading.capturedAt,
            receivedAt: latestReading.receivedAt,
          }
        : null,
      deviceStatus: activeDevice
        ? {
            deviceId: activeDevice.id,
            deviceCode: activeDevice.deviceCode,
            deviceName: activeDevice.name,
            status: activeDevice.connectionStatus,
            lastSeenAt: activeDevice.lastSeenAt,
            firmwareVersion: activeDevice.firmwareVersion,
          }
        : {
            deviceId: null,
            deviceCode: null,
            deviceName: null,
            status: 'UNKNOWN',
            lastSeenAt: null,
            firmwareVersion: null,
          },
      recentEvents: recentEvents.items.map((e) => ({
        eventId: e.eventId,
        deviceId: e.deviceId,
        deviceCode: e.deviceCode,
        eventType: e.eventType,
        severity: e.severity,
        previousStatus: e.previousStatus,
        currentStatus: e.currentStatus,
        description: e.description,
        occurredAt: e.occurredAt,
      })),
    };
  }
}