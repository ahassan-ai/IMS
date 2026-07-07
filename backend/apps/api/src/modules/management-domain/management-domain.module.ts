import { Module } from '@nestjs/common';
import { ManagementReviewModule } from '../management-review/management-review.module';
import { ReportingModule } from '../reporting/reporting.module';
import { AdvancedReportingModule } from '../advanced-reporting/advanced-reporting.module';
import { DashboardModule } from '../dashboard/dashboard.module';
import { DashboardLayoutModule } from '../dashboard-layout/dashboard-layout.module';

@Module({
  imports: [
    ManagementReviewModule,
    ReportingModule,
    AdvancedReportingModule,
    DashboardModule,
    DashboardLayoutModule,
  ],
  exports: [
    ManagementReviewModule,
    ReportingModule,
    AdvancedReportingModule,
    DashboardModule,
    DashboardLayoutModule,
  ],
})
export class ManagementDomainModule {}
