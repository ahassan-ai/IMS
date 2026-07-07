import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { auditorService } from './auditor.service';

describe('auditorService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await auditorService.getAll({ status: 'active' });
    expect(api.get).toHaveBeenCalledWith('/auditors', { params: { status: 'active' } });
  });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await auditorService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await auditorService.create({})).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await auditorService.update('1', {}); expect(api.patch).toHaveBeenCalledWith('/auditors/1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await auditorService.delete('1'); expect(api.delete).toHaveBeenCalledWith('/auditors/1'); });
  it('addCertification', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await auditorService.addCertification('1', { name: 'ISO 9001' }); expect(api.post).toHaveBeenCalledWith('/auditors/1/certifications', { name: 'ISO 9001' }); });
  it('addTraining', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await auditorService.addTraining('1', { course: 'Lead Auditor' }); expect(api.post).toHaveBeenCalledWith('/auditors/1/training', { course: 'Lead Auditor' }); });
  it('addCompetence', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await auditorService.addCompetence('1', { skill: 'Risk Assessment' }); expect(api.post).toHaveBeenCalledWith('/auditors/1/competence', { skill: 'Risk Assessment' }); });
});
