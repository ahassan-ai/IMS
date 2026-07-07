import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { projectService } from './project.service';

describe('projectService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await projectService.getAll(); expect(api.get).toHaveBeenCalledWith('/projects', { params: undefined }); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await projectService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await projectService.create({ name: 'Proj' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await projectService.update('1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await projectService.delete('1'); });
});
