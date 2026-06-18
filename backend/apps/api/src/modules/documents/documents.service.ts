import {
  Injectable,
  NotFoundException,
  BadRequestException,
  StreamableFile,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, ILike } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Document } from './entities/document.entity';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentAuditLink } from './entities/document-audit-link.entity';
import { DocumentDistribution } from './entities/document-distribution.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { User } from '../users/entities/user.entity';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateDocumentDto,
  UpdateDocumentDto,
  AddVersionDto,
  CreateLinkDto,
  UpdateDocumentStatusDto,
  CreateDistributionDto,
  DocumentRegistersQueryDto,
  DocumentStatus,
} from './dto/document.dto';
import { AttachmentsService } from '../attachments/attachments.service';
import { ApprovalsService } from '../approvals/approvals.service';

@Injectable()
export class DocumentsService {
  private readonly statusFlow = {
    draft: 'review',
    review: 'approved',
    approved: 'published',
    published: 'obsolete',
  };

  constructor(
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    @InjectRepository(DocumentVersion)
    private versionRepository: Repository<DocumentVersion>,
    @InjectRepository(DocumentAuditLink)
    private linkRepository: Repository<DocumentAuditLink>,
    @InjectRepository(DocumentDistribution)
    private distributionRepository: Repository<DocumentDistribution>,
    @InjectRepository(Attachment)
    private attachmentRepository: Repository<Attachment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private attachmentsService: AttachmentsService,
    private approvalsService: ApprovalsService,
  ) {}

