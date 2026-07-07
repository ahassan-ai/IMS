import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PublicApiService } from './public-api.service';
import { CreateApiKeyDto, UpdateApiKeyDto, PublicApiQueryDto } from './dto/public-api.dto';
import { PublicApi } from './public-api.decorator';
import { ApiKeyGuard } from './guards/api-key.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Public API')
@Controller('public')
export class PublicApiController {
  constructor(private readonly publicApiService: PublicApiService) {}

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('integration', 'write')
  @Post('api-keys')
  @ApiOperation({ summary: 'Create a new API key for third-party access' })
  @ApiResponse({ status: 201, description: 'API key created' })
  createApiKey(@Body() dto: CreateApiKeyDto, @CurrentUser('id') userId: string) {
    return this.publicApiService.createApiKey(dto, userId);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('integration', 'read')
  @Get('api-keys')
  @ApiOperation({ summary: 'List my API keys' })
  @ApiResponse({ status: 200, description: 'API keys retrieved' })
  findAllApiKeys(@CurrentUser('id') userId: string) {
    return this.publicApiService.findAllByUser(userId);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('integration', 'read')
  @Get('api-keys/:id')
  @ApiOperation({ summary: 'Get API key by ID' })
  @ApiResponse({ status: 200, description: 'API key retrieved' })
  findOneApiKey(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.publicApiService.findOne(id, userId);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('integration', 'write')
  @Patch('api-keys/:id')
  @ApiOperation({ summary: 'Update API key configuration' })
  @ApiResponse({ status: 200, description: 'API key updated' })
  updateApiKey(@Param('id') id: string, @Body() dto: UpdateApiKeyDto, @CurrentUser('id') userId: string) {
    return this.publicApiService.update(id, dto, userId);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('integration', 'delete')
  @Delete('api-keys/:id')
  @ApiOperation({ summary: 'Delete API key' })
  @ApiResponse({ status: 200, description: 'API key deleted' })
  removeApiKey(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.publicApiService.remove(id, userId);
  }

  @Public()
  @PublicApi()
  @UseGuards(ApiKeyGuard)
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @Get(':entityType')
  @ApiSecurity('apiKey')
  @ApiOperation({ summary: 'Public API - query entities by type (audits, findings, ncrs, capa, documents, certificates, risks)' })
  @ApiResponse({ status: 200, description: 'Public data retrieved' })
  getPublicData(
    @Param('entityType') entityType: string,
    @Query() query: PublicApiQueryDto,
  ) {
    return this.publicApiService.getPublicData(entityType, query);
  }
}
