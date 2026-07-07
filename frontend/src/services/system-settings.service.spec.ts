import { describe, it, expect, vi, beforeEach } from 'vitest';
vi.mock('./api', () => ({ default: { get: vi.fn(), patch: vi.fn() } }));
import api from './api';
import { systemSettingsService } from './system-settings.service';

describe('systemSettingsService', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('getAll', async () => { vi.mocked(api.get).mockResolvedValue({ data: { data_retention_days: 365 } }); expect(await systemSettingsService.getAll()).toEqual({ data_retention_days: 365 }); });
  it('update', async () => { vi.mocked(api.patch).mockResolvedValue({ data: { data_retention_days: 730 } }); expect(await systemSettingsService.update({ data_retention_days: 730 })).toEqual({ data_retention_days: 730 }); expect(api.patch).toHaveBeenCalledWith('/system-settings', { data_retention_days: '730' }); });
  it('getSmtp', async () => { vi.mocked(api.get).mockResolvedValue({ data: { smtp_host: 'smtp.example.com' } }); expect(await systemSettingsService.getSmtp()).toEqual({ smtp_host: 'smtp.example.com' }); });
  it('updateSmtp', async () => { vi.mocked(api.patch).mockResolvedValue({ data: { smtp_host: 'new.smtp.com' } }); expect(await systemSettingsService.updateSmtp({ smtp_host: 'new.smtp.com' })).toEqual({ smtp_host: 'new.smtp.com' }); });
});
