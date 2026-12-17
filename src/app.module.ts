// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { PassportModule } from '@nestjs/passport';
import { HttpModule } from '@nestjs/axios';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';

// Entities (Database Layer)
import { DeviceEntity } from './infrastructure/database/entities/device.entity';
import { SensorReadingEntity } from './infrastructure/database/entities/sensor-reading.entity';
import { GasEventEntity } from './infrastructure/database/entities/gas-event.entity';
import { SystemSettingEntity } from './infrastructure/database/entities/system-setting.entity';
import { TelegramSubscriberEntity } from './infrastructure/database/entities/telegram-subscriber.entity';

// Repository Implementations (Infrastructure Layer)
import { TypeOrmDeviceRepository } from './infrastructure/database/repositories/typeorm-device.repository';
import { TypeOrmSensorReadingRepository } from './infrastructure/database/repositories/typeorm-sensor-reading.repository';
import { TypeOrmGasEventRepository } from './infrastructure/database/repositories/typeorm-gas-event.repository';
import { TypeOrmSystemSettingRepository } from './infrastructure/database/repositories/typeorm-system-setting.repository';
import { TypeOrmTelegramSubscriberRepository } from './infrastructure/database/repositories/typeorm-telegram-subscriber.repository';

// Repository Ports / Tokens (Application Layer)
import { DEVICE_REPOSITORY_PORT } from './application/ports/device.repository.port';
import { SENSOR_READING_REPOSITORY_PORT } from './application/ports/sensor-reading.repository.port';
import { GAS_EVENT_REPOSITORY_PORT } from './application/ports/gas-event.repository.port';
import { SYSTEM_SETTING_REPOSITORY_PORT } from './application/ports/system-setting.repository.port';
import { NOTIFICATION_PORT } from './application/ports/notification.port';
import { TELEGRAM_SUBSCRIBER_REPOSITORY_PORT } from './application/ports/telegram-subscriber.repository.port';

// Use Cases (Application Layer)
import { IngestTelemetryUseCase } from './application/use-cases/ingest-telemetry.use-case';
import { GetDashboardSummaryUseCase } from './application/use-cases/get-dashboard-summary.use-case';
import { GetReadingHistoryUseCase } from './application/use-cases/get-reading-history.use-case';
import { GetRecentEventsUseCase } from './application/use-cases/get-recent-events.use-case';
import { ManageSettingsUseCase } from './application/use-cases/manage-settings.use-case';
import { SendDangerAlertUseCase } from './application/use-cases/send-danger-alert.use-case';
import { HandleTelegramUpdateUseCase } from './application/use-cases/handle-telegram-update.use-case';
import { GetSystemHealthUseCase } from './application/use-cases/get-system-health.use-case';
import { GetLatestReadingUseCase } from './application/use-cases/get-latest-reading.use-case';
import { GetDeviceStatusUseCase } from './application/use-cases/get-device-status.use-case';

// Infrastructure & Presentation Services
import { MqttClientService } from './infrastructure/mqtt/mqtt-client.service';
import { DeviceTimeoutService } from './infrastructure/services/device-timeout.service';
import { TelemetryConsumer } from './presentation/mqtt/telemetry.consumer';
import { DashboardGateway } from './presentation/websocket/dashboard.gateway';
import { SensorsController } from './presentation/http/sensors/sensors.controller';
import { SettingsController } from './presentation/http/settings/settings.controller';
import { TelegramAdapter } from './infrastructure/notifications/telegram.adapter';
import { TelegramBotService } from './infrastructure/notifications/telegram-bot.service';
import { HttpRequestLoggingInterceptor } from './presentation/http/interceptors/http-request-logging.interceptor';

// Authentication
import { AuthModule } from './infrastructure/auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PassportModule,
    HttpModule,
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.THROTTLE_TTL_SECONDS ?? 60) * 1000,
        limit: Number(process.env.THROTTLE_LIMIT ?? 100),
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.getOrThrow<string>('DB_HOST'),
        port: parseInt(configService.get<string>('DB_PORT', '5432'), 10),
        username: configService.getOrThrow<string>('DB_USER'),
        password: configService.getOrThrow<string>('DB_PASSWORD'),
        database: configService.getOrThrow<string>('DB_NAME'),
        entities: [
          DeviceEntity,
          SensorReadingEntity,
          GasEventEntity,
          SystemSettingEntity,
          TelegramSubscriberEntity,
        ],
        synchronize: false,
        migrations: [__dirname + '/migrations/*.{ts,js}'],
        migrationsRun: process.env.NODE_ENV !== 'test',
      }),
    }),
    TypeOrmModule.forFeature([
      DeviceEntity,
      SensorReadingEntity,
      GasEventEntity,
      SystemSettingEntity,
      TelegramSubscriberEntity,
    ]),
    AuthModule,
  ],
  controllers: [SensorsController, SettingsController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: HttpRequestLoggingInterceptor },
    // 1. Binding Interface Port ke Implementasi
    { provide: DEVICE_REPOSITORY_PORT, useClass: TypeOrmDeviceRepository },
    {
      provide: SENSOR_READING_REPOSITORY_PORT,
      useClass: TypeOrmSensorReadingRepository,
    },
    { provide: GAS_EVENT_REPOSITORY_PORT, useClass: TypeOrmGasEventRepository },
    {
      provide: SYSTEM_SETTING_REPOSITORY_PORT,
      useClass: TypeOrmSystemSettingRepository,
    },
    {
      provide: TELEGRAM_SUBSCRIBER_REPOSITORY_PORT,
      useClass: TypeOrmTelegramSubscriberRepository,
    },
    { provide: NOTIFICATION_PORT, useClass: TelegramAdapter }, // <-- INI YANG HILANG

    // Registrasi Kelas Repository Konkret
    TypeOrmDeviceRepository,
    TypeOrmSensorReadingRepository,
    TypeOrmGasEventRepository,
    TypeOrmSystemSettingRepository,
    TypeOrmTelegramSubscriberRepository,

    // 2. Use Cases
    IngestTelemetryUseCase,
    GetDashboardSummaryUseCase,
    GetReadingHistoryUseCase,
    GetRecentEventsUseCase,
    ManageSettingsUseCase,
    SendDangerAlertUseCase,
    HandleTelegramUpdateUseCase,
    GetSystemHealthUseCase,
    GetLatestReadingUseCase,
    GetDeviceStatusUseCase,

    // 3. Infrastructure & Presentation Services
    MqttClientService,
    TelemetryConsumer,
    DeviceTimeoutService,
    DashboardGateway,
    TelegramBotService,
  ],
})
export class AppModule {}
