import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Audit } from '../audits/entities/audit.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { CapaAction } from '../capa/entities/capa-action.entity';
import { Risk } from '../risks/entities/risk.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Audit, Finding, Ncr, CapaRecord, CapaAction, Risk]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
