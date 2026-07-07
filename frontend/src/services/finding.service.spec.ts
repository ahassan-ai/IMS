import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));

import api from './api';
import { findingService } from './finding.service';

describe('findingService', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ items: [], total: 0 });
    expect(await findingService.getAll({ status: 'open' })).toEqual({ items: [], total: 0 });
    expect(api.get).toHaveBeenCalledWith('/findings', { params: { status: 'open' } });
  });

  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await findingService.getById('1')).toEqual({ id: '1' });
  });

  it('create', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await findingService.create({ title: 'Finding' })).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/findings', { title: 'Finding' });
  });

  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } });
    expect(await findingService.update('1', { title: 'New' })).toEqual({ id: '1' });
    expect(api.patch).toHaveBeenCalledWith('/findings/1', { title: 'New' });
  });

  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await findingService.delete('1');
    expect(api.delete).toHaveBeenCalledWith('/findings/1');
  });

  it('findByAudit', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [{ id: '1' }] });
    expect(await findingService.findByAudit('audit-1')).toEqual([{ id: '1' }]);
    expect(api.get).toHaveBeenCalledWith('/findings/by-audit/audit-1');
  });

  it('close', async () => {
    const d = { closedDate: '2026-01-01', evidence: 'fixed' };
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1', status: 'closed' } });
    expect(await findingService.close('1', d)).toEqual({ id: '1', status: 'closed' });
    expect(api.patch).toHaveBeenCalledWith('/findings/1/close', d);
  });
});
