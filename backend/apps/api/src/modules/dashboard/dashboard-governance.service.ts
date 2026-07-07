import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Audit } from '../audits/entities/audit.entity';
import { Finding } from '../findings/entities/finding.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { Risk } from '../risks/entities/risk.entity';
import { DigitalSignature } from '../digital-signatures/entities/digital-signature.entity';
import { AuditTrail } from '../audit-trail/entities/audit-trail.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';

@Injectable()
export class DashboardGovernanceService {
  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(CapaRecord)
    private capaRepository: Repository<CapaRecord>,
    @InjectRepository(Risk)
    private riskRepository: Repository<Risk>,
    @InjectRepository(DigitalSignature)
    private digitalSignatureRepository: Repository<DigitalSignature>,
    @InjectRepository(AuditTrail)
    private auditTrailRepository: Repository<AuditTrail>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
  ) {}

  async getExecutiveSummary(): Promise<any> {
    const year = new Date().getFullYear();
    const now = new Date();

    const [auditStats, findingStats, capaStats, riskStats, topRisks, monthlyTrend] = await Promise.all([
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'total')
        .addSelect("COUNT(CASE WHEN a.status = 'completed' THEN 1 END)", 'completed')
        .addSelect("COUNT(CASE WHEN a.status = 'planned' THEN 1 END)", 'planned')
        .addSelect("COUNT(CASE WHEN a.status IN ('overdue', 'in_progress') AND a.endDate < :now THEN 1 END)", 'overdue')
        .where('EXTRACT(YEAR FROM a.createdAt) = :year', { year, now })
        .getRawOne(),
      this.findingRepository
        .createQueryBuilder('f')
        .select('COUNT(f.id)', 'total')
        .addSelect("COUNT(CASE WHEN f.status = 'closed' THEN 1 END)", 'closed')
        .addSelect("COUNT(CASE WHEN f.severity IN ('major', 'critical') THEN 1 END)", 'majorCritical')
        .where('EXTRACT(YEAR FROM f.createdAt) = :year', { year })
        .getRawOne(),
      this.capaRepository
        .createQueryBuilder('c')
        .select('COUNT(c.id)', 'total')
        .addSelect("COUNT(CASE WHEN c.status IN ('effective', 'closed') AND c.effectivenessRating IN ('highly_effective', 'effective') THEN 1 END)", 'effective')
        .addSelect("COUNT(CASE WHEN c.status IN ('in_progress', 'identified') AND c.dueDate < :now THEN 1 END)", 'overdue')
        .where('EXTRACT(YEAR FROM c.createdAt) = :year', { year, now })
        .getRawOne(),
      this.riskRepository
        .createQueryBuilder('r')
        .select('COUNT(r.id)', 'total')
        .addSelect("COUNT(CASE WHEN r.riskLevel IN ('high', 'very_high', 'critical') THEN 1 END)", 'highRisk')
        .addSelect("COUNT(CASE WHEN r.status = 'closed' THEN 1 END)", 'closed')
        .getRawOne(),
      this.riskRepository
        .createQueryBuilder('r')
        .select('r.title', 'title')
        .addSelect('r.riskLevel', 'level')
        .addSelect('r.riskCategory', 'category')
        .addSelect('r.status', 'status')
        .where("r.riskLevel IN ('high', 'very_high', 'critical')")
        .andWhere("r.status != 'closed'")
        .orderBy("CASE r.riskLevel WHEN 'critical' THEN 0 WHEN 'very_high' THEN 1 WHEN 'high' THEN 2 END")
        .take(10)
        .getRawMany(),
      this.auditRepository
        .createQueryBuilder('a')
        .select("EXTRACT(MONTH FROM a.createdAt)", 'month')
        .addSelect('COUNT(a.id)', 'count')
        .where('EXTRACT(YEAR FROM a.createdAt) = :year', { year })
        .groupBy('month')
        .orderBy('month')
        .getRawMany(),
    ]);

    const yearProgress = auditStats?.total
      ? Math.round((Number(auditStats.completed) / Number(auditStats.total)) * 100) : 0;

    return {
      auditStats,
      findingStats,
      capaStats,
      riskStats,
      topRisks,
      monthlyTrend,
      yearProgress,
      year,
    };
  }

  async getGovernanceKpis(): Promise<any> {
    const year = new Date().getFullYear();
    const now = new Date();

    const [auditStats, findingStats, capaStats, riskStats, esignatureCount, auditTrailCount, complianceObligations] = await Promise.all([
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'total')
        .addSelect("COUNT(CASE WHEN a.status = 'completed' THEN 1 END)", 'completed')
        .addSelect("COUNT(CASE WHEN a.status = 'planned' THEN 1 END)", 'planned')
        .addSelect("COUNT(CASE WHEN a.status IN ('overdue', 'in_progress') AND a.endDate < :now THEN 1 END)", 'overdue')
        .where('EXTRACT(YEAR FROM a.createdAt) = :year', { year, now })
        .getRawOne(),
      this.findingRepository
        .createQueryBuilder('f')
        .select('COUNT(f.id)', 'total')
        .addSelect("COUNT(CASE WHEN f.status = 'closed' THEN 1 END)", 'closed')
        .addSelect("COUNT(CASE WHEN f.severity IN ('major', 'critical') THEN 1 END)", 'criticalCount')
        .addSelect("COUNT(CASE WHEN f.severity = 'minor' THEN 1 END)", 'minorCount')
        .where('EXTRACT(YEAR FROM f.createdAt) = :year', { year })
        .getRawOne(),
      this.capaRepository
        .createQueryBuilder('c')
        .select('COUNT(c.id)', 'total')
        .addSelect("COUNT(CASE WHEN c.status IN ('effective', 'closed') THEN 1 END)", 'effective')
        .addSelect("COUNT(CASE WHEN c.status IN ('in_progress', 'identified') AND c.dueDate < :now THEN 1 END)", 'overdue')
        .where('EXTRACT(YEAR FROM c.createdAt) = :year', { year, now })
        .getRawOne(),
      this.riskRepository
        .createQueryBuilder('r')
        .select('COUNT(r.id)', 'total')
        .addSelect("COUNT(CASE WHEN r.riskLevel IN ('high', 'very_high', 'critical') THEN 1 END)", 'highRisk')
        .addSelect("COUNT(CASE WHEN r.status = 'closed' THEN 1 END)", 'closed')
        .getRawOne(),
      this.digitalSignatureRepository.count(),
      this.auditTrailRepository.count(),
      this.auditRepository.query(
        `SELECT COUNT(*) as total FROM compliance_obligations WHERE EXTRACT(YEAR FROM "createdAt") = $1`,
        [year],
      ),
    ]);

    const totalAudits = Number(auditStats?.total || 0);
    const completedAudits = Number(auditStats?.completed || 0);
    const auditCompletionRate = totalAudits > 0 ? Math.round((completedAudits / totalAudits) * 100) : 0;

    const totalFindings = Number(findingStats?.total || 0);
    const closedFindings = Number(findingStats?.closed || 0);
    const findingClosureRate = totalFindings > 0 ? Math.round((closedFindings / totalFindings) * 100) : 0;

    const totalCapa = Number(capaStats?.total || 0);
    const effectiveCapa = Number(capaStats?.effective || 0);
    const capaEffectivenessRate = totalCapa > 0 ? Math.round((effectiveCapa / totalCapa) * 100) : 0;

    const totalRisks = Number(riskStats?.total || 0);
    const closedRisks = Number(riskStats?.closed || 0);
    const riskClosureRate = totalRisks > 0 ? Math.round((closedRisks / totalRisks) * 100) : 0;

    const governanceScore = Math.round(
      (auditCompletionRate + findingClosureRate + capaEffectivenessRate + riskClosureRate) / 4,
    );

    return {
      governanceScore,
      dimensions: {
        audit: { label: 'Audit Compliance', score: auditCompletionRate, total: totalAudits, completed: completedAudits },
        findings: { label: 'Finding Closure', score: findingClosureRate, total: totalFindings, closed: closedFindings },
        capa: { label: 'CAPA Effectiveness', score: capaEffectivenessRate, total: totalCapa, effective: effectiveCapa },
        risk: { label: 'Risk Mitigation', score: riskClosureRate, total: totalRisks, closed: closedRisks },
      },
      digitalSignatures: { total: esignatureCount },
      auditTrailEntries: { total: auditTrailCount },
      complianceObligations: { total: Number(complianceObligations?.[0]?.total || 0) },
    };
  }

  async getImsPerformanceIndicators(): Promise<any> {
    const year = new Date().getFullYear();
    const now = new Date();

    const [findingsBySeverity, ncrsByDept, auditStatusDist, capaBySource, overdueMetrics, monthlyActivity] = await Promise.all([
      this.findingRepository
        .createQueryBuilder('f')
        .select('f.severity', 'severity')
        .addSelect('COUNT(f.id)', 'count')
        .where('EXTRACT(YEAR FROM f.createdAt) = :year', { year })
        .groupBy('f.severity')
        .getRawMany(),
      this.ncrRepository
        .createQueryBuilder('n')
        .leftJoin('n.audit', 'a')
        .select('a.departmentId', 'departmentId')
        .addSelect('COUNT(n.id)', 'count')
        .where('EXTRACT(YEAR FROM n.createdAt) = :year', { year })
        .groupBy('a.departmentId')
        .getRawMany(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('a.status', 'status')
        .addSelect('COUNT(a.id)', 'count')
        .where('EXTRACT(YEAR FROM a.createdAt) = :year', { year })
        .groupBy('a.status')
        .getRawMany(),
      this.capaRepository
        .createQueryBuilder('c')
        .select('c.type', 'sourceType')
        .addSelect('COUNT(c.id)', 'count')
        .where('EXTRACT(YEAR FROM c.createdAt) = :year', { year })
        .groupBy('c.type')
        .getRawMany(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'total')
        .addSelect("COUNT(CASE WHEN a.status IN ('overdue', 'in_progress') AND a.endDate < :now THEN 1 END)", 'overdue')
        .addSelect("COUNT(CASE WHEN a.endDate IS NOT NULL AND a.endDate <= :now + INTERVAL '30 days' AND a.status != 'completed' THEN 1 END)", 'upcomingDeadlines')
        .where("a.status != 'completed'", { now })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select("EXTRACT(MONTH FROM a.createdAt)", 'month')
        .addSelect('COUNT(a.id)', 'audits')
        .where('EXTRACT(YEAR FROM a.createdAt) = :year', { year })
        .groupBy('month')
        .orderBy('month')
        .getRawMany(),
    ]);

    return {
      findingsBySeverity,
      ncrsByDepartment: ncrsByDept,
      auditStatusDistribution: auditStatusDist,
      capaBySourceType: capaBySource,
      overdueAndDeadlines: {
        overdue: Number(overdueMetrics?.overdue || 0),
        upcomingDeadlines: Number(overdueMetrics?.upcomingDeadlines || 0),
      },
      monthlyActivity,
      year,
    };
  }
}
