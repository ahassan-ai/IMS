import { describe, it, expect, beforeEach } from 'vitest';
import { useNotificationStore } from './notificationStore';
import type { Notification } from '@/types';

function makeNotification(id: string, isRead = false) {
  return { id, title: `Note ${id}`, message: `Message ${id}`, isRead, createdAt: new Date().toISOString() } as unknown as Notification;
}

describe('useNotificationStore', () => {
  beforeEach(() => {
    useNotificationStore.setState(useNotificationStore.getInitialState());
  });

  it('should start with default state', () => {
    const state = useNotificationStore.getState();
    expect(state.notifications).toEqual([]);
    expect(state.unreadCount).toBe(0);
    expect(state.loading).toBe(false);
  });

  it('should set notifications and compute unread count', () => {
    useNotificationStore.getState().setNotifications([
      makeNotification('1'),
      makeNotification('2', true),
      makeNotification('3'),
    ]);
    const state = useNotificationStore.getState();
    expect(state.notifications).toHaveLength(3);
    expect(state.unreadCount).toBe(2);
  });

  it('should add notification and increment unread', () => {
    useNotificationStore.getState().addNotification(makeNotification('1'));
    expect(useNotificationStore.getState().unreadCount).toBe(1);
  });

  it('should add notification without incrementing unread when already read', () => {
    useNotificationStore.getState().addNotification(makeNotification('1', true));
    expect(useNotificationStore.getState().unreadCount).toBe(0);
  });

  it('should mark a notification as read', () => {
    useNotificationStore.getState().setNotifications([
      makeNotification('1'),
      makeNotification('2'),
    ]);
    useNotificationStore.getState().markAsRead('1');
    const state = useNotificationStore.getState();
    expect(state.notifications.find((n) => n.id === '1')?.isRead).toBe(true);
    expect(state.unreadCount).toBe(1);
  });

  it('should mark all as read', () => {
    useNotificationStore.getState().setNotifications([
      makeNotification('1'),
      makeNotification('2'),
    ]);
    useNotificationStore.getState().markAllAsRead();
    expect(useNotificationStore.getState().unreadCount).toBe(0);
    expect(useNotificationStore.getState().notifications.every((n) => n.isRead)).toBe(true);
  });

  it('should set loading', () => {
    useNotificationStore.getState().setLoading(true);
    expect(useNotificationStore.getState().loading).toBe(true);
    useNotificationStore.getState().setLoading(false);
    expect(useNotificationStore.getState().loading).toBe(false);
  });

  it('should set unread count directly', () => {
    useNotificationStore.getState().setUnreadCount(5);
    expect(useNotificationStore.getState().unreadCount).toBe(5);
  });
});
