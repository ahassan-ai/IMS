import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { managementReviewService } from './management-review.service';

describe('managementReviewService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await managementReviewService.getAll(); expect(api.get).toHaveBeenCalledWith('/management-review', { params: undefined }); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await managementReviewService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await managementReviewService.create({})).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await managementReviewService.update('1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await managementReviewService.delete('1'); });
  it('addInput', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await managementReviewService.addInput('1', { key: 'value' }); expect(api.post).toHaveBeenCalledWith('/management-review/1/inputs', { key: 'value' }); });
  it('addOutput', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await managementReviewService.addOutput('1', { key: 'value' }); expect(api.post).toHaveBeenCalledWith('/management-review/1/outputs', { key: 'value' }); });
  it('generateInputs', async () => { vi.mocked(api.get).mockResolvedValue({ data: {} }); await managementReviewService.generateInputs('1'); expect(api.get).toHaveBeenCalledWith('/management-review/1/generate-inputs'); });
});
