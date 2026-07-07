import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { approvalMatrixService } from './approval-matrix.service';

describe('approvalMatrixService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await approvalMatrixService.getAll(); expect(api.get).toHaveBeenCalledWith('/approval-matrices', { params: undefined }); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await approvalMatrixService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await approvalMatrixService.create({ name: 'Matrix' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await approvalMatrixService.update('1', {}); });
  it('publish', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await approvalMatrixService.publish('1'); expect(api.post).toHaveBeenCalledWith('/approval-matrices/1/publish'); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await approvalMatrixService.delete('1'); });
  it('resolve', async () => { vi.mocked(api.post).mockResolvedValue({ data: [] }); await approvalMatrixService.resolve({ entityType: 'document', context: {} }); expect(api.post).toHaveBeenCalledWith('/approval-matrices/resolve', { entityType: 'document', context: {} }); });
  it('createLevel', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await approvalMatrixService.createLevel({}); });
  it('updateLevel', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await approvalMatrixService.updateLevel('1', {}); });
  it('deleteLevel', async () => { vi.mocked(api.delete).mockResolvedValue({}); await approvalMatrixService.deleteLevel('1'); });
  it('addApprover', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await approvalMatrixService.addApprover('1', { approverType: 'user', approverId: 'u1' }); });
  it('removeApprover', async () => { vi.mocked(api.delete).mockResolvedValue({}); await approvalMatrixService.removeApprover('1'); });
  it('createRule', async () => { vi.mocked(api.post).mockResolvedValue({ data: {} }); await approvalMatrixService.createRule({}); });
  it('updateRule', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await approvalMatrixService.updateRule('1', {}); });
  it('deleteRule', async () => { vi.mocked(api.delete).mockResolvedValue({}); await approvalMatrixService.deleteRule('1'); });
});
