import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerSatisfactionSurvey } from './entities/customer-satisfaction-survey.entity';
import { CustomerSatisfactionResponse } from './entities/customer-satisfaction-response.entity';
import { SatisfactionGapAnalysis } from './entities/satisfaction-gap-analysis.entity';
import { CustomerSatisfactionController } from './customer-satisfaction.controller';
import { CustomerSatisfactionService } from './customer-satisfaction.service';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [TypeOrmModule.forFeature([CustomerSatisfactionSurvey, CustomerSatisfactionResponse, SatisfactionGapAnalysis]), AuditTrailModule],
  controllers: [CustomerSatisfactionController],
  providers: [CustomerSatisfactionService],
  exports: [CustomerSatisfactionService],
})
export class CustomerSatisfactionModule {}
