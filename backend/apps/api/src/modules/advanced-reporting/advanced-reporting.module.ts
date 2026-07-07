import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AdvancedReportingController } from './advanced-reporting.controller';
import { AdvancedReportingService } from './advanced-reporting.service';
import { ReportScheduleService } from './report-schedule.service';
import { ReportGenerationService } from './report-generation.service';
import { ReportDeliveryService } from './report-delivery.service';
import { ReportDefinition } from './entities/report-definition.entity';
import { ReportSchedule } from './entities/report-schedule.entity';
import { ReportExecution } from './entities/report-execution.entity';
import { MailModule } from '../mail/mail.module';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReportDefinition, ReportSchedule, ReportExecution]),
    ScheduleModule.forRoot(),
    MailModule,
    WhatsAppModule,
    AuditTrailModule,
  ],
  controllers: [AdvancedReportingController],
  providers: [AdvancedReportingService, ReportScheduleService, ReportGenerationService, ReportDeliveryService],
  exports: [AdvancedReportingService],
})
export class AdvancedReportingModule {}
