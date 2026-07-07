import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditProgramController } from './audit-program.controller';
import { AuditProgramService } from './audit-program.service';
import { AuditProgram } from './entities/audit-program.entity';
import { AuditProgramDepartment } from './entities/audit-program-department.entity';
import { AuditProgramSchedule } from './entities/audit-program-schedule.entity';
import { AuditFrequencyMatrix } from './entities/audit-frequency-matrix.entity';
import { AuditCriteriaType } from './entities/audit-criteria-type.entity';
import { Department } from '../departments/entities/department.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Document } from '../documents/entities/document.entity';
import { DocumentAuditLink } from '../documents/entities/document-audit-link.entity';
import { Audit } from '../audits/entities/audit.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { AuditTrailModule } from '../audit-trail/audit-trail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AuditProgram,
      AuditProgramDepartment,
      AuditProgramSchedule,
      AuditFrequencyMatrix,
      AuditCriteriaType,
      Department,
      IsoClause,
      Document,
      DocumentAuditLink,
      Audit,
      Finding,
      Ncr,
    ]),
    AuditTrailModule,
  ],
  controllers: [AuditProgramController],
  providers: [AuditProgramService],
  exports: [AuditProgramService],
})
export class AuditProgramModule {}
