import { Module } from '@nestjs/common';
import { DocumentsModule } from '../documents/documents.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { DigitalSignaturesModule } from '../digital-signatures/digital-signatures.module';
import { AttachmentsModule } from '../attachments/attachments.module';

@Module({
  imports: [DocumentsModule, ApprovalsModule, DigitalSignaturesModule, AttachmentsModule],
  exports: [DocumentsModule, ApprovalsModule, DigitalSignaturesModule, AttachmentsModule],
})
export class DocumentDomainModule {}
