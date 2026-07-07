import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  StreamableFile,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Attachment } from './entities/attachment.entity';
import { UploadFileDto } from './dto/attachment.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
  'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain', 'text/csv',
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

@Injectable()
export class AttachmentsService {
  private readonly logger = new Logger(AttachmentsService.name);
  private readonly storageType: string;
  private readonly uploadDir: string;

  constructor(
    @InjectRepository(Attachment)
    private attachmentRepository: Repository<Attachment>,
    private configService: ConfigService,
    private auditTrailService: AuditTrailService,
  ) {
    this.storageType = this.configService.get<string>('STORAGE_TYPE', 'local');
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR', './uploads');
    if (this.storageType === 'local' && !fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(file: Express.Multer.File, dto: UploadFileDto, userId?: string): Promise<any> {
    if (!file) throw new BadRequestException('No file provided');

    const filePath = await this.saveFile(file, dto);
    const safeFileName = this.sanitizeFileName(dto.fileName || file.originalname);
    const attachment = this.attachmentRepository.create({
      fileName: safeFileName,
      filePath,
      fileType: file.mimetype,
      fileSize: file.size,
      sourceType: dto.sourceType,
      sourceId: dto.sourceId,
      uploadedById: dto.uploadedById,
    });
    const saved = await this.attachmentRepository.save(attachment);

    this.auditTrailService.log({
      action: 'attachment.uploaded',
      entityType: 'attachment',
      entityId: saved.id,
      userId,
      metadata: { fileName: safeFileName, mimeType: file.mimetype },
    });

    this.extractTextAsync(file, saved).catch(err =>
      this.logger.warn(`Text extraction failed for ${saved.id}: ${err.message}`),
    );

    const { filePath: _, ...response } = saved as any;
    return {
      ...response,
      downloadUrl: `/api/v1/attachments/${saved.id}/download`,
    };
  }

  async download(id: string): Promise<{ file: StreamableFile; fileName: string; fileType: string }> {
    const attachment = await this.attachmentRepository.findOne({ where: { id } });
    if (!attachment) throw new NotFoundException(`Attachment ${id} not found`);

    const fileStream = await this.getFileStream(attachment.filePath);
    return {
      file: new StreamableFile(fileStream),
      fileName: attachment.fileName,
      fileType: attachment.fileType,
    };
  }

  async remove(id: string, userId?: string): Promise<void> {
    const attachment = await this.attachmentRepository.findOne({ where: { id } });
    if (!attachment) throw new NotFoundException(`Attachment ${id} not found`);

    await this.deleteFile(attachment.filePath);
    await this.attachmentRepository.remove(attachment);

    this.auditTrailService.log({
      action: 'attachment.deleted',
      entityType: 'attachment',
      entityId: id,
      userId,
    });
  }

  private sanitizeFileName(originalName: string): string {
    const name = originalName
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/\.{2,}/g, '.');
    return name.length > 100 ? name.substring(0, 100) : name;
  }

  private sanitizePathSegment(value: string): string {
    const segment = (value || 'general')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_+|_+$/g, '');
    return segment || 'general';
  }

  private async saveFile(file: Express.Multer.File, dto: UploadFileDto): Promise<string> {
    if (file.size > MAX_FILE_SIZE) {
      throw new BadRequestException(`File size exceeds maximum allowed size of ${MAX_FILE_SIZE / 1024 / 1024}MB`);
    }
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(`File type ${file.mimetype} is not allowed`);
    }
    const safeFileName = this.sanitizeFileName(file.originalname);
    const safeSourceType = this.sanitizePathSegment(dto.sourceType);
    if (this.storageType === 'local') {
      const dateDir = new Date().toISOString().split('T')[0];
      const targetDir = path.join(this.uploadDir, safeSourceType, dateDir);
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
      const fileName = `${Date.now()}-${safeFileName}`;
      const fullPath = path.join(targetDir, fileName);
      fs.writeFileSync(fullPath, file.buffer);
      return fullPath;
    }

    if (this.storageType === 's3') {
      const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
      const s3 = new S3Client({
        region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
        credentials: {
          accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
          secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
        },
      });
      const key = `${safeSourceType}/${Date.now()}-${safeFileName}`;
      await s3.send(new PutObjectCommand({
        Bucket: this.configService.get<string>('S3_BUCKET'),
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }));
      return `s3://${this.configService.get<string>('S3_BUCKET')}/${key}`;
    }

