import api from './api';
import type { Asset, CalibrationRecord, PaginatedResponse } from '@/types';

export const assetManagementService = {
  getAssets: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<Asset>>('/asset-management/assets', { params }); return r as unknown as PaginatedResponse<Asset>; },
  getAssetById: async (id: string) => { const r = await api.get<Asset>(`/asset-management/assets/${id}`); return r.data; },
  createAsset: async (data: Partial<Asset>) => { const r = await api.post<Asset>('/asset-management/assets', data); return r.data; },
  updateAsset: async (id: string, data: Partial<Asset>) => { const r = await api.patch<Asset>(`/asset-management/assets/${id}`, data); return r.data; },
  duplicateAsset: async (id: string) => { const r = await api.post(`/asset-management/assets/${id}/duplicate`); return r.data; },
  deleteAsset: async (id: string) => { await api.delete(`/asset-management/assets/${id}`); },
  addCalibration: async (data: Partial<CalibrationRecord>) => { const r = await api.post('/asset-management/calibrations', data); return r.data; },
  getCalibrations: async (assetId: string) => { const r = await api.get(`/asset-management/assets/${assetId}/calibrations`); return r.data; },
};
