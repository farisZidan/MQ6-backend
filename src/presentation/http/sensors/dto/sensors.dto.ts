import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsISO8601,
  IsInt,
  Min,
  Max,
  IsString,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

// Response DTOs
export class LatestReadingResponseDto {
  @ApiProperty({ example: 'reading-uuid' })
  readingId: string;

  @ApiProperty({ example: 'device-uuid' })
  deviceId: string;

  @ApiProperty({ example: 'DEV-001' })
  deviceCode: string | null;

  @ApiProperty({ example: 'Sensor Utama' })
  deviceName: string | null;

  @ApiProperty({ example: 'msg-123' })
  messageId: string;

  @ApiProperty({ example: 450 })
  rawValue: number;

  @ApiProperty({ example: 'WARNING', enum: ['SAFE', 'WARNING', 'DANGER'] })
  gasStatus: string;

  @ApiProperty({ example: '2026-12-03T10:00:00.000Z' })
  capturedAt: Date;

  @ApiProperty({ example: '2026-12-03T10:00:01.000Z' })
  receivedAt: Date;
}

export class DeviceStatusResponseDto {
  @ApiProperty({ example: 'device-uuid' })
  id: string;

  @ApiProperty({ example: 'DEV-001' })
  deviceCode: string;

  @ApiProperty({ example: 'Sensor Utama' })
  name: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2026-12-03T10:00:00.000Z', nullable: true })
  lastSeenAt: Date | null;

  @ApiProperty({ example: 'ONLINE', enum: ['ONLINE', 'OFFLINE', 'TIMEOUT'] })
  connectionStatus: string;

  @ApiProperty({ example: '1.0.0', nullable: true })
  firmwareVersion: string | null;

  @ApiProperty({ example: '2026-12-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2026-12-03T10:00:00.000Z' })
  updatedAt: Date;
}

export class EventResponseDto {
  @ApiProperty({ example: 'event-uuid' })
  eventId: string;

  @ApiProperty({ example: 'device-uuid' })
  deviceId: string;

  @ApiProperty({ example: 'DEV-001' })
  deviceCode: string | null;

  @ApiProperty({ example: 'GAS_STATUS_CHANGE' })
  eventType: string;

  @ApiProperty({ example: 'WARNING', enum: ['INFO', 'WARNING', 'CRITICAL'] })
  severity: string;

  @ApiProperty({ example: 'SAFE' })
  previousStatus: string;

  @ApiProperty({ example: 'WARNING' })
  currentStatus: string;

  @ApiProperty({ example: 'Gas level increased to WARNING' })
  description: string;

  @ApiProperty({ example: '2026-12-03T10:00:00.000Z' })
  occurredAt: Date;
}

export class DashboardSummaryResponseDto {
  @ApiProperty({ type: LatestReadingResponseDto, nullable: true })
  latestReading: LatestReadingResponseDto | null;

  @ApiProperty({ type: DeviceStatusResponseDto })
  deviceStatus: DeviceStatusResponseDto;

  @ApiProperty({ type: [EventResponseDto] })
  recentEvents: EventResponseDto[];
}

export class HealthResponseDto {
  @ApiProperty({ example: 'ok', enum: ['ok', 'error'] })
  status: 'ok' | 'error';

  @ApiProperty({ example: '2026-12-03T10:00:00.000Z' })
  timestamp: string;

  @ApiProperty({
    example: { database: 'UP', backend: 'UP' },
  })
  services: {
    database: 'UP' | 'DOWN';
    backend: 'UP';
  };
}

// Query DTOs
export class HistoryQueryDto {
  @ApiProperty({ required: false, example: 'DEV-001' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  deviceCode?: string;

  @ApiProperty({ required: false, example: '2026-12-01T00:00:00.000Z' })
  @IsOptional()
  @IsISO8601()
  from?: string;

  @ApiProperty({ required: false, example: '2026-12-03T23:59:59.999Z' })
  @IsOptional()
  @IsISO8601()
  to?: string;

  @ApiProperty({ required: false, default: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, default: 50, example: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000)
  limit?: number = 50;
}

export class HistoryResponseDto {
  @ApiProperty({ type: [Object] })
  items: Array<{
    readingId: string;
    deviceId: string;
    deviceCode: string | null;
    messageId: string;
    rawValue: number;
    gasStatus: string;
    capturedAt: Date;
    receivedAt: Date;
  }>;

  @ApiProperty({
    example: { page: 1, limit: 50, total: 100, totalPages: 2 },
  })
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class EventsQueryDto {
  @ApiProperty({ required: false, example: 'DEV-001' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  deviceCode?: string;

  @ApiProperty({ required: false, default: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, default: 20, example: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class EventsResponseDto {
  @ApiProperty({ type: [EventResponseDto] })
  items: EventResponseDto[];

  @ApiProperty({
    example: { page: 1, limit: 20, total: 50, totalPages: 3 },
  })
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}