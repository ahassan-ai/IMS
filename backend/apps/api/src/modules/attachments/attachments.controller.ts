import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
  Res,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { AttachmentsService } from './attachments.service';
import { UploadFileDto } from './dto/attachment.dto';
import { SkipEnvelope } from '../../common/decorators/skip-envelope.decorator';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

const ALLOWED_ATTACHMENT_MIMES = [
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
  'image/svg+xml',
  'text/plain',
  'text/csv',
];

@ApiTags('Attachments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('attachments')
export class AttachmentsController {
  constructor(private attachmentsService: AttachmentsService) {}

  @Post('upload')
  @Permissions('attachment', 'write')
  @ApiOperation({ summary: 'Upload an attachment' })
  @ApiResponse({ status: 201, description: 'Attachment uploaded' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB
    },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_ATTACHMENT_MIMES.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new BadRequestException(`Invalid file type: ${file.mimetype}. Allowed: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, images, text`), false);
      }
    },
  }))
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadFileDto,
    @CurrentUser('id') userId: string,
  ) {
    dto.uploadedById = userId;
    return this.attachmentsService.upload(file, dto, userId);
  }

  @Get(':id/download')
  @SkipEnvelope()
  @Permissions('attachment', 'read')
  @ApiOperation({ summary: 'Download an attachment' })
  @ApiResponse({ status: 200, description: 'File stream returned' })
  async download(@Param('id') id: string, @Res({ passthrough: true }) res: Response) {
    const result = await this.attachmentsService.download(id);
    res.set({
      'Content-Type': result.fileType,
      'Content-Disposition': `attachment; filename="${result.fileName}"`,
    });
    return result.file;
  }

  @Delete(':id')
  @Permissions('attachment', 'delete')
  @ApiOperation({ summary: 'Delete an attachment' })
  @ApiResponse({ status: 200, description: 'Attachment deleted' })
  remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.attachmentsService.remove(id, userId);
  }
}
