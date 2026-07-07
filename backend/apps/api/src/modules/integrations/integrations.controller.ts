import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { IntegrationsService } from './integrations.service';
import {
  SyncErpDto,
  ConfigureErpDto,
  IntegrationLogFilterDto,
} from './dto/integration.dto';

@ApiTags('Integrations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('integrations')
export class IntegrationsController {
  constructor(private integrationsService: IntegrationsService) {}

  @Post('erp/sync')
  @Permissions('integration', 'write')
  @ApiOperation({ summary: 'Sync data with ERP' })
  @ApiResponse({ status: 200, description: 'ERP sync completed' })
  syncErp(@Body() dto: SyncErpDto, @CurrentUser('id') userId: string) {
    return this.integrationsService.sync(dto, userId);
  }

  @Post('erp/config')
  @Permissions('integration', 'write')
  @ApiOperation({ summary: 'Configure ERP integration' })
  @ApiResponse({ status: 200, description: 'ERP configuration saved' })
  configureErp(@Body() dto: ConfigureErpDto, @CurrentUser('id') userId: string) {
    return this.integrationsService.configure(dto, userId);
  }

  @Get('erp/config')
  @Permissions('integration', 'read')
  @ApiOperation({ summary: 'Get ERP configuration' })
  @ApiResponse({ status: 200, description: 'ERP configuration retrieved' })
  getErpConfig() {
    return this.integrationsService.getConfig();
  }

  @Get('erp/logs')
  @Permissions('integration', 'read')
  @ApiOperation({ summary: 'Get ERP integration logs' })
  @ApiResponse({ status: 200, description: 'Integration logs retrieved' })
  getErpLogs(@Query() filter: IntegrationLogFilterDto) {
    return this.integrationsService.getLogs(filter);
  }
}
