import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { DocumentAuditLink } from './entities/document-audit-link.entity';
import { CreateLinkDto } from './dto/document.dto';

@Injectable()
export class DocumentLinkService {
  constructor(
    @InjectRepository(DocumentAuditLink)
    private linkRepository: Repository<DocumentAuditLink>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
  ) {}

  async getLinks(id: string): Promise<DocumentAuditLink[]> {
    const doc = await this.documentRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException(`Document ${id} not found`);
    return this.linkRepository.find({ where: { documentId: id } });
  }

  async createLink(id: string, dto: CreateLinkDto): Promise<DocumentAuditLink> {
    const doc = await this.documentRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException(`Document ${id} not found`);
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
}
