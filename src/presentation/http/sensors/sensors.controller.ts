// src/presentation/http/controllers/sensors.controller.ts
import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { GetDashboardSummaryUseCase } from '../../../application/use-cases/get-dashboard-summary.use-case';
import { GetReadingHistoryUseCase } from '../../../application/use-cases/get-reading-history.use-case';
import { GetRecentEventsUseCase } from '../../../application/use-cases/get-recent-events.use-case';
import { GetSystemHealthUseCase } from '../../../application/use-cases/get-system-health.use-case';
import { GetLatestReadingUseCase } from '../../../application/use-cases/get-latest-reading.use-case';
import { GetDeviceStatusUseCase } from '../../../application/use-cases/get-device-status.use-case';

@Controller('api/v1')
export class SensorsController {
  constructor(
    private readonly getDashboardSummaryUseCase: GetDashboardSummaryUseCase,
    private readonly getReadingHistoryUseCase: GetReadingHistoryUseCase,
    private readonly getRecentEventsUseCase: GetRecentEventsUseCase,
    private readonly getSystemHealthUseCase: GetSystemHealthUseCase,
    private readonly getLatestReadingUseCase: GetLatestReadingUseCase,
    private readonly getDeviceStatusUseCase: GetDeviceStatusUseCase,
  ) {}

  @Get('dashboard')
  async getDashboard() {
    const data = await this.getDashboardSummaryUseCase.execute();
    return { success: true, data };
  }

  @Get('health')
  async getHealth() {
    return this.getSystemHealthUseCase.execute();
  }

  @Get('sensors/latest')
  async getLatest() {
    const data = await this.getLatestReadingUseCase.execute();
    return { success: true, data };
  }

  @Get('sensors/history')
  async getHistory(
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    const fromDate = from ? new Date(from) : undefined;
    const toDate = to ? new Date(to) : undefined;

    if (fromDate && isNaN(fromDate.getTime())) {
      throw new BadRequestException(
        'Parameter "from" harus bertipe ISO-8601 string yang valid',
      );
    }
    if (toDate && isNaN(toDate.getTime())) {
      throw new BadRequestException(
        'Parameter "to" harus bertipe ISO-8601 string yang valid',
      );
    }
    if (fromDate && toDate && fromDate > toDate) {
      throw new BadRequestException(
        'Parameter "from" tidak boleh lebih besar dari "to"',
      );
    }

    const data = await this.getReadingHistoryUseCase.execute({
      from: fromDate,
      to: toDate,
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 50,
    });

    return { success: true, data };
  }

  @Get('events')
  async getEvents(@Query('page') page = '1', @Query('limit') limit = '20') {
    const data = await this.getRecentEventsUseCase.execute(
      parseInt(page, 10) || 1,
      parseInt(limit, 10) || 20,
    );
    return { success: true, data };
  }

  @Get('devices/status')
  async getDeviceStatus() {
    const data = await this.getDeviceStatusUseCase.execute();
    return { success: true, data };
  }
}
