import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { DashboardRiskService } from './dashboard-risk.service';
import { DashboardGovernanceService } from './dashboard-governance.service';
import { DashboardCalendarService } from './dashboard-calendar.service';
import { Audit } from '../audits/entities/audit.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { CapaAction } from '../capa/entities/capa-action.entity';
import { Risk } from '../risks/entities/risk.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { AuditTrail } from '../audit-trail/entities/audit-trail.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Audit, Finding, Ncr, CapaRecord, CapaAction, Risk, DigitalSignature, AuditTrail]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService, DashboardRiskService, DashboardGovernanceService, DashboardCalendarService],
})
export class DashboardModule {}
