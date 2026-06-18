import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ReportQueryDto, ExportQueryDto } from './dto/reporting.dto';

@Injectable()
export class ReportingService {
  constructor(
    @InjectDataSource() private dataSource: DataSource,
  ) {}

  async generateAuditReport(query: ReportQueryDto): Promise<any> {
    const params: any[] = [];
    const conditions = this.buildConditions(query, params, 'a');
    const audits = await this.query(
      `SELECT a.id, a."auditNumber", a.title, a."auditType", a.status,
              a."startDate", a."endDate", d.name as department_name,
              u."firstName" || ' ' || u."lastName" as lead_auditor,
              (SELECT COUNT(*) FROM findings f WHERE f."auditId" = a.id) as finding_count,
              (SELECT COUNT(*) FROM ncrs n WHERE n."auditId" = a.id) as ncr_count
       FROM audits a
       LEFT JOIN departments d ON d.id = a."departmentId"
       LEFT JOIN users u ON u.id = a."leadAuditorId"
       WHERE 1=1 ${conditions}
       ORDER BY a."startDate" DESC`,
      params,
    );
    return {
      reportType: 'audit',
      generatedAt: new Date(),
      totalAudits: audits.length,
      audits,
      summary: {
        completed: audits.filter((a: any) => a.status === 'completed').length,
        inProgress: audits.filter((a: any) => a.status === 'in_progress').length,
        planned: audits.filter((a: any) => a.status === 'planned').length,
      },
    };
  }

