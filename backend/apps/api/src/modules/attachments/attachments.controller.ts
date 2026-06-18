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
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Response } from 'express';
import { AttachmentsService } from './attachments.service';
import { UploadFileDto } from './dto/attachment.dto';

@ApiTags('Attachments')
@ApiBearerAuth()
@Controller('attachments')
export class AttachmentsController {
  constructor(private attachmentsService: AttachmentsService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload an attachment' })
  @ApiResponse({ status: 201, description: 'Attachment uploaded' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB
    },
  }))
  upload(@UploadedFile() file: Express.Multer.File, @Body() dto: UploadFileDto) {
    return this.attachmentsService.upload(file, dto);
  }

  @Get(':id/download')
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
  @ApiOperation({ summary: 'Delete an attachment' })
  @ApiResponse({ status: 200, description: 'Attachment deleted' })
  remove(@Param('id') id: string) {
    return this.attachmentsService.remove(id);
  }
}
