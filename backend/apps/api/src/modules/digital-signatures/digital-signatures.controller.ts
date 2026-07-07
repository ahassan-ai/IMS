import {
  Controller, Get, Post, Body, Param, Query, Delete, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DigitalSignaturesService } from './digital-signatures.service';
import {
  CreateDigitalSignatureDto,
  DigitalSignatureFilterDto,
} from './dto/digital-signature.dto';
import {
  CreateEsignatureProviderConfigDto,
  UpdateEsignatureProviderConfigDto,
  SendEnvelopeDto,
} from './dto/esignature-provider.dto';

@ApiTags('Digital Signatures')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('digital-signatures')
export class DigitalSignaturesController {
  constructor(private digitalSignaturesService: DigitalSignaturesService) {}

  @Post()
  @Permissions('digital_signature', 'write')
  @ApiOperation({ summary: 'Create a digital signature' })
  @ApiResponse({ status: 201, description: 'Digital signature created' })
  create(@Body() dto: CreateDigitalSignatureDto) {
    return this.digitalSignaturesService.create(dto);
  }

  @Get()
  @Permissions('digital_signature', 'read')
  @ApiOperation({ summary: 'Find digital signatures by source' })
  @ApiResponse({ status: 200, description: 'Digital signatures retrieved' })
  findBySource(@Query() filter: DigitalSignatureFilterDto) {
    return this.digitalSignaturesService.findBySource(filter.sourceType, filter.sourceId);
  }

  @Get(':id')
  @Permissions('digital_signature', 'read')
  @ApiOperation({ summary: 'Get digital signature by ID' })
  @ApiResponse({ status: 200, description: 'Digital signature found' })
  @ApiResponse({ status: 404, description: 'Digital signature not found' })
  findOne(@Param('id') id: string) {
    return this.digitalSignaturesService.findOne(id);
  }

  @Delete(':id')
  @Permissions('digital_signature', 'delete')
  @ApiOperation({ summary: 'Delete a digital signature' })
  @ApiResponse({ status: 204, description: 'Digital signature deleted' })
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.digitalSignaturesService.remove(id);
  }

  @Post('providers')
  @Permissions('digital_signature', 'write')
  @ApiOperation({ summary: 'Save eSignature provider config' })
  saveProviderConfig(@Body() dto: CreateEsignatureProviderConfigDto) {
    return this.digitalSignaturesService.saveProviderConfig(dto);
  }

  @Get('providers')
  @Permissions('digital_signature', 'read')
  @ApiOperation({ summary: 'Get eSignature provider configs' })
  getProviderConfigs() {
    return this.digitalSignaturesService.getProviderConfigs();
  }

  @Delete('providers/:id')
  @Permissions('digital_signature', 'delete')
  @ApiOperation({ summary: 'Remove eSignature provider config' })
  @HttpCode(HttpStatus.NO_CONTENT)
  removeProviderConfig(@Param('id') id: string) {
    return this.digitalSignaturesService.removeProviderConfig(id);
  }

  @Post('send-envelope')
  @Permissions('digital_signature', 'write')
  @ApiOperation({ summary: 'Send envelope for eSignature via DocuSign/Adobe Sign' })
  sendEnvelope(@Body() dto: SendEnvelopeDto) {
    return this.digitalSignaturesService.sendEnvelopeForSignature(dto);
  }

  @Get('envelope/:provider/:envelopeId')
  @Permissions('digital_signature', 'read')
  @ApiOperation({ summary: 'Check envelope status from eSignature provider' })
  checkEnvelopeStatus(
    @Param('envelopeId') envelopeId: string,
    @Param('provider') provider: string,
  ) {
    return this.digitalSignaturesService.checkEnvelopeStatus(envelopeId, provider);
  }

  @Post('webhook/:provider')
  @Permissions('digital_signature', 'write')
  @ApiOperation({ summary: 'Receive webhook from DocuSign/Adobe Sign' })
  @HttpCode(HttpStatus.OK)
  handleWebhook(@Param('provider') provider: string, @Body() payload: any) {
    return this.digitalSignaturesService.handleWebhook(provider, payload);
  }
}
