import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PrivacyComplianceController } from './privacy-compliance.controller';
import { PrivacyComplianceService } from './privacy-compliance.service';
import { DataProcessingRecord } from './entities/data-processing-record.entity';
import { ConsentRecord } from './entities/consent-record.entity';
import { DataSubjectRequest } from './entities/data-subject-request.entity';
import { PrivacyImpactAssessment } from './entities/privacy-impact-assessment.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DataProcessingRecord,
      ConsentRecord,
      DataSubjectRequest,
      PrivacyImpactAssessment,
    ]),
    AuditTrailModule,
  ],
  controllers: [PrivacyComplianceController],
  providers: [PrivacyComplianceService],
  exports: [PrivacyComplianceService],
})
export class PrivacyComplianceModule {}
