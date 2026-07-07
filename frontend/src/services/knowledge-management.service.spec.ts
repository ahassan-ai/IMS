import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() } }));
import api from './api';
import { knowledgeManagementService } from './knowledge-management.service';

describe('knowledgeManagementService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await knowledgeManagementService.getAll(); expect(api.get).toHaveBeenCalledWith('/knowledge-management', { params: undefined }); });
  it('getById', async () => { vi.mocked(api.get).mockResolvedValue({ data: { id: '1' } }); expect(await knowledgeManagementService.getById('1')).toEqual({ id: '1' }); });
  it('create', async () => { vi.mocked(api.post).mockResolvedValue({ data: { id: '1' } }); expect(await knowledgeManagementService.create({ title: 'Article' })).toEqual({ id: '1' }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: {} }); await knowledgeManagementService.update('1', {}); });
  it('delete', async () => { vi.mocked(api.delete).mockResolvedValue({}); await knowledgeManagementService.delete('1'); });
  it('getCategories', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await knowledgeManagementService.getCategories(); expect(api.get).toHaveBeenCalledWith('/knowledge-management/categories'); });
  it('getRecent', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await knowledgeManagementService.getRecent(3); expect(api.get).toHaveBeenCalledWith('/knowledge-management/recent', { params: { limit: '3' } }); });
});
