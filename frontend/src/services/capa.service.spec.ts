import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));

import api from './api';
import { capaService } from './capa.service';

describe('capaService', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await capaService.getAll({ status: 'open' });
    expect(api.get).toHaveBeenCalledWith('/capa', { params: { status: 'open' } });
  });

  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await capaService.getById('1')).toEqual({ id: '1' });
    expect(api.get).toHaveBeenCalledWith('/capa/1');
  });

  it('create', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await capaService.create({ title: 'CAPA' })).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/capa', { title: 'CAPA' });
  });

  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } });
    expect(await capaService.update('1', { title: 'New' })).toEqual({ id: '1' });
    expect(api.patch).toHaveBeenCalledWith('/capa/1', { title: 'New' });
  });

  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await capaService.delete('1');
    expect(api.delete).toHaveBeenCalledWith('/capa/1');
  });

  it('updateStatus', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1', status: 'closed' } });
    expect(await capaService.updateStatus('1', 'closed')).toEqual({ id: '1', status: 'closed' });
    expect(api.patch).toHaveBeenCalledWith('/capa/1/status', { status: 'closed' });
  });

  it('evaluateEffectiveness', async () => {
    const d = { effective: true };
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await capaService.evaluateEffectiveness('1', d)).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/capa/1/effectiveness', d);
  });
});
