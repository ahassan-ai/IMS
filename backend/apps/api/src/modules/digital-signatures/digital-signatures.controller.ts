import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DigitalSignaturesService } from './digital-signatures.service';
import {
  CreateDigitalSignatureDto,
  DigitalSignatureFilterDto,
} from './dto/digital-signature.dto';

@ApiTags('Digital Signatures')
@ApiBearerAuth()
@Controller('digital-signatures')
export class DigitalSignaturesController {
  constructor(private digitalSignaturesService: DigitalSignaturesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a digital signature' })
  @ApiResponse({ status: 201, description: 'Digital signature created' })
  create(@Body() dto: CreateDigitalSignatureDto) {
    return this.digitalSignaturesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Find digital signatures by source' })
  @ApiResponse({ status: 200, description: 'Digital signatures retrieved' })
  findBySource(@Query() filter: DigitalSignatureFilterDto) {
    return this.digitalSignaturesService.findBySource(
      filter.sourceType,
      filter.sourceId,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get digital signature by ID' })
  @ApiResponse({ status: 200, description: 'Digital signature found' })
  @ApiResponse({ status: 404, description: 'Digital signature not found' })
  findOne(@Param('id') id: string) {
    return this.digitalSignaturesService.findOne(id);
  }
}
