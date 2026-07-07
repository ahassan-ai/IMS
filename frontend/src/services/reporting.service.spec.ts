import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
import api from './api';
import { reportingService } from './reporting.service';

describe('reportingService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('generateReport', async () => { vi.mocked(api.post).mockResolvedValue({ id: 'r1' }); expect(await reportingService.generateReport({} as ReportConfig)).toEqual({ id: 'r1' }); });
  it('getReportData', async () => { vi.mocked(api.get).mockResolvedValue([]); await reportingService.getReportData('audit-summary'); expect(api.get).toHaveBeenCalledWith('/reports/audit-summary', { params: undefined }); });
  it('getAuditSummary', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getAuditSummary({ from: '2026-01-01', to: '2026-12-31' }); expect(api.get).toHaveBeenCalledWith('/reports/audit-summary', { params: { from: '2026-01-01', to: '2026-12-31' } }); });
  it('getNcrSummary', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getNcrSummary({ from: '2026-01-01', to: '2026-12-31' }); });
  it('getCapaSummary', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getCapaSummary({ from: '2026-01-01', to: '2026-12-31' }); });
  it('getClauseCompliance', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getClauseCompliance({ from: '2026-01-01', to: '2026-12-31' }); });
  it('getDepartmentPerformance', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getDepartmentPerformance({ from: '2026-01-01', to: '2026-12-31' }); });
  it('getAuditorPerformance', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getAuditorPerformance({ from: '2026-01-01', to: '2026-12-31' }); });
  it('getExecutiveSummary', async () => { vi.mocked(api.get).mockResolvedValue({}); await reportingService.getExecutiveSummary({ from: '2026-01-01', to: '2026-12-31' }); });
  it('exportReport', async () => { vi.mocked(api.post).mockResolvedValue(new Blob()); await reportingService.exportReport({} as ReportConfig); });
  it('downloadReport', async () => { vi.mocked(api.get).mockResolvedValue(new Blob()); await reportingService.downloadReport('r1', 'pdf'); expect(api.get).toHaveBeenCalledWith('/reports/r1/download/pdf', { responseType: 'blob' }); });
  it('scheduleReport', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await reportingService.scheduleReport({}); });
  it('getScheduledReports', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await reportingService.getScheduledReports(); });
  it('getReportHistory', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await reportingService.getReportHistory(); });
});
