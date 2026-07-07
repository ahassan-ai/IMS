import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));

import api from './api';
import { ncrService } from './ncr.service';

describe('ncrService', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ items: [], total: 0 });
    expect(await ncrService.getAll({ page: '1' })).toEqual({ items: [], total: 0 });
    expect(api.get).toHaveBeenCalledWith('/ncrs', { params: { page: '1' } });
  });

  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await ncrService.getById('1')).toEqual({ id: '1' });
    expect(api.get).toHaveBeenCalledWith('/ncrs/1');
  });

  it('create', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await ncrService.create({ title: 'NCR' })).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/ncrs', { title: 'NCR' });
  });

  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } });
    expect(await ncrService.update('1', { title: 'New' })).toEqual({ id: '1' });
    expect(api.patch).toHaveBeenCalledWith('/ncrs/1', { title: 'New' });
  });

  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await ncrService.delete('1');
    expect(api.delete).toHaveBeenCalledWith('/ncrs/1');
  });

  it('updateStatus', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1', status: 'closed' } });
    expect(await ncrService.updateStatus('1', 'closed')).toEqual({ id: '1', status: 'closed' });
    expect(api.patch).toHaveBeenCalledWith('/ncrs/1/status', { status: 'closed' });
  });

  it('submitInvestigation', async () => {
    const d = { findings: 'root cause', investigatedById: 'u1' };
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await ncrService.submitInvestigation('1', d)).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/ncrs/1/investigation', d);
  });

  it('submitVerification', async () => {
    const d = { method: 'audit', result: 'pass', verifiedById: 'u1' };
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await ncrService.submitVerification('1', d)).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/ncrs/1/verification', d);
  });
});
