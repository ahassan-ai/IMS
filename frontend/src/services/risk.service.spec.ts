import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { riskService } from './risk.service';

describe('riskService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await riskService.getAll(); expect(api.get).toHaveBeenCalledWith('/risks', { params: undefined }); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await riskService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await riskService.create({ title: 'Risk' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } }); expect(await riskService.update('1', {})).toEqual({ id: '1' }); expect(api.patch).toHaveBeenCalledWith('/risks/1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await riskService.delete('1'); });
  it('escalate', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await riskService.escalate('1', { reason: 'critical' }); expect(api.post).toHaveBeenCalledWith('/risks/1/escalate', { reason: 'critical' }); });
  it('getOpportunities', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await riskService.getOpportunities(); expect(api.get).toHaveBeenCalledWith('/risks/opportunities', { params: undefined }); });
  it('createOpportunity', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: 'o1' } }); expect(await riskService.createOpportunity({})).toEqual({ id: 'o1' }); });
  it('updateOpportunity', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await riskService.updateOpportunity('o1', {}); });
  it('deleteOpportunity', async () => { vi.mocked(api.delete).mockResolvedValue({}); await riskService.deleteOpportunity('o1'); });
  it('getComplianceObligations', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await riskService.getComplianceObligations(); });
  it('createComplianceObligation', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: 'c1' } }); expect(await riskService.createComplianceObligation({})).toEqual({ id: 'c1' }); });
  it('updateComplianceObligation', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await riskService.updateComplianceObligation('c1', {}); });
  it('deleteComplianceObligation', async () => { vi.mocked(api.delete).mockResolvedValue({}); await riskService.deleteComplianceObligation('c1'); });
});
