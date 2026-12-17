import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { DeviceEntity } from './infrastructure/database/entities/device.entity';
import { SensorReadingEntity } from './infrastructure/database/entities/sensor-reading.entity';
import { GasEventEntity } from './infrastructure/database/entities/gas-event.entity';
import { SystemSettingEntity } from './infrastructure/database/entities/system-setting.entity';
import { TelegramSubscriberEntity } from './infrastructure/database/entities/telegram-subscriber.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [
    DeviceEntity,
    SensorReadingEntity,
    GasEventEntity,
    SystemSettingEntity,
    TelegramSubscriberEntity,
  ],
  migrations: ['./src/migrations/*.ts'],
  synchronize: false,
});
