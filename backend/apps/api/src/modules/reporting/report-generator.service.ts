import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ReportQueryDto } from './dto/reporting.dto';

@Injectable()
export class ReportGeneratorService {
  private readonly logger = new Logger(ReportGeneratorService.name);

  constructor(
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async generateAuditReport(query: ReportQueryDto) {
    const qb = this.dataSource
      .createQueryBuilder()
      .select('a.id')
      .addSelect('a."auditNumber"')
      .addSelect('a.title')
      .addSelect('a."auditType"')
      .addSelect('a.status')
      .addSelect('a."startDate"')
      .addSelect('a."endDate"')
      .addSelect('d.name', 'department_name')
      .addSelect(`u."firstName" || ' ' || u."lastName"`, 'lead_auditor')
      .addSelect(`(SELECT COUNT(*) FROM findings f WHERE f."auditId" = a.id)`, 'finding_count')
      .addSelect(`(SELECT COUNT(*) FROM ncrs n WHERE n."auditId" = a.id)`, 'ncr_count')
      .from('audits', 'a')
      .leftJoin('departments', 'd', 'd.id = a."departmentId"')
      .leftJoin('users', 'u', 'u.id = a."leadAuditorId"');
    this.applyFilters(qb, query, 'a');
    qb.orderBy('a."startDate"', 'DESC');
    const audits = await qb.getRawMany();
    return {
      reportType: 'audit',
      generatedAt: new Date(),
      totalAudits: audits.length,
      audits,
      summary: {
        completed: audits.filter((a: { status: string }) => a.status === 'completed').length,
        inProgress: audits.filter((a: { status: string }) => a.status === 'in_progress').length,
        planned: audits.filter((a: { status: string }) => a.status === 'planned').length,
      },
    };
  }

  async generateNcrReport(query: ReportQueryDto) {
    const qb = this.dataSource
      .createQueryBuilder()
      .select('n.id')
      .addSelect('n."ncrNumber"')
      .addSelect('n.description')
      .addSelect('n."riskLevel"')
      .addSelect('n.status')
      .addSelect('n."dueDate"')
      .addSelect('n."openedDate"')
      .addSelect('n."closedDate"')
      .addSelect('a.title', 'audit_title')
      .addSelect(`u."firstName" || ' ' || u."lastName"`, 'responsible_owner')
      .addSelect('d.name', 'department_name')
      .from('ncrs', 'n')
      .innerJoin('audits', 'a', 'a.id = n."auditId"')
      .innerJoin('users', 'u', 'u.id = n."responsibleOwnerId"')
      .leftJoin('findings', 'f', 'f.id = n."findingId"')
      .leftJoin('departments', 'd', 'd.id = f."departmentId"');
    this.applyFilters(qb, query, 'n');
    qb.orderBy('n."createdAt"', 'DESC');
    const ncrs = await qb.getRawMany();
    const byRisk: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    ncrs.forEach((n: { riskLevel: string; status: string }) => {
      byRisk[n.riskLevel] = (byRisk[n.riskLevel] || 0) + 1;
      byStatus[n.status] = (byStatus[n.status] || 0) + 1;
    });
    return {
      reportType: 'ncr',
      generatedAt: new Date(),
      totalNcrs: ncrs.length,
      ncrs,
      summary: { byRisk, byStatus },
    };
  }

  async generateCapaReport(query: ReportQueryDto) {
    const qb = this.dataSource
      .createQueryBuilder()
      .select('c.id')
      .addSelect('c."capaNumber"')
      .addSelect('c.title')
      .addSelect('c.type')
      .addSelect('c.status')
      .addSelect('c."dueDate"')
      .addSelect('c."closedAt"')
      .addSelect('c."effectivenessRating"')
      .addSelect('n."ncrNumber"')
      .addSelect(`u."firstName" || ' ' || u."lastName"`, 'responsible_person')
      .from('capa_records', 'c')
      .innerJoin('ncrs', 'n', 'n.id = c."ncrId"')
      .innerJoin('users', 'u', 'u.id = c."responsiblePersonId"');
    this.applyFilters(qb, query, 'c');
    qb.orderBy('c."createdAt"', 'DESC');
    const capas = await qb.getRawMany();
    const byStatus: Record<string, number> = {};
    capas.forEach((c: { status: string }) => {
      byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    });
    return {
      reportType: 'capa',
      generatedAt: new Date(),
      totalCapas: capas.length,
      capas,
      summary: { byStatus },
    };
  }

  async generateClauseComplianceReport(query: ReportQueryDto) {
    const clauses = await this.dataSource
      .createQueryBuilder()
      .select('ic.id')
      .addSelect('ic."clauseNumber"')
      .addSelect('ic.title')
      .addSelect('is2.name', 'standard_name')
      .from('iso_clauses', 'ic')
      .innerJoin('iso_standards', 'is2', 'is2.id = ic."standardId"')
      .orderBy('ic."clauseNumber"')
      .getRawMany();
    const result = [];
    for (const clause of clauses) {
      const findingQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('findings', 'f')
        .where('f."clauseId" = :clauseId', { clauseId: clause.id });
      this.applyFilters(findingQb, query, 'f');
      const findingCount = await findingQb.getRawOne();
      const ncrQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('ncrs', 'n')
        .where('n."clauseId" = :clauseId', { clauseId: clause.id });
      this.applyFilters(ncrQb, query, 'n');
      const ncrCount = await ncrQb.getRawOne();
      result.push({
        ...clause,
        finding_count: parseInt(findingCount?.cnt || '0', 10),
        ncr_count: parseInt(ncrCount?.cnt || '0', 10),
      });
    }
    return {
      reportType: 'clause_compliance',
      generatedAt: new Date(),
      totalClauses: result.length,
      clauses: result,
    };
  }

  async generateDepartmentPerformanceReport(query: ReportQueryDto) {
    const departments = await this.dataSource
      .createQueryBuilder()
      .select('d.id')
      .addSelect('d.name')
      .addSelect('d.code')
      .from('departments', 'd')
      .where('d."isActive" = true')
      .orderBy('d.name')
      .getRawMany();
    const result = [];
    for (const dept of departments) {
      const auditQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('audits', 'a')
        .where('a."departmentId" = :deptId', { deptId: dept.id });
      this.applyFilters(auditQb, query, 'a');
      const auditCount = await auditQb.getRawOne();
      const findingQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('findings', 'f')
        .where('f."departmentId" = :deptId', { deptId: dept.id });
      this.applyFilters(findingQb, query, 'f');
      const findingCount = await findingQb.getRawOne();
      const ncrQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('ncrs', 'n')
        .innerJoin('findings', 'f', 'f.id = n."findingId"')
        .where('f."departmentId" = :deptId', { deptId: dept.id });
      this.applyFilters(ncrQb, query, 'n');
      const ncrCount = await ncrQb.getRawOne();
      result.push({
        ...dept,
        audit_count: parseInt(auditCount?.cnt || '0', 10),
        finding_count: parseInt(findingCount?.cnt || '0', 10),
        ncr_count: parseInt(ncrCount?.cnt || '0', 10),
      });
    }
    return {
      reportType: 'department_performance',
      generatedAt: new Date(),
      totalDepartments: result.length,
      departments: result,
    };
  }

  async generateAuditorPerformanceReport(query: ReportQueryDto) {
    const auditors = await this.dataSource
      .createQueryBuilder()
      .select('u.id')
      .addSelect(`u."firstName" || ' ' || u."lastName"`, 'name')
      .from('users', 'u')
      .innerJoin('auditors', 'a2', 'a2."userId" = u.id')
      .where('u."isActive" = true')
      .orderBy('audits_led', 'DESC')
      .getRawMany();
    const result = [];
    for (const auditor of auditors) {
      const auditsLedQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('audits', 'a')
        .where('a."leadAuditorId" = :uid', { uid: auditor.id });
      this.applyFilters(auditsLedQb, query, 'a');
      const auditsLed = await auditsLedQb.getRawOne();
      const auditsParticipatedQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('audit_auditors', 'aa')
        .innerJoin('audits', 'a', 'a.id = aa."auditsId"')
        .where('aa."usersId" = :uid', { uid: auditor.id });
      this.applyFilters(auditsParticipatedQb, query, 'a');
      const auditsParticipated = await auditsParticipatedQb.getRawOne();
      const findingsRaisedQb = this.dataSource
        .createQueryBuilder()
        .select('COUNT(*)', 'cnt')
        .from('findings', 'f')
        .innerJoin('audits', 'a', 'a.id = f."auditId"')
        .where('a."leadAuditorId" = :uid', { uid: auditor.id });
      this.applyFilters(findingsRaisedQb, query, 'f');
      const findingsRaised = await findingsRaisedQb.getRawOne();
      result.push({
        ...auditor,
        audits_led: parseInt(auditsLed?.cnt || '0', 10),
        audits_participated: parseInt(auditsParticipated?.cnt || '0', 10),
        findings_raised: parseInt(findingsRaised?.cnt || '0', 10),
      });
    }
    return {
      reportType: 'auditor_performance',
      generatedAt: new Date(),
      totalAuditors: result.length,
      auditors: result,
    };
  }

  async generateExecutiveSummary(query: ReportQueryDto) {
    const [auditReport, ncrReport, capaReport, deptReport] = await Promise.all([
      this.generateAuditReport(query),
      this.generateNcrReport(query),
      this.generateCapaReport(query),
      this.generateDepartmentPerformanceReport(query),
    ]);
    return {
      reportType: 'executive_summary',
      generatedAt: new Date(),
      period: { startDate: query.startDate, endDate: query.endDate },
      summary: {
        totalAudits: auditReport.totalAudits,
        totalNcrs: ncrReport.totalNcrs,
        totalCapas: capaReport.totalCapas,
        auditCompletionRate: auditReport.totalAudits > 0
          ? Math.round((auditReport.summary.completed / auditReport.totalAudits) * 100)
          : 0,
        openNcrs: ncrReport.summary.byStatus?.open || 0,
        openCapas: capaReport.summary.byStatus?.open || 0,
      },
      auditReport,
      ncrReport,
      capaReport,
      departmentReport: deptReport,
    };
  }

  private applyFilters(qb: any, query: ReportQueryDto, prefix: string): void {
    if (query.startDate) {
      qb.andWhere(`"${prefix}"."createdAt" >= :startDate`, { startDate: query.startDate });
    }
    if (query.endDate) {
      qb.andWhere(`"${prefix}"."createdAt" <= :endDate`, { endDate: query.endDate });
    }
    if (query.departmentId) {
      qb.andWhere(`"${prefix}"."departmentId" = :departmentId`, { departmentId: query.departmentId });
    }
  }

  buildConditions(_query: ReportQueryDto, _params: string[]): string {
    return '';
  }
}
