import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { DocumentDistribution } from './entities/document-distribution.entity';
import { User } from '../users/entities/user.entity';
import { CreateDistributionDto, DocumentRegistersQueryDto } from './dto/document.dto';

@Injectable()
export class DocumentDistributionService {
  constructor(
    @InjectRepository(DocumentDistribution)
    private distributionRepository: Repository<DocumentDistribution>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async recordDistribution(dto: CreateDistributionDto): Promise<DocumentDistribution> {
    const document = await this.documentRepository.findOne({ where: { id: dto.documentId } });
    if (!document) throw new NotFoundException(`Document ${dto.documentId} not found`);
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
    const where: Record<string, unknown> = {};
    if (documentId) where.documentId = documentId;
    return this.distributionRepository.find({
      where,
      relations: {
    document: true,
    recipient: true
},
      order: { distributedAt: 'DESC' },
    });
  }
}
