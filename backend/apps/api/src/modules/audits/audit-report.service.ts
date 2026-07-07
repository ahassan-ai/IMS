import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Audit } from './entities/audit.entity';
import { AuditAgenda } from './entities/audit-agenda.entity';
import { AuditRisk } from './entities/audit-risk.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';

@Injectable()
export class AuditReportService {
  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    @InjectRepository(AuditAgenda)
    private agendaRepository: Repository<AuditAgenda>,
    @InjectRepository(AuditRisk)
    private riskRepository: Repository<AuditRisk>,
  ) {}

  async getReport(id: string): Promise<any> {
    const audit = await this.auditRepository.findOne({
      where: { id },
      relations: { department: true, leadAuditor: true, program: true },
    });
    if (!audit) throw new NotFoundException('Audit not found');

    const [findingsSummary, ncrSummary, agendas, risks] = await Promise.all([
      this.findingRepository
        .createQueryBuilder('f')
        .select('f.severity', 'severity')
        .addSelect('COUNT(f.id)', 'count')
        .addSelect("SUM(CASE WHEN f.status = 'open' THEN 1 ELSE 0 END)", 'open')
        .addSelect("SUM(CASE WHEN f.status = 'closed' THEN 1 ELSE 0 END)", 'closed')
        .where('f.auditId = :auditId', { auditId: audit.id })
        .groupBy('f.severity')
        .getRawMany(),
      this.ncrRepository
        .createQueryBuilder('n')
        .select('n.riskLevel', 'riskLevel')
        .addSelect('COUNT(n.id)', 'count')
        .addSelect("SUM(CASE WHEN n.status = 'open' THEN 1 ELSE 0 END)", 'open')
        .addSelect("SUM(CASE WHEN n.status = 'closed' THEN 1 ELSE 0 END)", 'closed')
        .where('n.auditId = :auditId', { auditId: audit.id })
        .groupBy('n.riskLevel')
        .getRawMany(),
      this.agendaRepository.find({
        where: { auditId: audit.id },
        order: { sortOrder: 'ASC' },
      }),
      this.riskRepository.find({ where: { auditId: audit.id } }),
    ]);

    const bySeverity: Record<string, number> = {};
    let totalFindings = 0, openFindings = 0, closedFindings = 0;
    for (const f of findingsSummary) {
      bySeverity[f.severity] = parseInt(f.count, 10);
      totalFindings += parseInt(f.count, 10);
      openFindings += parseInt(f.open, 10);
      closedFindings += parseInt(f.closed, 10);
    }

    const byRiskLevel: Record<string, number> = {};
    let totalNcrs = 0, openNcrs = 0, closedNcrs = 0;
    for (const n of ncrSummary) {
      byRiskLevel[n.riskLevel] = parseInt(n.count, 10);
      totalNcrs += parseInt(n.count, 10);
      openNcrs += parseInt(n.open, 10);
      closedNcrs += parseInt(n.closed, 10);
    }

    return {
      audit: {
        id: audit.id,
        auditNumber: audit.auditNumber,
        title: audit.title,
        auditType: audit.auditType,
        status: audit.status,
        scope: audit.scope,
        startDate: audit.startDate,
        endDate: audit.endDate,
        department: audit.department?.name,
        program: audit.program ? { id: audit.program.id, name: audit.program.name } : null,
        leadAuditor: audit.leadAuditor ? `${audit.leadAuditor.firstName} ${audit.leadAuditor.lastName}` : null,
      },
      findings: { total: totalFindings, bySeverity, open: openFindings, closed: closedFindings },
      ncrs: { total: totalNcrs, byRiskLevel, open: openNcrs, closed: closedNcrs },
      agendaItems: agendas,
      risks,
    };
  }
}
