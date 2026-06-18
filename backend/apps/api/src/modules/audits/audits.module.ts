import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditsController } from './audits.controller';
import { AuditsService } from './audits.service';
import { Audit } from './entities/audit.entity';
import { AuditAgenda } from './entities/audit-agenda.entity';
import { AuditRisk } from './entities/audit-risk.entity';
import { AuditFollowUp } from './entities/audit-follow-up.entity';
import { AuditActivityLog } from './entities/audit-activity-log.entity';
import { AuditAttachment } from './entities/audit-attachment.entity';
import { AuditCalendarEvent } from './entities/audit-calendar-event.entity';
import { AuditConflict } from './entities/audit-conflict.entity';
import { User } from '../users/entities/user.entity';
import { IsoClause } from '../iso-standards/entities/iso-clause.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Audit, AuditAgenda, AuditRisk, AuditFollowUp, AuditActivityLog, AuditAttachment, AuditCalendarEvent, AuditConflict, User, IsoClause, Finding, Ncr]),
  ],
  controllers: [AuditsController],
  providers: [AuditsService],
})
export class AuditsModule {}
