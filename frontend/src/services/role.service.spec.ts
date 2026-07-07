import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { roleService } from './role.service';

describe('roleService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await roleService.getAll(); expect(api.get).toHaveBeenCalledWith('/roles'); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await roleService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await roleService.create({ name: 'Admin', slug: 'admin' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await roleService.update('1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await roleService.delete('1'); });
  it('getPermissions', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await roleService.getPermissions(); expect(api.get).toHaveBeenCalledWith('/permissions'); });
});
