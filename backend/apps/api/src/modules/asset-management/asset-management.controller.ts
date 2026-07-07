import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { AssetManagementService } from './asset-management.service';
import { CreateAssetDto, UpdateAssetDto, CreateCalibrationRecordDto } from './dto/asset-management.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { DuplicateDto } from '../../common/dto/duplicate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('asset-management')
export class AssetManagementController {
  constructor(private readonly service: AssetManagementService) {}

  @Permissions('asset', 'write')
  @Post('assets') createAsset(@Body() dto: CreateAssetDto, @CurrentUser('id') userId: string) { return this.service.createAsset(dto, userId); }
  @Permissions('asset', 'read')
  @Get('assets') findAllAssets(@Query() pagination: PaginationDto) { return this.service.findAllAssets(pagination); }
  @Permissions('asset', 'read')
  @Get('assets/:id') findOneAsset(@Param('id') id: string) { return this.service.findOneAsset(id); }
  @Permissions('asset', 'write')
  @Put('assets/:id') updateAsset(@Param('id') id: string, @Body() dto: UpdateAssetDto, @CurrentUser('id') userId: string) { return this.service.updateAsset(id, dto, userId); }
  @Permissions('asset', 'write')
  @Post('assets/:id/duplicate') duplicateAsset(@Param('id') id: string, @Body() dto: DuplicateDto, @CurrentUser('id') userId: string) { return this.service.duplicateAsset(id, dto.name, userId); }
  @Permissions('asset', 'delete')
  @Delete('assets/:id') removeAsset(@Param('id') id: string, @CurrentUser('id') userId: string) { return this.service.removeAsset(id, userId); }
  @Permissions('asset', 'write')
  @Post('calibrations') addCalibration(@Body() dto: CreateCalibrationRecordDto, @CurrentUser('id') userId: string) { return this.service.addCalibration(dto, userId); }
  @Permissions('asset', 'read')
  @Get('assets/:id/calibrations') findCalibrations(@Param('id') id: string) { return this.service.findCalibrations(id); }
}