  async generateNcrReport(query: ReportQueryDto): Promise<any> {
    const params: any[] = [];
    const conditions = this.buildConditions(query, params, 'n');
    const ncrs = await this.query(
      `SELECT n.id, n."ncrNumber", n.description, n."riskLevel", n.status,
              n."dueDate", n."openedDate", n."closedDate",
              a.title as audit_title,
              u."firstName" || ' ' || u."lastName" as responsible_owner,
              d.name as department_name
       FROM ncrs n
       JOIN audits a ON a.id = n."auditId"
       JOIN users u ON u.id = n."responsibleOwnerId"
       LEFT JOIN findings f ON f.id = n."findingId"
       LEFT JOIN departments d ON d.id = f."departmentId"
       WHERE 1=1 ${conditions}
       ORDER BY n."createdAt" DESC`,
      params,
    );
    const byRisk: Record<string, number> = {};
    const byStatus: Record<string, number> = {};
    ncrs.forEach((n: any) => {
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

  async generateCapaReport(query: ReportQueryDto): Promise<any> {
    const params: any[] = [];
    const conditions = this.buildConditions(query, params, 'c');
    const capas = await this.query(
      `SELECT c.id, c."capaNumber", c.title, c.type, c.status, c."dueDate", c."closedAt",
              c."effectivenessRating", n."ncrNumber",
              u."firstName" || ' ' || u."lastName" as responsible_person
       FROM capa_records c
       JOIN ncrs n ON n.id = c."ncrId"
       JOIN users u ON u.id = c."responsiblePersonId"
       WHERE 1=1 ${conditions}
       ORDER BY c."createdAt" DESC`,
      params,
    );
    const byStatus: Record<string, number> = {};
    capas.forEach((c: any) => {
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

  async generateClauseComplianceReport(query: ReportQueryDto): Promise<any> {
    const params: any[] = [];
    const subConditions = this.buildConditions(query, params);
    const clauses = await this.query(
      `SELECT ic.id, ic."clauseNumber", ic.title,
              is2.name as standard_name,
              (SELECT COUNT(*) FROM findings f WHERE f."clauseId" = ic.id ${subConditions.replace(/"createdAt"/g, 'f."createdAt"').replace(/"departmentId"/g, 'f."departmentId"')}) as finding_count,
              (SELECT COUNT(*) FROM ncrs n WHERE n."clauseId" = ic.id ${subConditions.replace(/"createdAt"/g, 'n."createdAt"').replace(/"departmentId"/g, 'n."departmentId"')}) as ncr_count
       FROM iso_clauses ic
       JOIN iso_standards is2 ON is2.id = ic."standardId"
       ORDER BY ic."clauseNumber"`,
      params,
    );
    return {
      reportType: 'clause_compliance',
      generatedAt: new Date(),
      totalClauses: clauses.length,
      clauses,
    };
  }

  async generateDepartmentPerformanceReport(query: ReportQueryDto): Promise<any> {
    const params: any[] = [];
    const conditions = this.buildConditions(query, params);
    const departments = await this.query(
      `SELECT d.id, d.name, d.code,
              (SELECT COUNT(*) FROM audits a WHERE a."departmentId" = d.id ${conditions.replace(/"createdAt"/g, 'a."createdAt"').replace(/"departmentId"/g, 'a."departmentId"')}) as audit_count,
              (SELECT COUNT(*) FROM findings f WHERE f."departmentId" = d.id ${conditions.replace(/"createdAt"/g, 'f."createdAt"').replace(/"departmentId"/g, 'f."departmentId"')}) as finding_count,
              (SELECT COUNT(*) FROM ncrs n JOIN findings f ON f.id = n."findingId" WHERE f."departmentId" = d.id ${conditions.replace(/"createdAt"/g, 'n."createdAt"').replace(/"departmentId"/g, 'f."departmentId"')}) as ncr_count
       FROM departments d
       WHERE d."isActive" = true
       ORDER BY d.name`,
      params,
    );
    return {
      reportType: 'department_performance',
      generatedAt: new Date(),
      totalDepartments: departments.length,
      departments,
    };
  }

  async generateAuditorPerformanceReport(query: ReportQueryDto): Promise<any> {
    const params: any[] = [];
    const conditions = this.buildConditions(query, params);
    const auditors = await this.query(
      `SELECT u.id, u."firstName" || ' ' || u."lastName" as name,
              (SELECT COUNT(*) FROM audits a WHERE a."leadAuditorId" = u.id ${conditions.replace(/"createdAt"/g, 'a."createdAt"').replace(/"departmentId"/g, 'a."departmentId"')}) as audits_led,
              (SELECT COUNT(*) FROM audit_auditors aa JOIN audits a ON a.id = aa."auditsId" WHERE aa."usersId" = u.id ${conditions.replace(/"createdAt"/g, 'a."createdAt"').replace(/"departmentId"/g, 'a."departmentId"')}) as audits_participated,
              (SELECT COUNT(*) FROM findings f JOIN audits a ON a.id = f."auditId" WHERE a."leadAuditorId" = u.id ${conditions.replace(/"createdAt"/g, 'f."createdAt"').replace(/"departmentId"/g, 'f."departmentId"')}) as findings_raised
       FROM users u
       JOIN auditors a2 ON a2."userId" = u.id
       WHERE u."isActive" = true
       ORDER BY audits_led DESC`,
      params,
    );
    return {
      reportType: 'auditor_performance',
      generatedAt: new Date(),
      totalAuditors: auditors.length,
      auditors,
    };
  }

  async generateExecutiveSummary(query: ReportQueryDto): Promise<any> {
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

  async exportReport(query: ExportQueryDto): Promise<any> {
    const report = await this.generateExecutiveSummary(query);
    return {
      format: query.format || 'pdf',
      report,
      message: `Report ready for export in ${(query.format || 'pdf').toUpperCase()} format`,
    };
  }

  private buildConditions(query: ReportQueryDto, params: any[], tablePrefix?: string): string {
    const conditions: string[] = [];
    const prefix = tablePrefix ? `${tablePrefix}.` : '';
    if (query.startDate) {
      params.push(query.startDate);
      conditions.push(`AND ${prefix}"createdAt" >= $${params.length}`);
    }
    if (query.endDate) {
      params.push(query.endDate);
      conditions.push(`AND ${prefix}"createdAt" <= $${params.length}`);
    }
    if (query.departmentId) {
      params.push(query.departmentId);
      conditions.push(`AND ${prefix}"departmentId" = $${params.length}`);
    }
    return conditions.join(' ');
  }

  private async query(sql: string, params: any[]): Promise<any[]> {
    const queryRunner = this.dataSource.createQueryRunner();
    try {
      return await queryRunner.query(sql, params);
    } finally {
      await queryRunner.release();
    }
  }
}
