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
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Create a new document' })
  @ApiResponse({ status: 201, description: 'Document created' })
  create(@Body() dto: CreateDocumentDto) {
    return this.documentsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all documents' })
  @ApiResponse({ status: 200, description: 'Documents retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.documentsService.findAll(paginationDto);
  }

  @Get('registers/inventory')
  @ApiOperation({ summary: 'Get inventory register' })
  @ApiResponse({ status: 200, description: 'Inventory register retrieved' })
  getInventoryRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getInventoryRegister(query);
  }

  @Get('registers/forms')
  @ApiOperation({ summary: 'Get forms register' })
  @ApiResponse({ status: 200, description: 'Forms register retrieved' })
  getFormsRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getFormsRegister(query);
  }

  @Get('registers/retention')
  @ApiOperation({ summary: 'Get retention register' })
  @ApiResponse({ status: 200, description: 'Retention register retrieved' })
  getRetentionRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getRetentionRegister(query);
  }

  @Get('registers/distribution')
  @ApiOperation({ summary: 'Get distribution register' })
  @ApiResponse({ status: 200, description: 'Distribution register retrieved' })
  getDistributionRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getDistributionRegister(query);
  }

  @Post('distributions')
  @ApiOperation({ summary: 'Record a distribution' })
  @ApiResponse({ status: 201, description: 'Distribution recorded' })
  recordDistribution(@Body() dto: CreateDistributionDto) {
    return this.documentsService.recordDistribution(dto);
  }

  @Patch('distributions/:id/acknowledge')
  @ApiOperation({ summary: 'Acknowledge a distribution' })
  @ApiResponse({ status: 200, description: 'Distribution acknowledged' })
  acknowledgeDistribution(@Param('id') id: string) {
    return this.documentsService.acknowledgeDistribution(id);
  }

  @Get('distributions')
  @ApiOperation({ summary: 'Get distributions' })
  @ApiResponse({ status: 200, description: 'Distributions retrieved' })
  getDistributions(@Query('documentId') documentId?: string) {
    return this.documentsService.getDistributions(documentId);
  }

  @Delete('links/:linkId')
  @ApiOperation({ summary: 'Remove a document link' })
  @ApiResponse({ status: 200, description: 'Link removed' })
  removeLink(@Param('linkId') linkId: string) {
    return this.documentsService.removeLink(linkId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document by ID' })
  @ApiResponse({ status: 200, description: 'Document found' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Get(':id/download')
  @ApiOperation({ summary: 'Download a document' })
  @ApiResponse({ status: 200, description: 'File stream returned' })
  async download(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const result = await this.documentsService.download(id);
    res.set({
      'Content-Type': result.fileType,
      'Content-Disposition': `inline; filename="${result.fileName}"`,
    });
    return result.file;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a document' })
  @ApiResponse({ status: 200, description: 'Document updated' })
  update(@Param('id') id: string, @Body() dto: UpdateDocumentDto) {
    return this.documentsService.update(id, dto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update document status' })
  @ApiResponse({ status: 200, description: 'Document status updated' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateDocumentStatusDto) {
    return this.documentsService.updateStatus(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a document' })
  @ApiResponse({ status: 200, description: 'Document deleted' })
  remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }

  @Post(':id/submit-review')
  @ApiOperation({ summary: 'Submit document for review' })
  @ApiResponse({ status: 200, description: 'Document submitted for review' })
  submitForReview(@Param('id') id: string, @Body('requestedById') requestedById: string) {
    return this.documentsService.submitForReview(id, requestedById);
  }

  @Get(':id/approvals')
  @ApiOperation({ summary: 'Get document approvals' })
  @ApiResponse({ status: 200, description: 'Approvals retrieved' })
  getApprovals(@Param('id') id: string) {
    return this.documentsService.getApprovals(id);
  }

  @Post(':id/versions')
  @ApiOperation({ summary: 'Add a version to a document' })
  @ApiResponse({ status: 201, description: 'Version added' })
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 50 * 1024 * 1024 },
  }))
  addVersion(@Param('id') id: string, @Body() dto: AddVersionDto, @UploadedFile() file: Express.Multer.File) {
    return this.documentsService.addVersion(id, dto, file);
  }

  @Get(':id/versions')
  @ApiOperation({ summary: 'Get document versions' })
  @ApiResponse({ status: 200, description: 'Versions retrieved' })
  getVersions(@Param('id') id: string) {
    return this.documentsService.getVersions(id);
  }

  @Get(':id/links')
  @ApiOperation({ summary: 'Get document links' })
  @ApiResponse({ status: 200, description: 'Links retrieved' })
  getLinks(@Param('id') id: string) {
    return this.documentsService.getLinks(id);
  }

  @Post(':id/links')
  @ApiOperation({ summary: 'Create a document link' })
  @ApiResponse({ status: 201, description: 'Link created' })
  createLink(@Param('id') id: string, @Body() dto: CreateLinkDto) {
    return this.documentsService.createLink(id, dto);
  }
}
