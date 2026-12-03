import { IsOptional, IsNumber, Min, Max, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class UpdateSettingsDto {
  @ApiProperty({ required: false, example: 300, minimum: 0, maximum: 1023 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1023)
  warningThreshold?: number;

  @ApiProperty({ required: false, example: 600, minimum: 0, maximum: 1023 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1023)
  dangerThreshold?: number;

  @ApiProperty({ required: false, example: 50, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  hysteresisMargin?: number;

  @ApiProperty({ required: false, example: 1023, minimum: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  adcMaxValue?: number;
}

export class SettingsResponseDto {
  @ApiProperty({ example: 300 })
  warningThreshold: number;

  @ApiProperty({ example: 600 })
  dangerThreshold: number;

  @ApiProperty({ example: 50 })
  hysteresisMargin: number;

  @ApiProperty({ example: 1023 })
  adcMaxValue: number;
}