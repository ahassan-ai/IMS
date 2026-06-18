import api from './api';
import type { SearchResponse } from '@/types';

export const searchService = {
  search: async (q: string, type?: string, page = 1, limit = 20): Promise<SearchResponse> => {
    const response = await api.get<SearchResponse>('/search', {
      params: { q, type: type || 'all', page, limit },
    });
    return response.data;
  },

  semanticSearch: async (q: string, page = 1, limit = 20): Promise<SearchResponse> => {
    const response = await api.post<SearchResponse>('/search/semantic', { q, page, limit });
    return response.data;
  },
};
