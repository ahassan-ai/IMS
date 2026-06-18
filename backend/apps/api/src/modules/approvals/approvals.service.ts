import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Approval } from './entities/approval.entity';
import {
  CreateApprovalDto,
  ApproveDto,
  RejectDto,
  ApprovalFilterDto,
} from './dto/approval.dto';

@Injectable()
export class ApprovalsService {
  constructor(
    @InjectRepository(Approval)
    private approvalRepository: Repository<Approval>,
  ) {}

  async create(dto: CreateApprovalDto): Promise<Approval> {
    const approval = this.approvalRepository.create(dto);
    return this.approvalRepository.save(approval);
  }

  async findAll(filter?: ApprovalFilterDto): Promise<Approval[]> {
    const where: any = {};
    if (filter?.status) where.status = filter.status;
    if (filter?.sourceType) where.sourceType = filter.sourceType;
    return this.approvalRepository.find({
      where,
      relations: ['requestedBy', 'approvedBy', 'signature'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Approval> {
    const approval = await this.approvalRepository.findOne({
      where: { id },
      relations: ['requestedBy', 'approvedBy', 'signature'],
    });
    if (!approval) throw new NotFoundException(`Approval ${id} not found`);
    return approval;
  }

  async approve(id: string, dto: ApproveDto): Promise<Approval> {
    const approval = await this.findOne(id);
    if (approval.status !== 'pending') {
      throw new BadRequestException(`Approval is already ${approval.status}`);
    }
    approval.status = 'approved';
    approval.approvedById = dto.approvedById;
    approval.comments = dto.comments || null;

    if (dto.signatureData) {
      const { DigitalSignature } = require('../../digital-signatures/entities/digital-signature.entity');
      const signatureRepo = this.approvalRepository.manager.getRepository(DigitalSignature);
      const signature = signatureRepo.create({
        userId: dto.approvedById,
        sourceType: approval.sourceType,
        sourceId: approval.sourceId,
        signatureData: dto.signatureData,
        signatureType: 'approval',
        ipAddress: dto.ipAddress || null,
        signedAt: new Date(),
      });
      const savedSig = await signatureRepo.save(signature);
      approval.signatureId = savedSig.id;
    }

    return this.approvalRepository.save(approval);
  }

  async reject(id: string, dto: RejectDto): Promise<Approval> {
    const approval = await this.findOne(id);
    if (approval.status !== 'pending') {
      throw new BadRequestException(`Approval is already ${approval.status}`);
    }
    approval.status = 'rejected';
    approval.approvedById = dto.rejectedById;
    approval.comments = dto.comments || dto.reason;
    return this.approvalRepository.save(approval);
  }

  async remove(id: string): Promise<void> {
    const approval = await this.findOne(id);
    await this.approvalRepository.remove(approval);
  }
}
