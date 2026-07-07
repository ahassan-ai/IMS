import { Controller, Get, Post, Delete, Param, Body, Query, Res, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { AdminBackupService } from './admin-backup.service';
import { CreateBackupDto } from './dto/create-backup.dto';
import { BackupFilterDto } from './dto/backup-filter.dto';
import { BackupScheduleConfigDto } from './dto/backup-schedule.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Admin Backup')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Roles('admin')
@Controller('admin/backup')
export class AdminBackupController {
  constructor(private readonly backupService: AdminBackupService) {}

  @Post()
  @Permissions('backup', 'write')
  @ApiOperation({ summary: 'Create a new database backup' })
  @ApiResponse({ status: 201, description: 'Backup created' })
  async createBackup(@Body() dto: CreateBackupDto, @CurrentUser('id') userId: string) {
    return this.backupService.createBackup(userId, 'manual');
  }

  @Get()
  @Permissions('backup', 'read')
  @ApiOperation({ summary: 'List all backup records' })
  @ApiResponse({ status: 200, description: 'List of backups' })
  async listBackups(@Query() filter: BackupFilterDto) {
    return this.backupService.findAll(filter);
  }

  @Get(':id')
  @Permissions('backup', 'read')
  @ApiOperation({ summary: 'Get backup record details' })
  @ApiResponse({ status: 200, description: 'Backup details' })
  async getBackup(@Param('id') id: string) {
    return this.backupService.findOne(id);
  }

  @Get(':id/download')
  @Permissions('backup', 'read')
  @ApiOperation({ summary: 'Download backup file' })
  @ApiResponse({ status: 200, description: 'Backup file stream' })
  async downloadBackup(@Param('id') id: string, @Res() res: Response) {
    const { stream, filename, size } = await this.backupService.getBackupStream(id);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', size);
    stream.pipe(res);
  }

  @Post(':id/restore')
  @HttpCode(HttpStatus.OK)
  @Permissions('backup', 'write')
  @ApiOperation({ summary: 'Restore database from backup' })
  @ApiResponse({ status: 200, description: 'Database restored' })
  async restoreBackup(@Param('id') id: string, @CurrentUser('id') userId: string) {
    await this.backupService.restore(id, userId);
    return { message: 'Database restored successfully' };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Permissions('backup', 'delete')
  @ApiOperation({ summary: 'Delete backup record and file' })
  @ApiResponse({ status: 204, description: 'Backup deleted' })
  async deleteBackup(@Param('id') id: string, @CurrentUser('id') userId: string) {
    await this.backupService.delete(id, userId);
  }

  @Get('schedule')
  @Permissions('backup', 'read')
  @ApiOperation({ summary: 'Get backup schedule configuration' })
  async getSchedule() {
    return this.backupService.getScheduleConfig();
  }

  @Post('schedule')
  @Permissions('backup', 'write')
  @ApiOperation({ summary: 'Update backup schedule configuration' })
  async updateSchedule(@Body() dto: BackupScheduleConfigDto, @CurrentUser('id') userId: string) {
    await this.backupService.updateScheduleConfig(dto, userId);
    return this.backupService.getScheduleConfig();
  }
}
