import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { IntegrationsService } from './integrations.service';
import {
  SyncErpDto,
  ConfigureErpDto,
  IntegrationLogFilterDto,
} from './dto/integration.dto';

@ApiTags('Integrations')
@ApiBearerAuth()
@Controller('integrations')
export class IntegrationsController {
  constructor(private integrationsService: IntegrationsService) {}

  @Post('erp/sync')
  syncErp(@Body() dto: SyncErpDto) {
    return this.integrationsService.sync(dto);
  }

  @Post('erp/config')
  configureErp(@Body() dto: ConfigureErpDto) {
    return this.integrationsService.configure(dto);
  }

  @Get('erp/config')
  getErpConfig() {
    return this.integrationsService.getConfig();
  }

  @Get('erp/logs')
  getErpLogs(@Query() filter: IntegrationLogFilterDto) {
    return this.integrationsService.getLogs(filter);
  }
}
