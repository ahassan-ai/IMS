import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { departmentService } from './department.service';

describe('departmentService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); expect(await departmentService.getAll()).toEqual([]); expect(api.get).toHaveBeenCalledWith('/departments'); });
  it('getTree', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await departmentService.getTree(); expect(api.get).toHaveBeenCalledWith('/departments/tree'); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await departmentService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await departmentService.create({ name: 'IT' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await departmentService.update('1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await departmentService.delete('1'); });
});
