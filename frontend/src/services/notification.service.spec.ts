import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), patch: vi.fn() } }));
import api from './api';
import { notificationService } from './notification.service';

describe('notificationService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: [] }); await notificationService.getAll(); expect(api.get).toHaveBeenCalledWith('/notifications', { params: undefined }); });
  it('getUnreadCount', async () => { vi.mocked(api.get).mockResolvedValue({ data: { count: 5 } }); expect(await notificationService.getUnreadCount()).toBe(5); });
  it('markAsRead', async () => { vi.mocked(api.patch).mockResolvedValue({}); await notificationService.markAsRead('1'); expect(api.patch).toHaveBeenCalledWith('/notifications/1/read'); });
  it('markAllAsRead', async () => { vi.mocked(api.patch).mockResolvedValue({}); await notificationService.markAllAsRead(); expect(api.patch).toHaveBeenCalledWith('/notifications/read-all'); });
});
