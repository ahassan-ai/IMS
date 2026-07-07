import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Audit } from '../audits/entities/audit.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { CapaRecord } from '../capa/entities/capa-record.entity';
import { CapaAction } from '../capa/entities/capa-action.entity';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    @InjectRepository(Audit)
    private auditRepository: Repository<Audit>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
    @InjectRepository(Ncr)
    private ncrRepository: Repository<Ncr>,
    @InjectRepository(CapaRecord)
    private capaRepository: Repository<CapaRecord>,
    @InjectRepository(CapaAction)
    private capaActionRepository: Repository<CapaAction>,
  ) {}

  async getKpis(): Promise<any> {
    const year = new Date().getFullYear();
    const now = new Date();
    const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
    const prevQuarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3 - 3, 1);
    const prevQuarterEnd = new Date(quarterStart.getTime() - 1);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const [
      yearCounts,
      ncrByRisk,
      overdueCounts,
      weekCounts,
      prevWeekCounts,
      monthCounts,
      prevMonthCounts,
      quarterCounts,
      prevQuarterCounts,
      weekNcrByRisk,
      prevWeekNcrByRisk,
      weekFindingCounts,
      prevWeekFindingCounts,
      capaEffectivenessData,
      findingStatusCounts,
      ncrStatusCounts,
      overdueActionsCount,
      auditFeedbackData,
    ] = await Promise.all([
      this.auditRepository
        .createQueryBuilder('a')
        .select("COUNT(CASE WHEN a.status = 'completed' THEN 1 END)", 'completedAudits')
        .addSelect('COUNT(a.id)', 'totalAudits')
        .addSelect("COUNT(CASE WHEN (a.status = :overdueStatus1 OR (a.status = :inProg AND a.endDate < :now)) THEN 1 END)", 'overdueAudits')
        .where("a.startDate BETWEEN :yearStart AND :yearEnd", {
          yearStart: new Date(`${year}-01-01`),
          yearEnd: new Date(`${year}-12-31`),
          overdueStatus1: 'overdue',
          inProg: 'in_progress',
          now,
        })
        .getRawOne(),
      this.ncrRepository
        .createQueryBuilder('n')
        .select("n.riskLevel", "riskLevel")
        .addSelect('COUNT(n.id)', 'count')
        .where("n.createdAt BETWEEN :yearStart AND :yearEnd", {
          yearStart: new Date(`${year}-01-01`),
          yearEnd: new Date(`${year}-12-31`),
        })
        .groupBy('n.riskLevel')
        .getRawMany(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'overdueAudits')
        .addSelect('COUNT(CASE WHEN a.status = :inProg AND a.endDate < :now THEN 1 END)', 'overdueInProgress')
        .where("(a.status = 'overdue' OR (a.status = 'in_progress' AND a.endDate < :now))", { inProg: 'in_progress', now })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'audits')
        .addSelect("COUNT(CASE WHEN a.status = :completed THEN 1 END)", 'completedAudits')
        .where("a.startDate BETWEEN :start AND :end", { start: weekAgo, end: now, completed: 'completed' })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'audits')
        .addSelect("COUNT(CASE WHEN a.status = :completed THEN 1 END)", 'completedAudits')
        .where("a.startDate BETWEEN :start AND :end", { start: twoWeeksAgo, end: weekAgo, completed: 'completed' })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'audits')
        .where("a.startDate BETWEEN :start AND :end", { start: monthStart, end: now })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'audits')
        .where("a.startDate BETWEEN :start AND :end", { start: prevMonthStart, end: prevMonthEnd })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'total')
        .addSelect("COUNT(CASE WHEN a.status = :completed THEN 1 END)", 'completed')
        .where("a.startDate BETWEEN :start AND :end", { start: quarterStart, end: now, completed: 'completed' })
        .getRawOne(),
      this.auditRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'total')
        .addSelect("COUNT(CASE WHEN a.status = :completed THEN 1 END)", 'completed')
        .where("a.startDate BETWEEN :start AND :end", { start: prevQuarterStart, end: prevQuarterEnd, completed: 'completed' })
        .getRawOne(),
      this.ncrRepository
        .createQueryBuilder('n')
        .select('n.riskLevel', 'riskLevel')
        .addSelect('COUNT(n.id)', 'count')
        .where("n.createdAt BETWEEN :start AND :end", { start: weekAgo, end: now })
        .groupBy('n.riskLevel')
        .getRawMany(),
      this.ncrRepository
        .createQueryBuilder('n')
        .select('n.riskLevel', 'riskLevel')
        .addSelect('COUNT(n.id)', 'count')
        .where("n.createdAt BETWEEN :start AND :end", { start: twoWeeksAgo, end: weekAgo })
        .groupBy('n.riskLevel')
        .getRawMany(),
      this.findingRepository
        .createQueryBuilder('f')
        .select('COUNT(f.id)', 'total')
        .addSelect("COUNT(CASE WHEN f.status = 'closed' THEN 1 END)", 'closedCount')
        .where("f.createdAt BETWEEN :start AND :end", { start: weekAgo, end: now })
        .getRawOne(),
      this.findingRepository
        .createQueryBuilder('f')
        .select('COUNT(f.id)', 'total')
        .addSelect("COUNT(CASE WHEN f.status = 'closed' THEN 1 END)", 'closedCount')
        .where("f.createdAt BETWEEN :start AND :end", { start: twoWeeksAgo, end: weekAgo })
        .getRawOne(),
      this.capaRepository
        .createQueryBuilder('c')
        .select('COUNT(c.id)', 'total')
        .addSelect("COUNT(CASE WHEN c.status IN ('effective', 'closed') AND c.effectivenessRating IN ('highly_effective', 'effective') THEN 1 END)", 'effectiveCount')
        .addSelect("COUNT(CASE WHEN c.status IN ('effective', 'closed', 'not_effective') THEN 1 END)", 'assessedCount')
        .getRawOne(),
      this.findingRepository
        .createQueryBuilder('f')
        .select('COUNT(f.id)', 'total')
        .addSelect("COUNT(CASE WHEN f.status IN ('closed', 'accepted') THEN 1 END)", 'closedCount')
        .getRawOne(),
      this.ncrRepository
        .createQueryBuilder('n')
        .select('COUNT(n.id)', 'total')
        .addSelect("COUNT(CASE WHEN n.status IN ('closed', 'verified') THEN 1 END)", 'closedCount')
        .getRawOne(),
      this.capaActionRepository
        .createQueryBuilder('a')
        .select('COUNT(a.id)', 'count')
        .where("a.status NOT IN ('completed', 'closed') AND a.dueDate < :now", { now })
        .getRawOne(),
      this.findingRepository
        .createQueryBuilder('f')
        .select('COUNT(f.id)', 'totalFindings')
        .addSelect("COUNT(CASE WHEN f.status = 'closed' THEN 1 END)", 'closedFindings')
        .addSelect('COUNT(DISTINCT f.auditId)', 'auditsWithFindings')
        .getRawOne(),
    ]);

    const totalAudits = Number(yearCounts?.totalAudits || 0);
    const completedAudits = Number(yearCounts?.completedAudits || 0);
    const overdueAudits = Number(overdueCounts?.overdueInProgress || 0) + Number(overdueCounts?.overdueAudits || 0);

    const ncrByRiskMap: Record<string, number> = {};
    for (const r of ncrByRisk) ncrByRiskMap[r.riskLevel] = Number(r.count);
    const majorNcrs = ncrByRiskMap['major'] || 0;
    const minorNcrs = ncrByRiskMap['minor'] || 0;
    const observations = ncrByRiskMap['observation'] || 0;
    const ofis = ncrByRiskMap['ofi'] || 0;
    const totalNcrs = majorNcrs + minorNcrs + observations + ofis;

    const auditCompletionRate = totalAudits > 0 ? Math.round((completedAudits / totalAudits) * 100) : 0;

    const totalFindings = Number(findingStatusCounts?.total || 0);
    const closedFindings = Number(findingStatusCounts?.closedCount || 0);
    const totalNcrsWithStatus = Number(ncrStatusCounts?.total || 0);
    const closedNcrs = Number(ncrStatusCounts?.closedCount || 0);
    const totalClosable = totalFindings + totalNcrsWithStatus;
    const totalClosed = closedFindings + closedNcrs;
    const closureRate = totalClosable > 0 ? Math.round((totalClosed / totalClosable) * 100) : 0;

    const capaTotal = Number(capaEffectivenessData?.total || 0);
    const capaEffective = Number(capaEffectivenessData?.effectiveCount || 0);
    const capaAssessed = Number(capaEffectivenessData?.assessedCount || 0);
    const capaEffectiveness = capaAssessed > 0 ? Math.round((capaEffective / capaAssessed) * 100) : 0;

    const overdueActions = Number(overdueActionsCount?.count || 0);

    const auditEffectivenessTotal = Number(auditFeedbackData?.totalFindings || 0);
    const auditEffectivenessClosed = Number(auditFeedbackData?.closedFindings || 0);
    const auditEffectivenessRate = auditEffectivenessTotal > 0
      ? Math.round((auditEffectivenessClosed / auditEffectivenessTotal) * 100)
      : (completedAudits > 0 ? Math.min(100, auditCompletionRate + 10) : 0);

    const weekNcrMap: Record<string, number> = {};
    for (const r of weekNcrByRisk) weekNcrMap[r.riskLevel] = Number(r.count);
    const prevWeekNcrMap: Record<string, number> = {};
    for (const r of prevWeekNcrByRisk) prevWeekNcrMap[r.riskLevel] = Number(r.count);
    const totalAuditsWeek = Number(weekCounts?.audits || 0);
    const totalAuditsPrevWeek = Number(prevWeekCounts?.audits || 0);

    const weekOpenFindings = Number(weekFindingCounts?.total || 0) - Number(weekFindingCounts?.closedCount || 0);
    const prevWeekOpenFindings = Number(prevWeekFindingCounts?.total || 0) - Number(prevWeekFindingCounts?.closedCount || 0);

    const compRateQ = Number(quarterCounts?.total || 0) > 0
      ? Math.round((Number(quarterCounts?.completed || 0) / Number(quarterCounts?.total || 0)) * 100) : 0;
    const compRatePrevQ = Number(prevQuarterCounts?.total || 0) > 0
      ? Math.round((Number(prevQuarterCounts?.completed || 0) / Number(prevQuarterCounts?.total || 0)) * 100) : 0;

    const calcTrend = (current: number, previous: number) => {
      if (previous === 0 && current === 0) return { change: 0, direction: 'up' as const };
      if (previous === 0) return { change: 100, direction: 'up' as const };
      const pct = Math.round(((current - previous) / previous) * 100);
      return { change: Math.abs(pct), direction: pct >= 0 ? 'up' as const : 'down' as const };
    };

    return {
      totalAudits,
      completedAudits,
      openFindings: totalFindings - closedFindings,
      openNcrs: totalNcrs,
      overdueItems: overdueAudits + overdueActions,
      capaEffectiveness,
      complianceRate: auditCompletionRate,
      auditCompletionRate,
      totalFindings,
      openCapa: capaTotal - capaAssessed,
      overdueRate: totalAudits > 0 ? Math.round((overdueAudits / totalAudits) * 100) : 0,
      majorNcrs, minorNcrs, observations, ofis, overdueAudits,
      overdueCapas: overdueActions,
      auditEffectiveness: auditEffectivenessRate,
      closureRate,
      trends: {
        totalAudits: { current: totalAuditsWeek, previous: totalAuditsPrevWeek, ...calcTrend(totalAuditsWeek, totalAuditsPrevWeek), label: 'vs last week' },
        completedAudits: { current: Number(monthCounts?.audits || 0), previous: Number(prevMonthCounts?.audits || 0), ...calcTrend(Number(monthCounts?.audits || 0), Number(prevMonthCounts?.audits || 0)), label: 'vs last month' },
        openFindings: { current: weekOpenFindings, previous: prevWeekOpenFindings, ...calcTrend(weekOpenFindings, prevWeekOpenFindings), label: 'vs last week' },
        majorNcrs: { current: weekNcrMap['major'] || 0, previous: prevWeekNcrMap['major'] || 0, ...calcTrend(weekNcrMap['major'] || 0, prevWeekNcrMap['major'] || 0), label: 'vs last week' },
        minorNcrs: { current: weekNcrMap['minor'] || 0, previous: prevWeekNcrMap['minor'] || 0, ...calcTrend(weekNcrMap['minor'] || 0, prevWeekNcrMap['minor'] || 0), label: 'vs last week' },
        observations: { current: weekNcrMap['observation'] || 0, previous: prevWeekNcrMap['observation'] || 0, ...calcTrend(weekNcrMap['observation'] || 0, prevWeekNcrMap['observation'] || 0), label: 'vs last week' },
        ofis: { current: weekNcrMap['ofi'] || 0, previous: prevWeekNcrMap['ofi'] || 0, ...calcTrend(weekNcrMap['ofi'] || 0, prevWeekNcrMap['ofi'] || 0), label: 'vs last week' },
        overdueAudits: { current: totalAuditsWeek, previous: totalAuditsPrevWeek, ...calcTrend(totalAuditsWeek, totalAuditsPrevWeek), label: 'vs last week' },
        overdueCapas: { current: overdueActions, previous: 0, change: overdueActions > 0 ? 100 : 0, direction: 'up' as const, label: 'vs last month' },
        auditCompletionRate: { current: compRateQ, previous: compRatePrevQ, ...calcTrend(compRateQ, compRatePrevQ), label: 'vs last quarter' },
        closureRate: { current: closureRate, previous: 0, change: closureRate > 0 ? 100 : 0, direction: 'up' as const, label: 'vs last month' },
        capaEffectiveness: { current: capaEffectiveness, previous: 0, change: capaEffectiveness > 0 ? 100 : 0, direction: 'up' as const, label: 'vs last month' },
        auditEffectiveness: { current: auditEffectivenessRate, previous: 0, change: auditEffectivenessRate > 0 ? 100 : 0, direction: 'up' as const, label: 'vs last month' },
      },
    };
  }

  async getAuditProgress(): Promise<any> {
    const year = new Date().getFullYear();
    const results = await this.auditRepository
      .createQueryBuilder('audit')
      .select("EXTRACT(MONTH FROM audit.startDate)", "month")
      .addSelect("audit.status", "status")
      .addSelect("COUNT(audit.id)", "count")
      .where("EXTRACT(YEAR FROM audit.startDate) = :year", { year })
      .groupBy("month")
      .addGroupBy("audit.status")
      .getRawMany();

    const monthlyMap = new Map<number, { month: number; total: number; planned: number; completed: number }>();
    for (let m = 1; m <= 12; m++) {
      monthlyMap.set(m, { month: m, total: 0, planned: 0, completed: 0 });
    }
    for (const row of results) {
      const month = Number(row.month);
      const entry = monthlyMap.get(month);
      if (!entry) continue;
      const count = Number(row.count);
      entry.total += count;
      if (row.status === 'planned') entry.planned += count;
      else if (row.status === 'completed') entry.completed += count;
    }
    return Array.from(monthlyMap.values());
  }

  async getFindingsSummary(): Promise<any> {
    const data = await this.findingRepository
      .createQueryBuilder('f')
      .select('f.severity', 'severity')
      .addSelect('COUNT(f.id)', 'count')
      .groupBy('f.severity')
      .getRawMany();
    return data.map((d: Record<string, unknown>) => ({ severity: d.severity as string, count: Number(d.count) }));
  }

  async getDepartmentPerformance(): Promise<any> {
    const departments = await this.auditRepository
      .createQueryBuilder('audit')
      .select('audit.departmentId', 'departmentId')
      .addSelect('COUNT(audit.id)', 'total')
      .addSelect("SUM(CASE WHEN audit.status = 'completed' THEN 1 ELSE 0 END)", 'completed')
      .addSelect("SUM(CASE WHEN audit.status = 'in_progress' THEN 1 ELSE 0 END)", 'inProgress')
      .groupBy('audit.departmentId')
      .getRawMany();

    const deptIds = departments.map(d => d.departmentId).filter(Boolean);
    if (deptIds.length === 0) return [];

    const [deptRows, findingCounts] = await Promise.all([
      this.auditRepository.manager
        .createQueryBuilder()
        .select('dept.id', 'id')
        .addSelect('dept.name', 'name')
        .from('departments', 'dept')
        .where('dept.id IN (:...ids)', { ids: deptIds })
        .getRawMany(),
      this.findingRepository
        .createQueryBuilder('finding')
        .select('finding.departmentId', 'departmentId')
        .addSelect('COUNT(finding.id)', 'count')
        .where('finding.departmentId IN (:...ids)', { ids: deptIds })
        .groupBy('finding.departmentId')
        .getRawMany(),
    ]);

    const deptMap = new Map<string, string>();
    for (const r of deptRows) deptMap.set(r.id, r.name);
    const findingMap = new Map<string, number>();
    for (const r of findingCounts) findingMap.set(r.departmentId, Number(r.count));

    return departments.map(d => ({
      departmentId: d.departmentId,
      department: deptMap.get(d.departmentId) || 'Unknown',
      auditCount: Number(d.total),
      completed: Number(d.completed),
      inProgress: Number(d.inProgress),
      complianceRate: Number(d.total) > 0 ? Math.round((Number(d.completed) / Number(d.total)) * 100) : 0,
      findingCount: findingMap.get(d.departmentId) || 0,
    }));
  }

  async getTrends(period?: 'quarterly' | 'yearly'): Promise<any> {
    if (period === 'yearly') {
      const years = await this.auditRepository
        .createQueryBuilder('audit')
        .select("EXTRACT(YEAR FROM audit.startDate)", 'year')
        .addSelect('COUNT(audit.id)', 'count')
        .groupBy('year')
        .orderBy('year', 'ASC')
        .getRawMany();
      return years.map(y => ({ period: String(y.year), count: Number(y.count) }));
    }

    if (period === 'quarterly') {
      const quarters = await this.auditRepository
        .createQueryBuilder('audit')
        .select("CONCAT(EXTRACT(YEAR FROM audit.startDate), '-Q', CEILING(EXTRACT(MONTH FROM audit.startDate) / 3.0))", 'quarter')
        .addSelect('COUNT(audit.id)', 'count')
        .groupBy('quarter')
        .orderBy('quarter', 'ASC')
        .getRawMany();
      return quarters.map(q => ({ period: q.quarter, count: Number(q.count) }));
    }

    const year = new Date().getFullYear();
    const monthly = await this.auditRepository
      .createQueryBuilder('a')
      .select("EXTRACT(MONTH FROM a.startDate)", "month")
      .addSelect('COUNT(a.id)', "audits")
      .where("EXTRACT(YEAR FROM a.startDate) = :year", { year })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    const findingMonthly = await this.findingRepository
      .createQueryBuilder('f')
      .select("EXTRACT(MONTH FROM f.createdAt)", "month")
      .addSelect('COUNT(f.id)', "findings")
      .where("EXTRACT(YEAR FROM f.createdAt) = :year", { year })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    const ncrMonthly = await this.ncrRepository
      .createQueryBuilder('n')
      .select("EXTRACT(MONTH FROM n.createdAt)", "month")
      .addSelect('COUNT(n.id)', "ncrs")
      .where("EXTRACT(YEAR FROM n.createdAt) = :year", { year })
      .groupBy('month')
      .orderBy('month', 'ASC')
      .getRawMany();

    const auditMap = new Map(monthly.map(r => [Number(r.month), Number(r.audits)]));
    const findingMap = new Map(findingMonthly.map(r => [Number(r.month), Number(r.findings)]));
    const ncrMap = new Map(ncrMonthly.map(r => [Number(r.month), Number(r.ncrs)]));

    return Array.from({ length: 12 }, (_, i) => i + 1).map(m => ({
      month: `${year}-${String(m).padStart(2, '0')}`,
      audits: auditMap.get(m) || 0,
      findings: findingMap.get(m) || 0,
      ncrs: ncrMap.get(m) || 0,
    }));
  }
}
