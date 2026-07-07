import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Audit } from '../audits/entities/audit.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { CapaAction } from '../capa/entities/capa-action.entity';

@Injectable()
export class DashboardCalendarService {
  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(CapaRecord)
    private capaRepository: Repository<CapaRecord>,
    @InjectRepository(CapaAction)
    private capaActionRepository: Repository<CapaAction>,
  ) {}

  async getCalendar(from?: string, to?: string): Promise<any> {
    const start = from ? new Date(from) : new Date();
    const end = to ? new Date(to) : new Date(new Date().getFullYear(), 11, 31);
    const now = new Date();

    const [scheduled, overdue] = await Promise.all([
      this.auditRepository.find({
        where: [
          { startDate: Between(start, end), status: 'draft' },
          { startDate: Between(start, end), status: 'planned' },
          { startDate: Between(start, end), status: 'scheduled' },
          { startDate: Between(start, end), status: 'in_progress' },
        ],
        relations: { department: true, leadAuditor: true, site: true },
        order: { startDate: 'ASC' as const },
      }),
      this.auditRepository.find({
        where: [
          { status: 'overdue' },
          { status: 'in_progress', endDate: Between(new Date('1900-01-01'), now) },
        ],
        relations: { department: true, leadAuditor: true, site: true },
        order: { endDate: 'ASC' as const },
      }),
    ]);

    const seen = new Set<string>();
    const all = [...overdue, ...scheduled];
    const unique = all.filter(a => {
      if (seen.has(a.id)) return false;
      seen.add(a.id);
      return true;
    });

    return unique.map(a => ({
      id: a.id,
      title: a.title,
      auditNumber: a.auditNumber,
      type: a.auditType,
      start: a.scheduledStart || a.startDate,
      end: a.scheduledEnd || a.endDate,
      status: a.status,
      department: a.department?.name || null,
      departmentId: a.departmentId,
      leadAuditor: a.leadAuditor
        ? `${a.leadAuditor.firstName} ${a.leadAuditor.lastName}`
        : null,
      leadAuditorId: a.leadAuditorId,
      site: a.site?.name || null,
      isOverdue: a.status === 'overdue' || (a.status === 'in_progress' && a.endDate && a.endDate < now),
    }));
  }

  async getOverdueItems(): Promise<any> {
    const now = new Date();
    const [overdueAudits, overdueCapas, overdueCapaActions] = await Promise.all([
      this.auditRepository.find({
        where: [
          { status: 'in_progress', endDate: Between(new Date('1900-01-01'), now) },
          { status: 'overdue' },
        ],
        relations: { department: true },
        order: { endDate: 'ASC' as const },
      }),
      this.capaRepository.find({
        where: { status: 'in_progress', dueDate: Between(new Date('1900-01-01'), now) },
        relations: { ncr: true },
        order: { dueDate: 'ASC' as const },
      }),
      this.capaActionRepository.find({
        where: { status: 'pending', dueDate: Between(new Date('1900-01-01'), now) },
        order: { dueDate: 'ASC' as const },
      }),
    ]);
    return {
      audits: overdueAudits.map(a => ({
        id: a.id, title: a.title, auditNumber: a.auditNumber,
        dueDate: a.endDate, department: a.department?.name,
      })),
      capas: overdueCapas.map(c => ({
        id: c.id, title: c.title, capaNumber: c.capaNumber, dueDate: c.dueDate,
      })),
      capaActions: overdueCapaActions.map(a => ({
        id: a.id, description: a.description, dueDate: a.dueDate,
      })),
    };
  }
}
