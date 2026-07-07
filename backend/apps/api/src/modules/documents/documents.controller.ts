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
  BadRequestException,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { DocumentsService } from './documents.service';
import { DocumentVersionService } from './document-version.service';
import { DocumentDistributionService } from './document-distribution.service';
import { DocumentLinkService } from './document-link.service';
import { Public } from '../../common/decorators/public.decorator';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateDocumentDto,
  UpdateDocumentDto,
  AddVersionDto,
  CreateLinkDto,
  UpdateDocumentStatusDto,
  CreateDistributionDto,
  DocumentRegistersQueryDto,
  CompareVersionsDto,
} from './dto/document.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { DuplicateDto } from '../../common/dto/duplicate.dto';

const ALLOWED_DOCUMENT_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'text/plain',
  'text/csv',
];

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('documents')
export class DocumentsController {
  constructor(
    private documentsService: DocumentsService,
    private versionService: DocumentVersionService,
    private distributionService: DocumentDistributionService,
    private linkService: DocumentLinkService,
  ) {}

  @Post()
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Create a new document' })
  @ApiResponse({ status: 201, description: 'Document created' })
  create(@Body() dto: CreateDocumentDto, @CurrentUser('id') userId: string) {
    return this.documentsService.create(dto, userId);
  }

  @Get()
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get all documents' })
  @ApiResponse({ status: 200, description: 'Documents retrieved' })
  findAll(@Query() paginationDto: PaginationDto) {
    return this.documentsService.findAll(paginationDto);
  }

  @Get('registers/inventory')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get inventory register' })
  @ApiResponse({ status: 200, description: 'Inventory register retrieved' })
  getInventoryRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getInventoryRegister(query);
  }

  @Get('registers/forms')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get forms register' })
  @ApiResponse({ status: 200, description: 'Forms register retrieved' })
  getFormsRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getFormsRegister(query);
  }

  @Get('registers/retention')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get retention register' })
  @ApiResponse({ status: 200, description: 'Retention register retrieved' })
  getRetentionRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getRetentionRegister(query);
  }

  @Get('registers/distribution')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get distribution register' })
  @ApiResponse({ status: 200, description: 'Distribution register retrieved' })
  getDistributionRegister(@Query() query: DocumentRegistersQueryDto) {
    return this.documentsService.getDistributionRegister(query);
  }

  @Post('distributions')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Record a distribution' })
  @ApiResponse({ status: 201, description: 'Distribution recorded' })
  recordDistribution(@Body() dto: CreateDistributionDto) {
    return this.distributionService.recordDistribution(dto);
  }

  @Patch('distributions/:id/acknowledge')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Acknowledge a distribution' })
  @ApiResponse({ status: 200, description: 'Distribution acknowledged' })
  acknowledgeDistribution(@Param('id') id: string) {
    return this.distributionService.acknowledgeDistribution(id);
  }

  @Get('distributions')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get distributions' })
  @ApiResponse({ status: 200, description: 'Distributions retrieved' })
  getDistributions(@Query('documentId') documentId?: string) {
    return this.distributionService.getDistributions(documentId);
  }

  @Delete('links/:linkId')
  @Permissions('document', 'delete')
  @ApiOperation({ summary: 'Remove a document link' })
  @ApiResponse({ status: 200, description: 'Link removed' })
  removeLink(@Param('linkId') linkId: string) {
    return this.linkService.removeLink(linkId);
  }

  @Get(':id')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get document by ID' })
  @ApiResponse({ status: 200, description: 'Document found' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Get(':id/download')
  @Permissions('document', 'read')
  @SkipEnvelope()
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
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Update a document' })
  @ApiResponse({ status: 200, description: 'Document updated' })
  update(@Param('id') id: string, @Body() dto: UpdateDocumentDto, @CurrentUser('id') userId: string) {
    return this.documentsService.update(id, dto, userId);
  }

  @Patch(':id/status')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Update document status' })
  @ApiResponse({ status: 200, description: 'Document status updated' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateDocumentStatusDto, @CurrentUser('id') userId: string) {
    return this.documentsService.updateStatus(id, dto, userId);
  }

  @Delete(':id')
  @Permissions('document', 'delete')
  @ApiOperation({ summary: 'Delete a document' })
  @ApiResponse({ status: 200, description: 'Document deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.documentsService.remove(id, userId);
  }

  @Post(':id/submit-review')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Submit document for review' })
  @ApiResponse({ status: 200, description: 'Document submitted for review' })
  submitForReview(@Param('id') id: string, @Body('requestedById') requestedById: string) {
    return this.documentsService.submitForReview(id, requestedById);
  }

  @Get(':id/approvals')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get document approvals' })
  @ApiResponse({ status: 200, description: 'Approvals retrieved' })
  getApprovals(@Param('id') id: string) {
    return this.documentsService.getApprovals(id);
  }

  @Post(':id/versions')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Add a version to a document' })
  @ApiResponse({ status: 201, description: 'Version added' })
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_DOCUMENT_MIMES.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException(`Invalid file type: ${file.mimetype}. Allowed: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, images, text`), false);
      }
    },
  }))
  addVersion(@Param('id') id: string, @Body() dto: AddVersionDto, @UploadedFile() file: Express.Multer.File) {
    return this.versionService.addVersion(id, dto, file);
  }

  @Get(':id/versions')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get document versions' })
  @ApiResponse({ status: 200, description: 'Versions retrieved' })
  getVersions(@Param('id') id: string) {
    return this.versionService.getVersions(id);
  }

  @Get(':id/versions/compare')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Compare two document versions' })
  @ApiResponse({ status: 200, description: 'Version comparison retrieved' })
  compareVersions(@Param('id') id: string, @Query() dto: CompareVersionsDto) {
    return this.versionService.compareVersions(id, dto);
  }

  @Get(':id/links')
  @Permissions('document', 'read')
  @ApiOperation({ summary: 'Get document links' })
  @ApiResponse({ status: 200, description: 'Links retrieved' })
  getLinks(@Param('id') id: string) {
    return this.linkService.getLinks(id);
  }

  @Post(':id/links')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Create a document link' })
  @ApiResponse({ status: 201, description: 'Link created' })
  createLink(@Param('id') id: string, @Body() dto: CreateLinkDto) {
    return this.linkService.createLink(id, dto);
  }

  @Post(':id/duplicate')
  @Permissions('document', 'write')
  @ApiOperation({ summary: 'Duplicate a document' })
  @ApiResponse({ status: 201, description: 'Document duplicated' })
  duplicate(@Param('id') id: string, @Body() dto: DuplicateDto) {
    return this.documentsService.duplicate(id, dto.name);
  }
}
