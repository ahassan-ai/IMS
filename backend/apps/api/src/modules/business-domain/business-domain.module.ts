import { Module } from '@nestjs/common';
import { SuppliersModule } from '../suppliers/suppliers.module';
import { CustomerSatisfactionModule } from '../customer-satisfaction/customer-satisfaction.module';
import { AssetManagementModule } from '../asset-management/asset-management.module';
import { MeetingsModule } from '../meetings/meetings.module';
import { SuggestionsModule } from '../suggestions/suggestions.module';
import { TrainingModule } from '../training/training.module';
import { OhsModule } from '../ohs/ohs.module';
import { PrivacyComplianceModule } from '../privacy-compliance/privacy-compliance.module';

@Module({
  imports: [
    SuppliersModule,
    CustomerSatisfactionModule,
    AssetManagementModule,
    MeetingsModule,
    SuggestionsModule,
    TrainingModule,
    OhsModule,
    PrivacyComplianceModule,
  ],
  exports: [
    SuppliersModule,
    CustomerSatisfactionModule,
    AssetManagementModule,
    MeetingsModule,
    SuggestionsModule,
    TrainingModule,
    OhsModule,
    PrivacyComplianceModule,
  ],
})
export class BusinessDomainModule {}
