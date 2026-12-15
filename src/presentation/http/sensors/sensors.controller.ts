// src/presentation/http/controllers/sensors.controller.ts
import { Controller, Get, Query, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiOkResponse, ApiQuery } from '@nestjs/swagger';
import { GetDashboardSummaryUseCase } from '../../../application/use-cases/get-dashboard-summary.use-case';
import { GetReadingHistoryUseCase } from '../../../application/use-cases/get-reading-history.use-case';
import { GetRecentEventsUseCase } from '../../../application/use-cases/get-recent-events.use-case';
import { GetSystemHealthUseCase } from '../../../application/use-cases/get-system-health.use-case';
import { GetLatestReadingUseCase } from '../../../application/use-cases/get-latest-reading.use-case';
import { GetDeviceStatusUseCase } from '../../../application/use-cases/get-device-status.use-case';
import {
  HistoryQueryDto,
  EventsQueryDto,
  DashboardSummaryResponseDto,
  HealthResponseDto,
  LatestReadingResponseDto,
  HistoryResponseDto,
  EventsResponseDto,
  DeviceStatusResponseDto,
} from './dto/sensors.dto';

@ApiTags('Sensors')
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
  @ApiOperation({ summary: 'Get dashboard summary' })
  @ApiOkResponse({ type: DashboardSummaryResponseDto })
  async getDashboard() {
    const data = await this.getDashboardSummaryUseCase.execute();
    return { success: true, data };
  }

  @Get('health')
  @ApiOperation({ summary: 'Get system health status' })
  @ApiOkResponse({ type: HealthResponseDto })
  async getHealth() {
    return this.getSystemHealthUseCase.execute();
  }

  @Get('sensors/latest')
  @ApiOperation({ summary: 'Get latest sensor reading' })
  @ApiOkResponse({ type: LatestReadingResponseDto, nullable: true })
  async getLatest() {
    const data = await this.getLatestReadingUseCase.execute();
    return { success: true, data };
  }

  @Get('sensors/history')
  @ApiOperation({ summary: 'Get sensor reading history' })
  @ApiOkResponse({ type: HistoryResponseDto })
  async getHistory(@Query() query: HistoryQueryDto) {
    const fromDate = query.from ? new Date(query.from) : undefined;
    const toDate = query.to ? new Date(query.to) : undefined;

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
      deviceCode: query.deviceCode,
      from: fromDate,
      to: toDate,
      page: query.page || 1,
      limit: query.limit || 50,
    });

    return { success: true, data };
  }

  @Get('events')
  @ApiOperation({ summary: 'Get recent gas events' })
  @ApiOkResponse({ type: EventsResponseDto })
  async getEvents(@Query() query: EventsQueryDto) {
    const data = await this.getRecentEventsUseCase.execute(
      query.page || 1,
      query.limit || 20,
      query.deviceCode,
    );
    return { success: true, data };
  }

  @Get('devices/status')
  @ApiOperation({ summary: 'Get all device statuses' })
  @ApiOkResponse({ type: [DeviceStatusResponseDto] })
  async getDeviceStatus() {
    const data = await this.getDeviceStatusUseCase.execute();
    return { success: true, data };
  }
}
