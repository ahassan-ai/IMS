import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { DocumentVersion } from './entities/document-version.entity';
import { AddVersionDto } from './dto/document.dto';
import { AttachmentsService } from '../attachments/attachments.service';

@Injectable()
export class DocumentVersionService {
  constructor(
    @InjectRepository(DocumentVersion)
    private versionRepository: Repository<DocumentVersion>,
    @InjectRepository(Document)
    private documentRepository: Repository<Document>,
    private attachmentsService: AttachmentsService,
  ) {}

  async addVersion(id: string, dto: AddVersionDto, file?: Express.Multer.File): Promise<DocumentVersion> {
    const doc = await this.documentRepository.findOne({ where: { id } });
    if (!doc) throw new NotFoundException(`Document ${id} not found`);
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
    return this.versionRepository.find({
      where: { documentId: id },
      order: { versionNumber: 'DESC' },
      relations: {
    createdBy: true
},
    });
  }

  async compareVersions(id: string, dto: { version1: string; version2: string }) {
    const v1 = await this.versionRepository.findOne({
      where: { id: dto.version1, documentId: id },
      relations: {
    createdBy: true
},
    });
    const v2 = await this.versionRepository.findOne({
      where: { id: dto.version2, documentId: id },
      relations: {
    createdBy: true
},
    });
    if (!v1) throw new NotFoundException(`Version ${dto.version1} not found`);
    if (!v2) throw new NotFoundException(`Version ${dto.version2} not found`);
    return { version1: v1, version2: v2 };
  }
}
