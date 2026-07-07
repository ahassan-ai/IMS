import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { DocumentVersionService } from './document-version.service';
import { DocumentDistributionService } from './document-distribution.service';
import { DocumentLinkService } from './document-link.service';
import { Document } from './entities/document.entity';
import { DocumentVersion } from './entities/document-version.entity';
import { DocumentAuditLink } from './entities/document-audit-link.entity';
import { DocumentDistribution } from './entities/document-distribution.entity';
import { Attachment } from '../attachments/entities/attachment.entity';
import { User } from '../users/entities/user.entity';
import { AttachmentsModule } from '../attachments/attachments.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Document, DocumentVersion, DocumentAuditLink, DocumentDistribution, Attachment, User]),
    AttachmentsModule,
    ApprovalsModule,
    AuditTrailModule,
  ],
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentVersionService, DocumentDistributionService, DocumentLinkService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
