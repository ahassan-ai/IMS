import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn() } }));

import api from './api';
import { dashboardService } from './dashboard.service';

describe('dashboardService', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('getKpis', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { totalAudits: 10 } });
    expect(await dashboardService.getKpis()).toEqual({ totalAudits: 10 });
    expect(api.get).toHaveBeenCalledWith('/dashboard/kpis');
  });

  it('getAuditProgress', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [{ month: 'Jan' }] });
    expect(await dashboardService.getAuditProgress()).toEqual([{ month: 'Jan' }]);
    expect(api.get).toHaveBeenCalledWith('/dashboard/audit-progress');
  });

  it('getFindingsSummary', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [{ status: 'open' }] });
    expect(await dashboardService.getFindingsSummary()).toEqual([{ status: 'open' }]);
    expect(api.get).toHaveBeenCalledWith('/dashboard/findings-summary');
  });

  it('getDepartmentPerformance', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [{ dept: 'QA' }] });
    expect(await dashboardService.getDepartmentPerformance()).toEqual([{ dept: 'QA' }]);
  });

  it('getTrends without period', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await dashboardService.getTrends();
    expect(api.get).toHaveBeenCalledWith('/dashboard/trends', { params: { period: undefined } });
  });

  it('getTrends with period', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await dashboardService.getTrends('yearly');
    expect(api.get).toHaveBeenCalledWith('/dashboard/trends', { params: { period: 'yearly' } });
  });

  it('getClauseHeatmap', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await dashboardService.getClauseHeatmap();
    expect(api.get).toHaveBeenCalledWith('/dashboard/clause-heatmap');
  });

  it('getCalendar', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await dashboardService.getCalendar('2026-01-01', '2026-12-31');
    expect(api.get).toHaveBeenCalledWith('/dashboard/calendar', { params: { start: '2026-01-01', end: '2026-12-31' } });
  });
});
