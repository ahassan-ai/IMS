import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));

import api from './api';
import { documentService } from './document.service';

describe('documentService', () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it('getAll', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await documentService.getAll({ status: 'active' });
    expect(api.get).toHaveBeenCalledWith('/documents', { params: { status: 'active' } });
  });

  it('getById', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } });
    expect(await documentService.getById('1')).toEqual({ id: '1' });
    expect(api.get).toHaveBeenCalledWith('/documents/1');
  });

  it('create', async () => {
    const d = { title: 'Doc' };
    vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } });
    expect(await documentService.create(d)).toEqual({ id: '1' });
    expect(api.post).toHaveBeenCalledWith('/documents', d);
  });

  it('update', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: { id: '1' } });
    expect(await documentService.update('1', { title: 'New' })).toEqual({ id: '1' });
    expect(api.patch).toHaveBeenCalledWith('/documents/1', { title: 'New' });
  });

  it('delete', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await documentService.delete('1');
    expect(api.delete).toHaveBeenCalledWith('/documents/1');
  });

  it('addVersion', async () => {
    const file = new File([''], 'test.pdf');
    const d = { changeSummary: 'v2', createdById: 'u1' };
    vi.mocked(api.post).mockResolvedValue({ data: { id: 'v1' } });
    expect(await documentService.addVersion('1', file, d)).toEqual({ id: 'v1' });
    expect(api.post).toHaveBeenCalledWith('/documents/1/versions', expect.any(FormData));
  });

  it('getVersions', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await documentService.getVersions('1');
    expect(api.get).toHaveBeenCalledWith('/documents/1/versions');
  });

  it('submitForReview', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: {} });
    await documentService.submitForReview('1');
    expect(api.patch).toHaveBeenCalledWith('/documents/1/status', { status: 'review' });
  });

  it('approve', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: {} });
    await documentService.approve('1', { signature: 'sig' });
    expect(api.patch).toHaveBeenCalledWith('/documents/1/status', { status: 'approved' });
  });

  it('reject', async () => {
    vi.mocked(api.patch).mockResolvedValue({ data: {} });
    await documentService.reject('1', { reason: 'no' });
    expect(api.patch).toHaveBeenCalledWith('/documents/1/status', { status: 'draft' });
  });

  it('download', async () => {
    vi.mocked(api.get).mockResolvedValue(new Blob());
    const r = await documentService.download('1');
    expect(r).toBeInstanceOf(Blob);
    expect(api.get).toHaveBeenCalledWith('/documents/1/download', { responseType: 'blob' });
  });
});