    if (this.storageType === 'azure') {
      const { BlobServiceClient } = await import('@azure/storage-blob');
      const connectionString = this.configService.get<string>('AZURE_STORAGE_CONNECTION_STRING');
      const containerName = this.configService.get<string>('AZURE_CONTAINER', 'attachments');
      if (!connectionString) throw new BadRequestException('Azure storage connection string not configured');
      const blobService = BlobServiceClient.fromConnectionString(connectionString);
      const container = blobService.getContainerClient(containerName);
      const blobName = `${safeSourceType}/${Date.now()}-${safeFileName}`;
      const blockBlob = container.getBlockBlobClient(blobName);
      await blockBlob.upload(file.buffer, file.buffer.length);
      return blockBlob.url;
    }

    throw new BadRequestException(`Unsupported storage type: ${this.storageType}`);
  }

  private async getFileStream(filePath: string): Promise<fs.ReadStream> {
    if (filePath.startsWith('s3://')) {
      const { S3Client, GetObjectCommand } = await import('@aws-sdk/client-s3');
      const s3 = new S3Client({
        region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
        credentials: {
          accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
          secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
        },
      });
      const parts = filePath.replace('s3://', '').split('/');
      const bucket = parts.shift();
      const key = parts.join('/');
      const response = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      return response.Body as fs.ReadStream;
    }

    if (filePath.startsWith('http')) {
      const allowedDomains = this.configService.get<string>('ALLOWED_STORAGE_DOMAINS', '');
      if (allowedDomains) {
        const parsed = new URL(filePath);
        const allowed = allowedDomains.split(',').some(d => parsed.hostname === d.trim() || parsed.hostname.endsWith('.' + d.trim()));
        if (!allowed) {
          throw new BadRequestException('File URL domain is not allowed');
        }
      } else {
        throw new BadRequestException('HTTP file storage is not configured');
      }
      const response = await fetch(filePath);
      const buffer = Buffer.from(await response.arrayBuffer());
      const tempPath = path.join(this.uploadDir, `temp-${Date.now()}`);
      fs.writeFileSync(tempPath, buffer);
      return fs.createReadStream(tempPath);
    }

    const normalized = path.resolve(filePath);
    const uploadDirResolved = path.resolve(this.uploadDir);
    if (!normalized.startsWith(uploadDirResolved)) {
      throw new BadRequestException('Invalid file path');
    }

    if (!fs.existsSync(normalized)) {
      throw new NotFoundException('File not found on storage');
    }
    return fs.createReadStream(normalized);
  }

  private async deleteFile(filePath: string): Promise<void> {
    if (filePath.startsWith('s3://')) {
      const { S3Client, DeleteObjectCommand } = await import('@aws-sdk/client-s3');
      const s3 = new S3Client({
        region: this.configService.get<string>('AWS_REGION', 'us-east-1'),
        credentials: {
          accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
          secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
        },
      });
      const parts = filePath.replace('s3://', '').split('/');
      const bucket = parts.shift();
      const key = parts.join('/');
      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    } else {
      const normalized = path.resolve(filePath);
      const uploadDirResolved = path.resolve(this.uploadDir);
      if (!normalized.startsWith(uploadDirResolved)) {
        throw new BadRequestException('Invalid file path');
      }
      if (fs.existsSync(normalized)) {
        fs.unlinkSync(normalized);
      }
    }
  }

  private async extractTextAsync(file: Express.Multer.File, attachment: Attachment): Promise<void> {
    if (file.mimetype === 'application/pdf') {
      try {
        const { default: pdfParse } = await import('pdf-parse');
        const data = await pdfParse(file.buffer);
        const text = (data.text || '').substring(0, 50000);
        if (text.trim()) {
          await this.attachmentRepository.update(attachment.id, { ocrText: text });
          this.logger.log(`Extracted ${text.length} chars from PDF ${attachment.id}`);
        }
      } catch (err: unknown) {
        this.logger.warn(`PDF text extraction failed for ${attachment.id}: ${err instanceof Error ? err.message : String(err)}`);
      }
      return;
    }

    if (file.mimetype.startsWith('image/')) {
      this.logger.log(`OCR not available for image ${attachment.id}, skipping text extraction`);
    }
  }
}
