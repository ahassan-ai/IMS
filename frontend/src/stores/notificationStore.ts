import { create } from 'zustand';
import type { Notification } from '@/types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  polling: boolean;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  setLoading: (loading: boolean) => void;
  setUnreadCount: (count: number) => void;
  setPolling: (polling: boolean) => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  polling: false,
  setNotifications: (notifications) =>
    set((s) => {
      const newUnread = notifications.filter((n) => !n.isRead).length;
      if (newUnread > s.unreadCount && s.unreadCount > 0) {
        try {
          const audio = new Audio('/notification.mp3');
          audio.volume = 0.3;
          audio.play().catch(() => {});
        } catch {}
      }
      return {
        notifications,
        unreadCount: newUnread,
      };
    }),
  addNotification: (notification) =>
    set((s) => {
      const isNew = !notification.isRead;
      if (isNew) {
        try {
          const audio = new Audio('/notification.mp3');
          audio.volume = 0.3;
          audio.play().catch(() => {});
        } catch {}
      }
      return {
        notifications: [notification, ...s.notifications],
        unreadCount: s.unreadCount + (isNew ? 1 : 0),
      };
    }),
  markAsRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, s.unreadCount - (s.notifications.find((n) => n.id === id && !n.isRead) ? 1 : 0)),
    })),
  markAllAsRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),
  setLoading: (loading) => set({ loading }),
  setUnreadCount: (count) => set({ unreadCount: count }),
  setPolling: (polling) => set({ polling }),
}));
