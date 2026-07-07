import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { advancedReportingService } from './advanced-reporting.service';

describe('advancedReportingService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getEntityTypes', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await advancedReportingService.getEntityTypes(); expect(api.get).toHaveBeenCalledWith('/advanced-reports/entity-types'); });
  it('getEntityFields', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await advancedReportingService.getEntityFields('audit'); expect(api.get).toHaveBeenCalledWith('/advanced-reports/entity-fields/audit'); });
  it('getDefinitions', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await advancedReportingService.getDefinitions(); });
  it('getDefinition', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await advancedReportingService.getDefinition('1')).toEqual({ id: '1' }); });
  it('createDefinition', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await advancedReportingService.createDefinition({})).toEqual({ id: '1' }); });
  it('updateDefinition', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await advancedReportingService.updateDefinition('1', {}); });
  it('deleteDefinition', async () => { vi.mocked(api.delete).mockResolvedValue({}); await advancedReportingService.deleteDefinition('1'); });
  it('getSchedules', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await advancedReportingService.getSchedules(); });
  it('createSchedule', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await advancedReportingService.createSchedule({}); });
  it('updateSchedule', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await advancedReportingService.updateSchedule('1', {}); });
  it('deleteSchedule', async () => { vi.mocked(api.delete).mockResolvedValue({}); await advancedReportingService.deleteSchedule('1'); });
  it('getExecutions', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await advancedReportingService.getExecutions(); });
  it('generateReport', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await advancedReportingService.generateReport('def1', 'pdf'); expect(api.post).toHaveBeenCalledWith('/advanced-reports/generate', { reportDefId: 'def1', format: 'pdf' }); });
  it('emailReport', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await advancedReportingService.emailReport('exec1', ['a@b.com']); expect(api.post).toHaveBeenCalledWith('/advanced-reports/executions/exec1/email', { recipients: ['a@b.com'] }); });
});
