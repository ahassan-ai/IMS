import {
  Injectable,
  NotFoundException,
  BadRequestException,
  StreamableFile,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Document } from './entities/document.entity';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentAuditLink } from './entities/document-audit-link.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { PaginationDto, PaginatedResult } from '../../common/dto/pagination.dto';
import {
  CreateDocumentDto,
  UpdateDocumentDto,
  UpdateDocumentStatusDto,
  DocumentRegistersQueryDto,
  DocumentStatus,
} from './dto/document.dto';
import { ApprovalsService } from '../approvals/approvals.service';
import { duplicateEntity } from '../../common/utils/duplicate-entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class DocumentsService {
  private readonly statusFlow: Record<string, string> = {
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
    @InjectRepository(Attachment)
    private attachmentRepository: Repository<Attachment>,
    private approvalsService: ApprovalsService,
    private auditTrailService: AuditTrailService,
  ) {}

  private async generateDocumentNumber(): Promise<string> {
    const lastDoc = await this.documentRepository
      .createQueryBuilder('d')
      .select('d.documentNumber', 'documentNumber')
      .orderBy('d."documentNumber"', 'DESC')
      .getRawOne();

    let nextSeq = 1;
    if (lastDoc?.documentNumber) {
      const parts = lastDoc.documentNumber.split('-');
      nextSeq = parseInt(parts[1], 10) + 1;
    }
    return `DOC-${String(nextSeq).padStart(5, '0')}`;
  }

  async create(dto: CreateDocumentDto, userId?: string): Promise<Document> {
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
        approverIds.map((id) =>
          this.approvalsService.create({
            approvalType: 'document_review',
            sourceType: 'document',
            sourceId: saved.id,
            requestedById: dto.ownerId,
            approvedById: id,
          }),
        ),
      );
    }

    await this.auditTrailService.log({
      entityType: 'document',
      entityId: saved.id,
      action: 'document.created',
      metadata: { documentNumber: saved.documentNumber, title: saved.title },
      userId,
    });

    return saved;
  }

  async findAll(paginationDto?: PaginationDto) {
    const { page = 1, limit = 10, sortBy, sortOrder = 'DESC' as const } = paginationDto || {};
    const order: Record<string, unknown> = sortBy ? { [sortBy]: sortOrder } : { createdAt: 'DESC' };
    const [data, total] = await this.documentRepository.findAndCount({
      relations: {
    department: true,
    owner: true,
    versions: true
},
      order,
      skip: (page - 1) * limit,
      take: limit,
    });
    return PaginatedResult.from(data, total, page, limit);
  }

  async findOne(id: string): Promise<Document> {
    const doc = await this.documentRepository.findOne({
      where: { id },
      relations: {
    department: true,
    owner: true,
    versions: {
                                            createdBy: true
    },
    auditLinks: true
},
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

  async update(id: string, dto: UpdateDocumentDto, userId?: string): Promise<Document> {
    const doc = await this.findOne(id);
    const changes: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined && (doc as any)[key] !== value) {
        changes[key] = value;
      }
    }
    Object.assign(doc, dto);
    const saved = await this.documentRepository.save(doc);

    if (Object.keys(changes).length > 0) {
      await this.auditTrailService.log({
        entityType: 'document',
        entityId: id,
        action: 'document.updated',
        changes,
        metadata: { documentNumber: doc.documentNumber },
        userId,
      });
    }

    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const doc = await this.findOne(id);
    await this.documentRepository.update(id, {
      deletedAt: new Date(),
      deletedBy: userId,
    });

    await this.auditTrailService.log({
      entityType: 'document',
      entityId: id,
      action: 'document.deleted',
      metadata: { documentNumber: doc.documentNumber, title: doc.title },
      userId,
    });
  }

  async updateStatus(
    id: string,
    dto: UpdateDocumentStatusDto,
    userId?: string,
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
    const saved = await this.documentRepository.save(doc);

    await this.auditTrailService.log({
      entityType: 'document',
      entityId: id,
      action: 'document.status.updated',
      changes: { from: doc.status, to: dto.status },
      metadata: { documentNumber: doc.documentNumber },
      userId,
    });

    return saved;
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

  async duplicate(id: string, name?: string): Promise<Document> {
    return duplicateEntity(this.documentRepository, id, (clone) => {
      if (name) clone.title = name;
      delete clone.documentNumber;
      clone.status = DocumentStatus.DRAFT;
      clone.currentVersion = 1;
      return clone;
    });
  }

  async getInventoryRegister(query: DocumentRegistersQueryDto) {
    const where: Record<string, unknown> = {};
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    return this.documentRepository.find({
      where,
      relations: {
    department: true,
    owner: true
},
      order: { documentNumber: 'ASC' },
    });
  }

  async getFormsRegister(query: DocumentRegistersQueryDto) {
    const where: Record<string, unknown> = { type: 'form' };
    if (query.status) where.status = query.status;
    return this.documentRepository.find({
      where,
      relations: {
    department: true,
    owner: true
},
      order: { documentNumber: 'ASC' },
    });
  }

  async getRetentionRegister(query: DocumentRegistersQueryDto) {
    const where: Record<string, unknown> = {};
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;
    return this.documentRepository.find({
      where,
      relations: {
    department: true,
    owner: true
},
      order: { retentionPeriod: 'ASC', documentNumber: 'ASC' },
    });
  }

  async getDistributionRegister(query: DocumentRegistersQueryDto) {
    const where: Record<string, unknown> = {};
    if (query.type) where.type = query.type;
    return this.documentRepository.find({
      where,
      relations: {
    department: true,
    owner: true,
    versions: true
},
      order: { documentNumber: 'ASC' },
    });
  }

}
