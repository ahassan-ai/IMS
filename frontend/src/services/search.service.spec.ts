import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), post: vi.fn() } }));
import api from './api';
import { searchService } from './search.service';

describe('searchService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('search', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await searchService.search('query', 'documents', 2, 10);
    expect(api.get).toHaveBeenCalledWith('/search', { params: { q: 'query', type: 'documents', page: 2, limit: 10 } });
  });
  it('search defaults', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: [] });
    await searchService.search('q');
    expect(api.get).toHaveBeenCalledWith('/search', { params: { q: 'q', type: 'all', page: 1, limit: 20 } });
  });
  it('semanticSearch', async () => {
    vi.mocked(api.post).mockResolvedValue({ data: [] });
    await searchService.semanticSearch('query', 1, 10);
    expect(api.post).toHaveBeenCalledWith('/search/semantic', { q: 'query', page: 1, limit: 10 });
  });
});
