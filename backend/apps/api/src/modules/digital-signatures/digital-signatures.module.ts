import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DigitalSignaturesController } from './digital-signatures.controller';
import { DigitalSignaturesService } from './digital-signatures.service';
import { DigitalSignature } from './entities/digital-signature.entity';
import { EsignatureProviderConfig } from './entities/esignature-provider-config.entity';
import { DocuSignProvider } from './providers/docusign.provider';
import { AdobeSignProvider } from './providers/adobe-sign.provider';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([DigitalSignature, EsignatureProviderConfig]), AuditTrailModule],
  controllers: [DigitalSignaturesController],
  providers: [DigitalSignaturesService, DocuSignProvider, AdobeSignProvider],
  exports: [DigitalSignaturesService],
})
export class DigitalSignaturesModule {}
