import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ManageSettingsUseCase } from '../../../application/use-cases/manage-settings.use-case';
import { UpdateSettingsDto, SettingsResponseDto } from './dto/settings.dto';

@ApiTags('Settings')
@Controller('api/v1/settings')
export class SettingsController {
  constructor(private readonly manageSettingsUseCase: ManageSettingsUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Get current system settings' })
  @ApiOkResponse({ type: SettingsResponseDto })
  async getSettings() {
    const settings = await this.manageSettingsUseCase.getSettings();
    return { success: true, data: settings };
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch()
  @ApiOperation({ summary: 'Update system settings' })
  @ApiOkResponse({ type: SettingsResponseDto })
  async updateSettings(@Body() dto: UpdateSettingsDto) {
    const updated = await this.manageSettingsUseCase.updateSettings(dto);
    return { success: true, data: updated };
  }
}