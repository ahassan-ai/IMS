import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SystemSettingsService } from './system-settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('System Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('system-settings')
export class SystemSettingsController {
  constructor(private readonly settingsService: SystemSettingsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all system settings' })
  @ApiResponse({ status: 200, description: 'System settings retrieved' })
  async getAll() {
    const [generic, smtp] = await Promise.all([
      this.settingsService.getTyped(),
      this.settingsService.getSmtpSettings(),
    ]);
    return { ...generic, ...smtp };
  }

  @Get('smtp')
  @ApiOperation({ summary: 'Get SMTP settings' })
  @ApiResponse({ status: 200, description: 'SMTP settings retrieved' })
  async getSmtp() {
    return this.settingsService.getSmtpSettings();
  }

  @Patch()
  @ApiOperation({ summary: 'Update system settings' })
  @ApiResponse({ status: 200, description: 'System settings updated' })
  async update(@Body() updates: Record<string, string>) {
    await this.settingsService.update(updates);
    const [generic, smtp] = await Promise.all([
      this.settingsService.getTyped(),
      this.settingsService.getSmtpSettings(),
    ]);
    return { ...generic, ...smtp };
  }

  @Patch('smtp')
  @ApiOperation({ summary: 'Update SMTP settings' })
  @ApiResponse({ status: 200, description: 'SMTP settings updated' })
  async updateSmtp(@Body() updates: Record<string, string>) {
    await this.settingsService.update(updates);
    return this.settingsService.getSmtpSettings();
  }
}
