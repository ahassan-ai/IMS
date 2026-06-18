import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  async getAll() {
    const [generic, smtp] = await Promise.all([
      this.settingsService.getTyped(),
      this.settingsService.getSmtpSettings(),
    ]);
    return { ...generic, ...smtp };
  }

  @Get('smtp')
  async getSmtp() {
    return this.settingsService.getSmtpSettings();
  }

  @Patch()
  async update(@Body() updates: Record<string, string>) {
    await this.settingsService.update(updates);
    const [generic, smtp] = await Promise.all([
      this.settingsService.getTyped(),
      this.settingsService.getSmtpSettings(),
    ]);
    return { ...generic, ...smtp };
  }

  @Patch('smtp')
  async updateSmtp(@Body() updates: Record<string, string>) {
    await this.settingsService.update(updates);
    return this.settingsService.getSmtpSettings();
  }
}
