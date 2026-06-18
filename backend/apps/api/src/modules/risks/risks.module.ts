import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RisksController } from './risks.controller';
import { RisksService } from './risks.service';
import { Risk } from './entities/risk.entity';
import { Opportunity } from './entities/opportunity.entity';
import { ComplianceObligation } from './entities/compliance-obligation.entity';
import { RiskEscalation } from './entities/risk-escalation.entity';
import { RiskFindingLink } from './entities/risk-finding-link.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Risk,
      Opportunity,
      ComplianceObligation,
      RiskEscalation,
      RiskFindingLink,
    ]),
  ],
  controllers: [RisksController],
  providers: [RisksService],
  exports: [RisksService],
})
export class RisksModule {}
