import { Module } from '@nestjs/common';
import { AuditProgramModule } from '../audit-program/audit-program.module';
import { AuditsModule } from '../audits/audits.module';
import { ChecklistsModule } from '../checklists/checklists.module';
import { AuditorsModule } from '../auditors/auditors.module';

@Module({
  imports: [AuditProgramModule, AuditsModule, ChecklistsModule, AuditorsModule],
  exports: [AuditProgramModule, AuditsModule, ChecklistsModule, AuditorsModule],
})
export class AuditDomainModule {}
