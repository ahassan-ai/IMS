import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CertificatesService } from './certificates.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateCertificateDto } from './dto/create-certificate.dto';
import { UpdateCertificateDto } from './dto/update-certificate.dto';
import { CertificateFilterDto } from './dto/certificate-filter.dto';
import { BulkUpdateStatusDto } from './dto/bulk-update-status.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { CertificateStatus } from './entities/organization-certificate.entity';

@ApiTags('Certificates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('certificates')
export class CertificatesController {
  constructor(private readonly certificatesService: CertificatesService) {}

  @Post()
  @Permissions('certificate', 'write')
  @Roles('admin', 'quality_manager')
  @ApiOperation({ summary: 'Create a new organization certificate' })
  @ApiResponse({ status: 201, description: 'Certificate created' })
  create(@Body() dto: CreateCertificateDto, @CurrentUser('id') userId: string) {
    return this.certificatesService.create(dto, userId);
  }

  @Get()
  @Permissions('certificate', 'read')
  @Roles('admin', 'quality_manager', 'lead_auditor', 'auditee', 'dept_manager')
  @ApiOperation({ summary: 'Get all certificates' })
  @ApiResponse({ status: 200, description: 'Certificates retrieved' })
  findAll(@Query() dto: CertificateFilterDto) {
    return this.certificatesService.findAll(dto);
  }

  @Get('statistics')
  @Permissions('certificate', 'read')
  @Roles('admin', 'quality_manager', 'lead_auditor')
  @ApiOperation({ summary: 'Get certificate statistics' })
  getStats() {
    return this.certificatesService.getStats();
  }

  @Get(':id')
  @Permissions('certificate', 'read')
  @Roles('admin', 'quality_manager', 'lead_auditor', 'auditee', 'dept_manager')
  @ApiOperation({ summary: 'Get certificate by ID' })
  @ApiResponse({ status: 200, description: 'Certificate found' })
  @ApiResponse({ status: 404, description: 'Certificate not found' })
  findOne(@Param('id') id: string) {
    return this.certificatesService.findOne(id);
  }

  @Patch(':id/status')
  @Permissions('certificate', 'write')
  @Roles('admin', 'quality_manager')
  @ApiOperation({ summary: 'Update certificate status' })
  @ApiResponse({ status: 200, description: 'Certificate status updated' })
  updateStatus(@Param('id') id: string, @Body('status') status: CertificateStatus, @CurrentUser('id') userId: string) {
    return this.certificatesService.updateStatus(id, status, userId);
  }

  @Patch('bulk-status')
  @Permissions('certificate', 'write')
  @Roles('admin', 'quality_manager')
  @ApiOperation({ summary: 'Bulk update certificate statuses' })
  @ApiResponse({ status: 200, description: 'Statuses updated' })
  bulkUpdateStatus(@Body() dto: BulkUpdateStatusDto, @CurrentUser('id') userId: string) {
    return this.certificatesService.bulkUpdateStatus(dto.ids, dto.status as CertificateStatus, userId);
  }

  @Patch(':id')
  @Permissions('certificate', 'write')
  @Roles('admin', 'quality_manager')
  @ApiOperation({ summary: 'Update a certificate' })
  @ApiResponse({ status: 200, description: 'Certificate updated' })
  update(@Param('id') id: string, @Body() dto: UpdateCertificateDto, @CurrentUser('id') userId: string) {
    return this.certificatesService.update(id, dto, userId);
  }

  @Post(':id/duplicate')
  @Permissions('certificate', 'write')
  @Roles('admin', 'quality_manager')
  @ApiOperation({ summary: 'Duplicate a certificate' })
  @ApiResponse({ status: 201, description: 'Certificate duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) {
    return this.certificatesService.duplicate(id, dto.name, userId);
  }

  @Delete(':id')
  @Permissions('certificate', 'delete')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete a certificate' })
  @ApiResponse({ status: 200, description: 'Certificate deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.certificatesService.remove(id, userId);
  }
}
