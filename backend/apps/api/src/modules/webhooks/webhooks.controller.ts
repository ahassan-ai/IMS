import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { WebhooksService } from './webhooks.service';
import { CreateWebhookDto, UpdateWebhookDto, TestWebhookDto } from './dto/webhook.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';

@ApiTags('Webhooks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post()
  @Permissions('integration', 'write')
  @ApiOperation({ summary: 'Create a new webhook endpoint' })
  @ApiResponse({ status: 201, description: 'Webhook created' })
  create(@Body() dto: CreateWebhookDto, @CurrentUser('id') userId: string) {
    return this.webhooksService.create(dto, userId);
  }

  @Get()
  @Permissions('integration', 'read')
  @ApiOperation({ summary: 'List all webhooks' })
  @ApiResponse({ status: 200, description: 'Webhooks retrieved' })
  findAll() {
    return this.webhooksService.findAll();
  }

  @Get(':id')
  @Permissions('integration', 'read')
  @ApiOperation({ summary: 'Get webhook by ID' })
  @ApiResponse({ status: 200, description: 'Webhook retrieved' })
  findOne(@Param('id') id: string) {
    return this.webhooksService.findOne(id);
  }

  @Patch(':id')
  @Permissions('integration', 'write')
  @ApiOperation({ summary: 'Update webhook configuration' })
  @ApiResponse({ status: 200, description: 'Webhook updated' })
  update(@Param('id') id: string, @Body() dto: UpdateWebhookDto, @CurrentUser('id') userId: string) {
    return this.webhooksService.update(id, dto, userId);
  }

  @Delete(':id')
  @Permissions('integration', 'delete')
  @ApiOperation({ summary: 'Delete webhook' })
  @ApiResponse({ status: 200, description: 'Webhook deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.webhooksService.remove(id, userId);
  }

  @Get(':id/deliveries')
  @Permissions('integration', 'read')
  @ApiOperation({ summary: 'Get webhook delivery history' })
  @ApiResponse({ status: 200, description: 'Deliveries retrieved' })
  getDeliveries(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.webhooksService.getDeliveries(id, page, limit);
  }

  @Post(':id/test')
  @Permissions('integration', 'write')
  @ApiOperation({ summary: 'Test webhook with sample payload' })
  @ApiResponse({ status: 200, description: 'Test delivery completed' })
  testWebhook(@Param('id') id: string, @Body() dto: TestWebhookDto) {
    return this.webhooksService.testWebhook(id, dto.event, dto.payload);
  }
}
