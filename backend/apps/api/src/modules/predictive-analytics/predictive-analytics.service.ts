import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Ncr } from '../ncrs/entities/ncr.entity';
import { Finding } from '../findings/entities/finding.entity';
import { Risk } from '../risks/entities/risk.entity';
import { Department } from '../departments/entities/department.entity';
import {
  ForecastNcrTrendsDto, DetectNcrAnomaliesDto, DepartmentRiskPredictionDto,
  ForecastResultDto, AnomalyDetectionResultDto, DepartmentRiskDto,
  ForecastDataPointDto, AnomalyItemDto, TrendAnalysisResultDto,
} from './dto/predictive.dto';

@Injectable()
export class PredictiveAnalyticsService {
  private readonly logger = new Logger(PredictiveAnalyticsService.name);

  constructor(
    @InjectRepository(Ncr)
    private ncrRepo: Repository<Ncr>,
    @InjectRepository(Finding)
    private findingRepo: Repository<Finding>,
    @InjectRepository(Risk)
    private riskRepo: Repository<Risk>,
    @InjectRepository(Department)
    private deptRepo: Repository<Department>,
    private dataSource: DataSource,
  ) {}

  async getTrendAnalysis(dto: ForecastNcrTrendsDto): Promise<TrendAnalysisResultDto> {
    const monthsBack = 12;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);

    let query = this.ncrRepo.createQueryBuilder('ncr')
      .where('ncr.createdAt >= :startDate', { startDate });

    if (dto.departmentId) {
      query = query.andWhere('ncr.responsibleOwnerId = :dept', { dept: dto.departmentId });
    }

    const ncrs = await query.getMany();

    const byRiskLevel: Record<string, number> = {};
    const byProcessArea: Record<string, number> = {};
    let totalClosureDays = 0;
    let closedCount = 0;
    let openCount = 0;
    let closedNcrs = 0;

    for (const ncr of ncrs) {
      byRiskLevel[ncr.riskLevel] = (byRiskLevel[ncr.riskLevel] || 0) + 1;
      const area = ncr.rootCauseMethod || 'unknown';
      byProcessArea[area] = (byProcessArea[area] || 0) + 1;

      if (ncr.status === 'closed' || ncr.status === 'verified') {
        closedNcrs++;
        if (ncr.closedDate && ncr.openedDate) {
          const days = (new Date(ncr.closedDate).getTime() - new Date(ncr.openedDate).getTime()) / (1000 * 60 * 60 * 24);
          totalClosureDays += days;
          closedCount++;
        }
      }
      if (ncr.status === 'open') openCount++;
    }

    const deptMap: Record<string, number> = {};
    const deptNcrs = await this.ncrRepo.find({
      where: dto.departmentId ? { responsibleOwner: { id: dto.departmentId } } : {},
      relations: {
    responsibleOwner: true
},
    });
    for (const n of deptNcrs) {
      const name = n.responsibleOwner?.firstName
        ? `${n.responsibleOwner.firstName} ${n.responsibleOwner.lastName || ''}`.trim()
        : 'Unassigned';
      deptMap[name] = (deptMap[name] || 0) + 1;
    }

