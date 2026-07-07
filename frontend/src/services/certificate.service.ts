import api from './api';
import type { PaginatedResponse } from '@/types';

export interface OrganizationCertificate {
  id: string;
  certificateNumber: string;
  issuingBody: string;
  issueDate: string;
  expiryDate?: string;
  scope?: string;
  status: 'active' | 'expired' | 'suspended' | 'withdrawn';
  attachmentUrl?: string;
  notes?: string;
  standardId?: string;
  standard?: { id: string; name: string; code: string };
  createdAt?: string;
  updatedAt?: string;
  remainingDays?: number | null;
  validityDays?: number | null;
}

export interface CertificateStats {
  total: number;
  active: number;
  expired: number;
  suspended: number;
  withdrawn: number;
  expiringSoon: number;
  expiringQuarter: number;
  withoutExpiry: number;
  avgRemainingDays: number | null;
}

export const certificateService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<OrganizationCertificate>>('/certificates', { params });
    return response as unknown as PaginatedResponse<OrganizationCertificate>;
  },
  getById: async (id: string) => {
    const response = await api.get<OrganizationCertificate>(`/certificates/${id}`);
    return response.data;
  },
  create: async (data: Partial<OrganizationCertificate>) => {
    const response = await api.post<OrganizationCertificate>('/certificates', data);
    return response.data;
  },
  update: async (id: string, data: Partial<OrganizationCertificate>) => {
    const response = await api.patch<OrganizationCertificate>(`/certificates/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    await api.delete(`/certificates/${id}`);
  },
  getStats: async () => {
    const response = await api.get<CertificateStats>('/certificates/statistics');
    return response.data;
  },
  duplicate: async (id: string, name?: string) => {
    const response = await api.post(`/certificates/${id}/duplicate`, { name });
    return response.data;
  },
  bulkUpdateStatus: async (ids: string[], status: string) => {
    const response = await api.patch('/certificates/bulk-status', { ids, status });
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await api.patch(`/certificates/${id}/status`, { status });
    return response.data;
  },
};
