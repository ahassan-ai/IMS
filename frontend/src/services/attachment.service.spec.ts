import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { attachmentService } from './attachment.service';

describe('attachmentService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('upload', async () => {
    vi.mocked(api.post).mockResolvedValue({ success: true, data: { id: 'a1' }, message: 'OK', meta: {} });
    const file = new File(['content'], 'test.pdf', { type: 'application/pdf' });
    const r = await attachmentService.upload(file, 'user', 'u1', 'u1');
    expect(r).toEqual({ success: true, data: { id: 'a1' }, message: 'OK', meta: {} });
    expect(api.post).toHaveBeenCalled();
    const callArgs = vi.mocked(api.post).mock.calls[0];
    expect(callArgs[0]).toBe('/attachments/upload');
    expect(callArgs[1] instanceof FormData).toBe(true);
    expect(callArgs[2]).toBeUndefined();
  });
  it('download', async () => {
    vi.mocked(api.get).mockResolvedValue(new Blob());
    const r = await attachmentService.download('a1');
    expect(r).toBeInstanceOf(Blob);
    expect(api.get).toHaveBeenCalledWith('/attachments/a1/download', { responseType: 'blob' });
  });
  it('remove', async () => {
    vi.mocked(api.delete).mockResolvedValue({});
    await attachmentService.remove('a1');
    expect(api.delete).toHaveBeenCalledWith('/attachments/a1');
  });
});
