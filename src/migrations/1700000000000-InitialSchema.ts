import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto"');
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "devices" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "device_code" character varying NOT NULL,
        "name" character varying NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "last_seen_at" TIMESTAMP WITH TIME ZONE,
        "connection_status" character varying NOT NULL DEFAULT 'UNKNOWN',
        "firmware_version" character varying,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_devices" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_devices_device_code" UNIQUE ("device_code")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "sensor_readings" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "device_id" uuid NOT NULL,
        "message_id" character varying NOT NULL,
        "raw_value" integer NOT NULL,
        "gas_status" character varying NOT NULL,
        "captured_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "received_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_sensor_readings" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_DEVICE_MESSAGE" UNIQUE ("device_id", "message_id"),
        CONSTRAINT "FK_sensor_readings_device" FOREIGN KEY ("device_id")
          REFERENCES "devices"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query('CREATE INDEX IF NOT EXISTS "IDX_DEVICE_CAPTURED" ON "sensor_readings" ("device_id", "captured_at")');
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "gas_events" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "device_id" uuid NOT NULL,
        "event_type" character varying NOT NULL,
        "severity" character varying NOT NULL,
        "previous_status" character varying,
        "current_status" character varying,
        "description" text,
        "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_gas_events" PRIMARY KEY ("id"),
        CONSTRAINT "FK_gas_events_device" FOREIGN KEY ("device_id")
          REFERENCES "devices"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "system_settings" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "warning_threshold" integer NOT NULL DEFAULT 500,
        "danger_threshold" integer NOT NULL DEFAULT 750,
        "hysteresis_margin" integer NOT NULL DEFAULT 30,
        "adc_max_value" integer NOT NULL DEFAULT 1023,
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_system_settings" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "telegram_subscribers" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "chat_id" character varying NOT NULL,
        "username" character varying,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_telegram_subscribers" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_telegram_subscribers_chat_id" UNIQUE ("chat_id")
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS "telegram_subscribers"');
    await queryRunner.query('DROP TABLE IF EXISTS "system_settings"');
    await queryRunner.query('DROP TABLE IF EXISTS "gas_events"');
    await queryRunner.query('DROP TABLE IF EXISTS "sensor_readings"');
    await queryRunner.query('DROP TABLE IF EXISTS "devices"');
  }
}