  private async generateDocumentNumber(): Promise<string> {
    const lastDoc = await this.documentRepository
      .createQueryBuilder('d')
      .select('d.documentNumber', 'documentNumber')
      .orderBy('d.documentNumber', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastDoc?.documentNumber) {
      const parts = lastDoc.documentNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `DOC-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateDocumentDto): Promise<Document> {
    const { approverIds, ...rest } = dto;
    const doc = this.documentRepository.create({
      ...rest,
      documentNumber: dto.code || await this.generateDocumentNumber(),
      status: DocumentStatus.DRAFT,
      currentVersion: 1,
    });
    const saved = await this.documentRepository.save(doc);

    const initialVersion = this.versionRepository.create({
      documentId: saved.id,
      versionNumber: 1,
      filePath: '',
      changeSummary: 'Initial version',
      createdById: dto.ownerId,
    });
    await this.versionRepository.save(initialVersion);

    if (approverIds?.length) {
      await Promise.all(
        approverIds.map((userId) =>
          this.approvalsService.create({
            approvalType: 'document_review',
            sourceType: 'document',
            sourceId: saved.id,
            requestedById: dto.ownerId,
            approvedById: userId,
          }),
        ),
      );
    }

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: any = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.documentRepository.findAndCount({
      relations: ['department', 'owner', 'versions'],
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<Document> {
    const doc = await this.documentRepository.findOne({
      where: { id },
      relations: ['department', 'owner', 'versions', 'versions.createdBy', 'auditLinks'],
    });
    if (!doc) throw new NotFoundException(`Document ${id} not found`);
    return doc;
  }

  async download(id: string): Promise<{ file: StreamableFile; fileName: string; fileType: string }> {
    const doc = await this.findOne(id);
    const latestVersion = doc.versions?.sort((a, b) => b.versionNumber - a.versionNumber)?.[0];
    if (!latestVersion?.filePath) throw new NotFoundException('No file uploaded for this document');

    const attachment = await this.attachmentRepository.findOne({
      where: { filePath: latestVersion.filePath },
    });
    if (!attachment) {
      if (fs.existsSync(latestVersion.filePath)) {
        const fileStream = fs.createReadStream(latestVersion.filePath);
        const ext = path.extname(latestVersion.filePath).toLowerCase();
        const mimeMap: Record<string, string> = {
          '.pdf': 'application/pdf',
          '.doc': 'application/msword',
          '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          '.xls': 'application/vnd.ms-excel',
          '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        };
        return {
          file: new StreamableFile(fileStream),
          fileName: path.basename(latestVersion.filePath),
          fileType: mimeMap[ext] || 'application/octet-stream',
        };
      }
      throw new NotFoundException('File not found');
    }

    const fileStream = fs.createReadStream(attachment.filePath);
    return {
      file: new StreamableFile(fileStream),
      fileName: attachment.fileName,
      fileType: attachment.fileType,
    };
  }

  async update(id: string, dto: UpdateDocumentDto): Promise<Document> {
    const doc = await this.findOne(id);
    Object.assign(doc, dto);
    return this.documentRepository.save(doc);
  }

  async remove(id: string): Promise<void> {
    const doc = await this.findOne(id);
    await this.linkRepository.delete({ documentId: id });
    await this.versionRepository.delete({ documentId: id });
    await this.documentRepository.remove(doc);
  }

  async updateStatus(
    id: string,
    dto: UpdateDocumentStatusDto,
  ): Promise<Document> {
    const doc = await this.findOne(id);
    const allowedNext = this.statusFlow[doc.status];
    if (!allowedNext && dto.status !== 'obsolete') {
      throw new BadRequestException(
        `Cannot transition from ${doc.status} to ${dto.status}`,
      );
    }
    if (doc.status === 'obsolete') {
      throw new BadRequestException('Cannot transition from obsolete status');
    }
    if (dto.status === DocumentStatus.OBSOLETE) {
      doc.status = DocumentStatus.OBSOLETE;
    } else if (dto.status !== allowedNext) {
      throw new BadRequestException(
        `Invalid transition: ${doc.status} -> ${dto.status}. Allowed: ${allowedNext}`,
      );
    } else {
      doc.status = dto.status;
    }
    return this.documentRepository.save(doc);
  }

  async submitForReview(id: string, requestedById: string): Promise<Document> {
    const doc = await this.findOne(id);
    if (doc.status !== DocumentStatus.DRAFT) {
      throw new BadRequestException(`Cannot submit document in ${doc.status} status`);
    }

    const approvals = await this.approvalsService.findAll({
      sourceType: 'document',
      status: 'pending',
    });
    const docApprovals = approvals.filter((a) => a.sourceId === id);

    if (!docApprovals.length) {
      throw new BadRequestException('No reviewers assigned to this document');
    }

    doc.status = DocumentStatus.REVIEW;
    return this.documentRepository.save(doc);
  }

  async handleApprovalUpdate(sourceId: string): Promise<void> {
    const approvals = await this.approvalsService.findAll({
      sourceType: 'document',
    });
    const docApprovals = approvals.filter((a) => a.sourceId === sourceId);
    const allApproved = docApprovals.every((a) => a.status === 'approved');
    const anyRejected = docApprovals.some((a) => a.status === 'rejected');

    if (allApproved) {
      await this.documentRepository.update(sourceId, { status: DocumentStatus.APPROVED });
    } else if (anyRejected) {
      await this.documentRepository.update(sourceId, { status: DocumentStatus.DRAFT });
    }
  }

  async getApprovals(id: string) {
    await this.findOne(id);
    return this.approvalsService.findAll({ sourceType: 'document' }).then((all) =>
      all.filter((a) => a.sourceId === id),
    );
  }

  async addVersion(id: string, dto: AddVersionDto, file?: Express.Multer.File): Promise<DocumentVersion> {
    const doc = await this.findOne(id);
    let filePath = '';
    if (file) {
      const attachment = await this.attachmentsService.upload(file, {
        sourceType: 'document_version',
        sourceId: id,
        uploadedById: dto.createdById,
      });
      filePath = attachment.filePath || '';
    }
    const version = this.versionRepository.create({
      documentId: id,
      versionNumber: doc.currentVersion + 1,
      filePath,
      changeSummary: dto.changeSummary,
      createdById: dto.createdById,
    });
    const saved = await this.versionRepository.save(version);
    doc.currentVersion = doc.currentVersion + 1;
    await this.documentRepository.save(doc);
    return saved;
  }

  async getVersions(id: string): Promise<DocumentVersion[]> {
    await this.findOne(id);
    return this.versionRepository.find({
      where: { documentId: id },
      order: { versionNumber: 'DESC' },
      relations: ['createdBy'],
    });
  }

  async getLinks(id: string): Promise<DocumentAuditLink[]> {
    await this.findOne(id);
    return this.linkRepository.find({ where: { documentId: id } });
  }

  async createLink(id: string, dto: CreateLinkDto): Promise<DocumentAuditLink> {
    await this.findOne(id);
    const link = this.linkRepository.create({
      documentId: id,
      sourceType: dto.sourceType,
      sourceId: dto.sourceId,
    });
    return this.linkRepository.save(link);
  }

  async removeLink(id: string): Promise<void> {
    const link = await this.linkRepository.findOne({ where: { id } });
    if (!link) throw new NotFoundException(`Link ${id} not found`);
    await this.linkRepository.remove(link);
  }

  async getInventoryRegister(query: DocumentRegistersQueryDto) {
    const where: any = {};
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    return this.documentRepository.find({
      where,
      relations: ['department', 'owner'],
      order: { documentNumber: 'ASC' },
    });
  }

  async getFormsRegister(query: DocumentRegistersQueryDto) {
    const where: any = { type: 'form' };
    if (query.status) where.status = query.status;
    return this.documentRepository.find({
      where,
      relations: ['department', 'owner'],
      order: { documentNumber: 'ASC' },
    });
  }

  async getRetentionRegister(query: DocumentRegistersQueryDto) {
    const where: any = {};
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    return this.documentRepository.find({
      where,
      relations: ['department', 'owner'],
      order: { retentionPeriod: 'ASC', documentNumber: 'ASC' },
    });
  }

  async getDistributionRegister(query: DocumentRegistersQueryDto) {
    const where: any = {};
    if (query.type) where.type = query.type;
    return this.documentRepository.find({
      where,
      relations: ['department', 'owner', 'versions'],
      order: { documentNumber: 'ASC' },
    });
  }

  async recordDistribution(dto: CreateDistributionDto): Promise<DocumentDistribution> {
    const document = await this.findOne(dto.documentId);
    const recipient = await this.userRepository.findOne({ where: { id: dto.recipientId } });
    if (!recipient) throw new NotFoundException('Recipient not found');

    const distribution = this.distributionRepository.create({
      documentId: dto.documentId,
      recipientId: dto.recipientId,
      distributedVersion: dto.distributedVersion || document.currentVersion,
      notes: dto.notes,
    });
    return this.distributionRepository.save(distribution);
  }

  async acknowledgeDistribution(id: string): Promise<DocumentDistribution> {
    const distribution = await this.distributionRepository.findOne({ where: { id } });
    if (!distribution) throw new NotFoundException('Distribution record not found');
    distribution.acknowledged = true;
    distribution.acknowledgedAt = new Date();
    return this.distributionRepository.save(distribution);
  }

  async getDistributions(documentId?: string): Promise<DocumentDistribution[]> {
    const where: any = {};
    if (documentId) where.documentId = documentId;
    return this.distributionRepository.find({
      where,
      relations: ['document', 'recipient'],
      order: { distributedAt: 'DESC' },
    });
  }
}
