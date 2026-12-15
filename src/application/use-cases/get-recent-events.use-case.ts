import { Injectable, Inject } from '@nestjs/common';
import type { IGasEventRepository } from '../ports/gas-event.repository.port';
import { GAS_EVENT_REPOSITORY_PORT } from '../ports/gas-event.repository.port';

@Injectable()
export class GetRecentEventsUseCase {
  constructor(
    @Inject(GAS_EVENT_REPOSITORY_PORT)
    private readonly eventRepo: IGasEventRepository,
  ) {}

  async execute(page = 1, limit = 20, deviceCode?: string) {
    const [items, total] = await this.eventRepo.findRecent(
      page,
      limit,
      deviceCode,
    );
    return {
      items: items.map((e) => ({
        eventId: e.id,
        deviceId: e.device?.id || e.deviceId,
        deviceCode: e.device?.deviceCode || null,
        deviceName: e.device?.name || null,
        eventType: e.eventType,
        severity: e.severity,
        previousStatus: e.previousStatus,
        currentStatus: e.currentStatus,
        description: e.description,
        occurredAt: e.occurredAt,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
