import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditProgramController } from './audit-program.controller';
import { AuditProgramService } from './audit-program.service';
import { AuditProgram } from './entities/audit-program.entity';
import { AuditProgramDepartment } from './entities/audit-program-department.entity';
import { AuditProgramSchedule } from './entities/audit-program-schedule.entity';
import { AuditFrequencyMatrix } from './entities/audit-frequency-matrix.entity';
import { Department } from '../departments/entities/department.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Audit } from '../audits/entities/audit.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AuditProgram,
      AuditProgramDepartment,
      AuditProgramSchedule,
      AuditFrequencyMatrix,
      Department,
      IsoClause,
      Audit,
    ]),
  ],
  controllers: [AuditProgramController],
  providers: [AuditProgramService],
})
export class AuditProgramModule {}
