import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Risk } from '../risks/entities/risk.entity';
import { Finding } from '../findings/entities/finding.entity';

@Injectable()
export class DashboardRiskService {
  constructor(
    @InjectRepository(Risk)
    private riskRepository: Repository<Risk>,
    @InjectRepository(Finding)
    private findingRepository: Repository<Finding>,
  ) {}

  async getRiskHeatmap(): Promise<any> {
    const risks = await this.riskRepository
      .createQueryBuilder('r')
      .select('r.riskCategory', 'category')
      .addSelect('r.riskLevel', 'level')
      .addSelect('COUNT(r.id)', 'count')
      .groupBy('r.riskCategory')
      .addGroupBy('r.riskLevel')
      .orderBy('r.riskCategory')
      .getRawMany();

    const categories = [...new Set(risks.map(r => r.category))];
    const levels = ['very_low', 'low', 'medium', 'high', 'very_high', 'critical'];

    const heatmap = categories.map(cat => {
      const row: Record<string, unknown> = { category: cat };
      for (const lvl of levels) {
        const found = risks.find(r => r.category === cat && r.level === lvl);
        row[lvl] = found ? Number(found.count) : 0;
      }
      return row;
    });

    const riskOverview = await this.riskRepository
      .createQueryBuilder('r')
      .select('COUNT(r.id)', 'total')
      .addSelect("COUNT(CASE WHEN r.riskLevel IN ('high', 'very_high', 'critical') THEN 1 END)", 'highCount')
      .addSelect("COUNT(CASE WHEN r.riskLevel IN ('medium') THEN 1 END)", 'mediumCount')
      .addSelect("COUNT(CASE WHEN r.riskLevel IN ('low', 'very_low') THEN 1 END)", 'lowCount')
      .addSelect("COUNT(CASE WHEN r.status = 'open' THEN 1 END)", 'openCount')
      .addSelect("COUNT(CASE WHEN r.status = 'mitigated' THEN 1 END)", 'mitigatedCount')
      .addSelect("COUNT(CASE WHEN r.status = 'closed' THEN 1 END)", 'closedCount')
      .getRawOne();

    return { heatmap, overview: riskOverview, categories, levels };
  }

  async getClauseHeatmap(): Promise<any> {
    const data = await this.findingRepository
      .createQueryBuilder('finding')
      .select('finding.departmentId', 'departmentId')
      .addSelect('finding.clauseId', 'clauseId')
      .addSelect('COUNT(finding.id)', 'findingCount')
      .groupBy('finding.departmentId')
      .addGroupBy('finding.clauseId')
      .getRawMany();

    const deptIds = [...new Set(data.map(d => d.departmentId).filter(Boolean))];
    const clauseIds = [...new Set(data.map(d => d.clauseId).filter(Boolean))];

    const [departments, clauses] = await Promise.all([
      deptIds.length > 0
        ? this.findingRepository.query(
            `SELECT id, name FROM departments WHERE id IN (${deptIds.map((_, i) => `$${i + 1}`).join(',')})`,
            deptIds,
          )
        : Promise.resolve([]),
      clauseIds.length > 0
        ? this.findingRepository.query(
            `SELECT id, "clauseNumber", title FROM iso_clauses WHERE id IN (${clauseIds.map((_, i) => `$${i + 1}`).join(',')})`,
            clauseIds,
          )
        : Promise.resolve([]),
    ]);

    const deptMap = new Map<string, string>(departments.map((d: Record<string, unknown>) => [d.id as string, d.name as string] as [string, string]));
    const clauseMap = new Map<string, string>(clauses.map((c: Record<string, unknown>) => [c.id as string, `${c.clauseNumber as string} - ${c.title as string}`] as [string, string]));

    const grouped = new Map<string, { clause: string; departments: Map<string, { department: string; compliance: number }> }>();
    for (const d of data) {
      const clauseName = clauseMap.get(d.clauseId) || 'Unknown';
      const deptName = deptMap.get(d.departmentId) || 'Unknown';
      if (!grouped.has(d.clauseId)) {
        grouped.set(d.clauseId, { clause: clauseName, departments: new Map() });
      }
      const group = grouped.get(d.clauseId)!;
      group.departments.set(d.departmentId, {
        department: deptName,
        compliance: Math.max(0, 100 - Number(d.findingCount) * 5),
      });
    }
    return Array.from(grouped.values()).map(g => ({
      clause: g.clause,
      departments: Array.from(g.departments.values()),
    }));
  }
}
