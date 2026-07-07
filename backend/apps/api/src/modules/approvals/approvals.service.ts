import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import type { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Approval } from './entities/approval.entity';
import {
  CreateApprovalDto,
  ApproveDto,
  RejectDto,
  ApprovalFilterDto,
} from './dto/approval.dto';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

@Injectable()
export class ApprovalsService {
  constructor(
    @InjectRepository(Approval)
    private approvalRepository: Repository<Approval>,
    private auditTrailService: AuditTrailService,
  ) {}

  async create(dto: CreateApprovalDto, userId?: string): Promise<Approval> {
    const approval = this.approvalRepository.create(dto);
    const saved = await this.approvalRepository.save(approval);
    await this.auditTrailService.log({
      entityType: 'approval',
      entityId: saved.id,
      action: 'approval.created',
      metadata: { approvalType: saved.approvalType, sourceType: saved.sourceType },
      userId,
    });
    return saved;
  }

  async findAll(filter?: ApprovalFilterDto): Promise<Approval[]> {
    const where: Record<string, unknown> = {};
    if (filter?.status) where.status = filter.status;
    if (filter?.sourceType) where.sourceType = filter.sourceType;
    return this.approvalRepository.find({
      where,
      relations: {
    requestedBy: true,
    approvedBy: true,
    signature: true
},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Approval> {
    const approval = await this.approvalRepository.findOne({
      where: { id },
      relations: {
    requestedBy: true,
    approvedBy: true,
    signature: true
},
    });
    if (!approval) throw new NotFoundException(`Approval ${id} not found`);
    return approval;
  }

  async approve(id: string, dto: ApproveDto, userId?: string): Promise<Approval> {
    const approval = await this.findOne(id);
    if (approval.status !== 'pending') {
      throw new BadRequestException(`Approval is already ${approval.status}`);
    }
    const oldStatus = approval.status;
    approval.status = 'approved';
    approval.approvedById = dto.approvedById;
    approval.comments = dto.comments || null;

    if (dto.signatureData) {
      const { DigitalSignature: DigitalSignatureClass } = await import('../digital-signatures/entities/digital-signature.entity');
      const signatureRepo = this.approvalRepository.manager.getRepository(DigitalSignatureClass);
      const signature = signatureRepo.create({
        userId: dto.approvedById,
        sourceType: approval.sourceType,
        sourceId: approval.sourceId,
        signatureData: dto.signatureData,
        signatureType: 'approval',
        ipAddress: dto.ipAddress || undefined,
        signedAt: new Date(),
      });
      const savedSig = await signatureRepo.save(signature) as DigitalSignature;
      approval.signatureId = savedSig.id;
    }

    const saved = await this.approvalRepository.save(approval);
    await this.auditTrailService.log({
      entityType: 'approval',
      entityId: id,
      action: 'approval.approved',
      changes: { status: { from: oldStatus, to: 'approved' } },
      metadata: { approvedById: dto.approvedById },
      userId,
    });
    return saved;
  }

  async reject(id: string, dto: RejectDto, userId?: string): Promise<Approval> {
    const approval = await this.findOne(id);
    if (approval.status !== 'pending') {
      throw new BadRequestException(`Approval is already ${approval.status}`);
    }
    const oldStatus = approval.status;
    approval.status = 'rejected';
    approval.approvedById = dto.rejectedById;
    approval.comments = dto.comments || dto.reason;
    const saved = await this.approvalRepository.save(approval);
    await this.auditTrailService.log({
      entityType: 'approval',
      entityId: id,
      action: 'approval.rejected',
      changes: { status: { from: oldStatus, to: 'rejected' } },
      metadata: { rejectedById: dto.rejectedById, reason: dto.reason },
      userId,
    });
    return saved;
  }

  async remove(id: string, userId?: string): Promise<void> {
    const approval = await this.findOne(id);
    await this.approvalRepository.update(id, { deletedAt: new Date(), deletedBy: userId });
    await this.auditTrailService.log({
      entityType: 'approval',
      entityId: id,
      action: 'approval.deleted',
      metadata: { approvalType: approval.approvalType, sourceType: approval.sourceType },
      userId,
    });
  }
}
