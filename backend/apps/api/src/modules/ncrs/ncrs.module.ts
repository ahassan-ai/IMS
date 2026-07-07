import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NcrsController } from './ncrs.controller';
import { NcrsService } from './ncrs.service';
import { Ncr } from './entities/ncr.entity';
import { NcrInvestigation } from './entities/ncr-investigation.entity';
import { NcrVerification } from './entities/ncr-verification.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Audit } from '../audits/entities/audit.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { User } from '../users/entities/user.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ncr, NcrInvestigation, NcrVerification, Finding, Audit, IsoClause, User]),
    AuditTrailModule,
  ],
  controllers: [NcrsController],
  providers: [NcrsService],
  exports: [NcrsService],
})
export class NcrsModule {}
