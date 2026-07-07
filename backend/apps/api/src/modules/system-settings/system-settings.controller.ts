import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SystemSettingsService } from './system-settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UpdateSystemSettingsDto } from './dto/system-settings.dto';

@ApiTags('System Settings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Roles('admin')
@Controller('system-settings')
export class SystemSettingsController {
  constructor(private readonly settingsService: SystemSettingsService) {}

  @Get()
  @Permissions('settings', 'read')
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
  @Permissions('settings', 'read')
  @ApiOperation({ summary: 'Get SMTP settings' })
  @ApiResponse({ status: 200, description: 'SMTP settings retrieved' })
  async getSmtp() {
    return this.settingsService.getSmtpSettings();
  }

  @Patch()
  @Permissions('settings', 'write')
  @ApiOperation({ summary: 'Update system settings' })
  @ApiResponse({ status: 200, description: 'System settings updated' })
  async update(@Body() dto: UpdateSystemSettingsDto, @CurrentUser('id') userId: string) {
    await this.settingsService.update(dto as unknown as Record<string, string>, userId);
    const [generic, smtp] = await Promise.all([
      this.settingsService.getTyped(),
      this.settingsService.getSmtpSettings(),
    ]);
    return { ...generic, ...smtp };
  }

  @Patch('smtp')
  @Permissions('settings', 'write')
  @ApiOperation({ summary: 'Update SMTP settings' })
  @ApiResponse({ status: 200, description: 'SMTP settings updated' })
  async updateSmtp(@Body() dto: UpdateSystemSettingsDto, @CurrentUser('id') userId: string) {
    await this.settingsService.update(dto as unknown as Record<string, string>, userId);
    return this.settingsService.getSmtpSettings();
  }
}