    return {
      period: `${monthsBack} months`,
      totalNcrs: ncrs.length,
      openNcrs: openCount,
      closedNcrs: closedNcrs,
      avgClosureDays: closedCount > 0 ? Math.round(totalClosureDays / closedCount) : 0,
      byRiskLevel,
      byDepartment: deptMap,
      byProcessArea,
    };
  }

  async forecastNcrTrends(dto: ForecastNcrTrendsDto): Promise<ForecastResultDto> {
    const monthsBack = 24;
    const forecastMonths = dto.months || 6;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);

    const monthlyData: { year: number; month: number; count: number }[] = await this.dataSource.query(
      `SELECT EXTRACT(YEAR FROM "createdAt") as year, EXTRACT(MONTH FROM "createdAt") as month, COUNT(*) as count
       FROM ncrs WHERE "createdAt" >= $1
       ${dto.departmentId ? 'AND "responsibleOwnerId" = $2' : ''}
       GROUP BY year, month ORDER BY year, month`,
      dto.departmentId ? [startDate, dto.departmentId] : [startDate],
    );

    const counts = monthlyData.map(r => Number(r.count));
    const n = counts.length;
    if (n < 3) {
      return {
        forecast: [],
        confidence: 0,
        trend: 'stable',
        changePercent: 0,
        recommendations: ['Insufficient data for forecasting. Need at least 3 months of data.'],
      };
    }

    const sumX = (n * (n + 1)) / 2;
    const sumY = counts.reduce((a, b) => a + b, 0);
    const sumXY = counts.reduce((a, y, i) => a + (i + 1) * y, 0);
    const sumX2 = (n * (n + 1) * (2 * n + 1)) / 6;
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const residuals = counts.map((y, i) => y - (slope * (i + 1) + intercept));
    const stdErr = Math.sqrt(residuals.reduce((a, r) => a + r * r, 0) / (n - 2));
    const confidence = Math.max(0, Math.min(100, (1 - stdErr / (sumY / n || 1)) * 100));

    const forecast: ForecastDataPointDto[] = [];
    const lastDate = monthlyData.length > 0
      ? new Date(Number(monthlyData[monthlyData.length - 1].year), Number(monthlyData[monthlyData.length - 1].month) - 1)
      : new Date();

    for (let i = 1; i <= forecastMonths; i++) {
      const pred = Math.max(0, slope * (n + i) + intercept);
      const futureDate = new Date(lastDate);
      futureDate.setMonth(futureDate.getMonth() + i);
      forecast.push({
        month: `${futureDate.getFullYear()}-${String(futureDate.getMonth() + 1).padStart(2, '0')}`,
        predicted: Math.round(pred),
        lowerBound: Math.max(0, Math.round(pred - 1.96 * stdErr)),
        upperBound: Math.round(pred + 1.96 * stdErr),
      });
    }

    const totalPredicted = forecast.reduce((a, f) => a + f.predicted, 0);
    const totalHistorical = counts.slice(-6).reduce((a, c) => a + c, 0);
    const changePercent = totalHistorical > 0
      ? Math.round(((totalPredicted - totalHistorical) / totalHistorical) * 100)
      : 0;

    let trend: 'increasing' | 'decreasing' | 'stable';
    if (slope > 0.3) trend = 'increasing';
    else if (slope < -0.3) trend = 'decreasing';
    else trend = 'stable';

    const recommendations: string[] = [];
    if (trend === 'increasing') {
      recommendations.push('NCR trends show an increasing pattern. Consider proactive quality interventions.');
      recommendations.push('Review root cause analysis effectiveness for recent NCRs.');
      recommendations.push('Increase audit frequency in high-risk departments.');
    } else if (trend === 'decreasing') {
      recommendations.push('NCR trends are decreasing. Continue current quality improvement initiatives.');
      recommendations.push('Share best practices from departments with improving trends.');
    } else {
      recommendations.push('NCR trends are stable. Maintain current quality management approach.');
      recommendations.push('Look for opportunities for further improvement.');
    }

    return { forecast, confidence: Math.round(confidence), trend, changePercent, recommendations };
  }

  async detectAnomalies(dto: DetectNcrAnomaliesDto): Promise<AnomalyDetectionResultDto> {
    const queryBuilder = this.ncrRepo.createQueryBuilder('ncr')
      .leftJoinAndSelect('ncr.finding', 'finding');

    if (dto.startDate) {
      queryBuilder.andWhere('ncr.createdAt >= :startDate', { startDate: new Date(dto.startDate) });
    }
    if (dto.endDate) {
      queryBuilder.andWhere('ncr.createdAt <= :endDate', { endDate: new Date(dto.endDate) });
    }
    if (dto.departmentId) {
      queryBuilder.andWhere('ncr.responsibleOwnerId = :dept', { dept: dto.departmentId });
    }

    const ncrs = await queryBuilder.getMany();
    if (ncrs.length < 5) {
      return {
        anomalies: [],
        summary: { totalAnalyzed: ncrs.length, anomaliesFound: 0, anomalyRate: 0, commonPatterns: ['Insufficient data for anomaly detection (min 5 records)'] },
      };
    }

    const closureDays = ncrs
      .filter(n => n.closedDate && n.openedDate)
      .map(n => (new Date(n.closedDate).getTime() - new Date(n.openedDate).getTime()) / (1000 * 60 * 60 * 24));
    const meanClosure = closureDays.reduce((a, d) => a + d, 0) / closureDays.length;
    const stdClosure = Math.sqrt(closureDays.reduce((a, d) => a + (d - meanClosure) ** 2, 0) / closureDays.length);

    const anomalies: AnomalyItemDto[] = [];
    const byDepartment: Record<string, number> = {};
    const byRiskLevel: Record<string, number> = {};
    const byRootCause: Record<string, number> = {};

    for (const ncr of ncrs) {
      if (ncr.closedDate && ncr.openedDate && stdClosure > 0) {
        const days = (new Date(ncr.closedDate).getTime() - new Date(ncr.openedDate).getTime()) / (1000 * 60 * 60 * 24);
        const zScore = (days - meanClosure) / stdClosure;
        if (Math.abs(zScore) > 2) {
          anomalies.push({
            id: ncr.id,
            ncrNumber: ncr.ncrNumber,
            description: ncr.description?.substring(0, 100) || '',
            severity: ncr.riskLevel,
            riskLevel: ncr.riskLevel,
            zScore: Math.round(zScore * 100) / 100,
            reason: zScore > 0
              ? `Closure time (${Math.round(days)} days) is unusually long`
              : `Closure time (${Math.round(days)} days) is unusually short`,
          });
        }
      }
      const deptKey = ncr.responsibleOwnerId || 'unknown';
      byDepartment[deptKey] = (byDepartment[deptKey] || 0) + 1;
      byRiskLevel[ncr.riskLevel] = (byRiskLevel[ncr.riskLevel] || 0) + 1;
      byRootCause[ncr.rootCauseMethod || 'unknown'] = (byRootCause[ncr.rootCauseMethod || 'unknown'] || 0) + 1;
    }

    const maxDept = Object.entries(byDepartment).sort((a, b) => b[1] - a[1])[0];
    const maxRisk = Object.entries(byRiskLevel).sort((a, b) => b[1] - a[1])[0];
    const maxRootCause = Object.entries(byRootCause).sort((a, b) => b[1] - a[1])[0];

    const commonPatterns: string[] = [];
    if (maxDept && maxDept[1] > ncrs.length * 0.3) {
      commonPatterns.push(`Department ${maxDept[0]} accounts for ${Math.round(maxDept[1] / ncrs.length * 100)}% of NCRs`);
    }
    if (maxRisk) {
      commonPatterns.push(`Most common risk level: ${maxRisk[0]} (${maxRisk[1]} occurrences)`);
    }
    if (maxRootCause && maxRootCause[0] !== 'unknown') {
      commonPatterns.push(`Most common root cause method: ${maxRootCause[0]}`);
    }

    const anomalyRate = ncrs.length > 0 ? anomalies.length / ncrs.length : 0;

    return {
      anomalies,
      summary: {
        totalAnalyzed: ncrs.length,
        anomaliesFound: anomalies.length,
        anomalyRate: Math.round(anomalyRate * 10000) / 100,
        commonPatterns,
      },
    };
  }

  async predictDepartmentRisks(dto: DepartmentRiskPredictionDto): Promise<DepartmentRiskDto[]> {
    const departments = await this.deptRepo.find({ where: { isActive: true } });
    const result: DepartmentRiskDto[] = [];

    for (const dept of departments) {
      const ncrCount = await this.ncrRepo.count({
        where: { responsibleOwner: { id: dept.id } },
      });
      const findingCount = await this.findingRepo.count({
        where: { department: { id: dept.id } },
      });

      const ncrs = await this.ncrRepo.find({
        where: { responsibleOwner: { id: dept.id } },
        order: { createdAt: 'DESC' },
        take: 100,
      });

      const recentNcrs = ncrs.filter(n => {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        return n.createdAt >= sixMonthsAgo;
      });

      let avgClosureDays = 0;
      let closedCount = 0;
      for (const n of ncrs) {
        if (n.closedDate && n.openedDate) {
          avgClosureDays += (new Date(n.closedDate).getTime() - new Date(n.openedDate).getTime()) / (1000 * 60 * 60 * 24);
          closedCount++;
        }
      }
      avgClosureDays = closedCount > 0 ? Math.round(avgClosureDays / closedCount) : 0;

      const currentMonth = new Date().getMonth();
      const threeMonthsAgo = ncrs.filter(n => {
        const d = new Date(n.createdAt);
        return d.getMonth() >= currentMonth - 3 || d.getMonth() <= currentMonth;
      }).length;
      const prevThreeMonths = ncrs.filter(n => {
        const d = new Date(n.createdAt);
        return d.getMonth() < currentMonth - 3 && d.getMonth() >= currentMonth - 6;
      }).length;

      let trend: 'improving' | 'stable' | 'declining';
      if (threeMonthsAgo < prevThreeMonths) trend = 'improving';
      else if (threeMonthsAgo > prevThreeMonths) trend = 'declining';
      else trend = 'stable';

      const ncrScore = Math.min(100, ncrCount * 5);
      const findingScore = Math.min(100, findingCount * 3);
      const closureScore = avgClosureDays > 30 ? 50 : avgClosureDays > 14 ? 25 : 10;
      const trendScore = trend === 'declining' ? 30 : trend === 'stable' ? 15 : 0;
      const riskScore = Math.min(100, ncrScore + findingScore + closureScore + trendScore);

      let riskLevel: 'low' | 'medium' | 'high' | 'critical';
      if (riskScore >= 70) riskLevel = 'critical';
      else if (riskScore >= 50) riskLevel = 'high';
      else if (riskScore >= 25) riskLevel = 'medium';
      else riskLevel = 'low';

      result.push({
        departmentId: dept.id,
        departmentName: dept.name,
        riskScore,
        riskLevel,
        ncrCount,
        findingCount,
        avgClosureDays,
        trend,
        factors: [
          { name: 'NCR Volume', contribution: ncrScore },
          { name: 'Findings', contribution: findingScore },
          { name: 'Closure Time', contribution: closureScore },
          { name: 'Trend', contribution: trendScore },
        ],
      });
    }

    return result.sort((a, b) => b.riskScore - a.riskScore);
  }
}
