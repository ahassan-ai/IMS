import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { DocumentsService } from './documents.service';
import { Public } from '../../common/decorators/public.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateDocumentDto,
  UpdateDocumentDto,
  AddVersionDto,
  CreateLinkDto,
  UpdateDocumentStatusDto,
  CreateDistributionDto,
  DocumentRegistersQueryDto,
} from './dto/document.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post()
  create(@Body() dto: CreateDocumentDto) {
    return this.documentsService.create(dto);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto) {
    return this.documentsService.findAll(paginationDto);
  }

  @Get('registers/inventory')
  getInventoryRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getInventoryRegister(query);
  }

  @Get('registers/forms')
  getFormsRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getFormsRegister(query);
  }

  @Get('registers/retention')
  getRetentionRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getRetentionRegister(query);
  }

  @Get('registers/distribution')
  getDistributionRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getDistributionRegister(query);
  }

  @Post('distributions')
  recordDistribution(@Body() dto: CreateDistributionDto) {
    return this.documentsService.recordDistribution(dto);
  }

  @Patch('distributions/:id/acknowledge')
  acknowledgeDistribution(@Param('id') id: string) {
    return this.documentsService.acknowledgeDistribution(id);
  }

  @Get('distributions')
  getDistributions(@Query('documentId') documentId?: string) {
    return this.documentsService.getDistributions(documentId);
  }

  @Delete('links/:linkId')
  removeLink(@Param('linkId') linkId: string) {
    return this.documentsService.removeLink(linkId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Get(':id/download')
  async download(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const result = await this.documentsService.download(id);
    res.set({
      'Content-Type': result.fileType,
      'Content-Disposition': `inline; filename="${result.fileName}"`,
    });
    return result.file;
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDocumentDto) {
    return this.documentsService.update(id, dto);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateDocumentStatusDto) {
    return this.documentsService.updateStatus(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }

  @Post(':id/submit-review')
  submitForReview(@Param('id') id: string, @Body('requestedById') requestedById: string) {
    return this.documentsService.submitForReview(id, requestedById);
  }

  @Get(':id/approvals')
  getApprovals(@Param('id') id: string) {
    return this.documentsService.getApprovals(id);
  }

  @Post(':id/versions')
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 50 * 1024 * 1024 },
  }))
  addVersion(@Param('id') id: string, @Body() dto: AddVersionDto, @UploadedFile() file: Express.Multer.File) {
    return this.documentsService.addVersion(id, dto, file);
  }

  @Get(':id/versions')
  getVersions(@Param('id') id: string) {
    return this.documentsService.getVersions(id);
  }

  @Get(':id/links')
  getLinks(@Param('id') id: string) {
    return this.documentsService.getLinks(id);
  }

  @Post(':id/links')
  createLink(@Param('id') id: string, @Body() dto: CreateLinkDto) {
    return this.documentsService.createLink(id, dto);
  }
}
