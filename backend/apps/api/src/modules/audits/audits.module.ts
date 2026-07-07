import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditsController } from './audits.controller';
import { AuditsService } from './audits.service';
import { AuditParticipantsService } from './audit-participants.service';
import { AuditReportService } from './audit-report.service';
import { AuditSubEntityService } from './audit-sub-entity.service';
import { AuditProgram } from '../audit-program/entities/audit-program.entity';
import { ChecklistTemplate } from '../checklists/entities/checklist-template.entity';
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
import { AuditTrailModule } from '../audit-trail/audit-trail.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Audit, AuditAgenda, AuditRisk, AuditFollowUp, AuditActivityLog, AuditAttachment, AuditCalendarEvent, AuditConflict, AuditProgram, ChecklistTemplate, User, IsoClause, Finding, Ncr]),
    AuditTrailModule,
    NotificationsModule,
  ],
  controllers: [AuditsController],
  providers: [AuditsService, AuditParticipantsService, AuditReportService, AuditSubEntityService],
  exports: [AuditsService],
})
export class AuditsModule {}
