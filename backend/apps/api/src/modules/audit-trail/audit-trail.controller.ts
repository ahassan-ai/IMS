import { Controller, Get, Post, Query, Param, Body, UseGuards, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { AuditTrailService } from './audit-trail.service';
import { AuditTrailFilterDto } from './dto/audit-trail-filter.dto';
import { BlockchainAnchorFilterDto, VerifyBlockchainAnchorDto } from './dto/blockchain-anchor.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('Audit Trail')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('audit-trail')
export class AuditTrailController {
  constructor(private readonly auditTrailService: AuditTrailService) {}

  @Get()
  @Permissions('audit_trail', 'read')
  @ApiOperation({ summary: 'Get audit trail entries' })
  @ApiResponse({ status: 200, description: 'Audit trail entries retrieved' })
  findAll(@Query() filter: AuditTrailFilterDto) {
    return this.auditTrailService.findAll(filter);
  }

  @Get('entity/:entityType/:entityId')
  @Permissions('audit_trail', 'read')
  @ApiOperation({ summary: 'Get audit trail entries for a specific entity' })
  @ApiResponse({ status: 200, description: 'Audit trail entries retrieved' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findByEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
  ) {
    return this.auditTrailService.findByEntity(entityType, entityId, page, limit);
  }

  @Get('blockchain')
  @Permissions('audit_trail', 'read')
  @ApiOperation({ summary: 'Get blockchain anchors' })
  @ApiResponse({ status: 200, description: 'Blockchain anchors retrieved' })
  getBlockchainAnchors(@Query() filter: BlockchainAnchorFilterDto) {
    return this.auditTrailService.getBlockchainAnchors(filter);
  }

  @Get('blockchain/info')
  @Permissions('audit_trail', 'read')
  @ApiOperation({ summary: 'Get blockchain anchor info' })
  @ApiResponse({ status: 200, description: 'Blockchain info retrieved' })
  getBlockchainInfo() {
    return this.auditTrailService.getBlockchainInfo();
  }

  @Post('blockchain/verify')
  @Permissions('audit_trail', 'write')
  @ApiOperation({ summary: 'Verify blockchain anchor for an audit trail entry' })
  @ApiResponse({ status: 200, description: 'Verification result' })
  verifyAnchor(@Body() dto: VerifyBlockchainAnchorDto) {
    return this.auditTrailService.verifyAnchor(dto);
  }
}
