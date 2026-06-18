import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AdvancedReportingController } from './advanced-reporting.controller';
import { AdvancedReportingService } from './advanced-reporting.service';
import { ReportDefinition } from './entities/report-definition.entity';
import { ReportSchedule } from './entities/report-schedule.entity';
import { ReportExecution } from './entities/report-execution.entity';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReportDefinition, ReportSchedule, ReportExecution]),
    ScheduleModule.forRoot(),
    MailModule,
  ],
  controllers: [AdvancedReportingController],
  providers: [AdvancedReportingService],
  exports: [AdvancedReportingService],
})
export class AdvancedReportingModule {}
