import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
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
  create(@Body() dto: CreateDigitalSignatureDto) {
    return this.digitalSignaturesService.create(dto);
  }

  @Get()
  findBySource(@Query() filter: DigitalSignatureFilterDto) {
    return this.digitalSignaturesService.findBySource(
      filter.sourceType,
      filter.sourceId,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.digitalSignaturesService.findOne(id);
  }
}
