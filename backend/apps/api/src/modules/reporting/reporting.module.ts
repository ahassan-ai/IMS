import { Module } from '@nestjs/common';
import { ReportingController } from './reporting.controller';
import { ReportGeneratorService } from './report-generator.service';
import { ReportExportService } from './report-export.service';
import { DataImportService } from './data-import.service';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [AuditTrailModule],
  controllers: [ReportingController],
  providers: [ReportGeneratorService, ReportExportService, DataImportService],
  exports: [ReportGeneratorService],
})
export class ReportingModule {}
