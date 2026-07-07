import api from './client';
import type { Asset } from '@/types';

export const assetService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get('/asset-management/assets', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<Asset>(`/asset-management/assets/${id}`);
    return response.data;
  },

  getByBarcode: async (barcode: string) => {
    const response = await api.get<Asset>(`/asset-management/assets/barcode/${barcode}`);
    return response.data;
  },

  updateAsset: async (id: string, data: Partial<Asset>) => {
    const response = await api.put<Asset>(`/asset-management/assets/${id}`, data);
    return response.data;
  },
};
