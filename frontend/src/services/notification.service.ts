import api from './api';
import type { Notification, PaginatedResponse } from '@/types';

export const notificationService = {
  getAll: async (params?: Record<string, string>) => {
    const response = await api.get<PaginatedResponse<Notification>>('/notifications', { params });
    return response as unknown as PaginatedResponse<Notification>;
  },

  getUnreadCount: async () => {
    const response = await api.get<{ count: number }>('/notifications/unread-count');
    return response.data.count;
  },

  markAsRead: async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    await api.patch('/notifications/read-all');
  },
};
