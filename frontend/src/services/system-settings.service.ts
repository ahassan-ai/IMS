import api from './api';

export interface SystemSettingsData {
  data_retention_days: number;
  audit_log_retention_days: number;
  session_timeout_minutes: number;
  max_login_attempts: number;
}

export interface SmtpSettingsData {
  smtp_host: string;
  smtp_port: string;
  smtp_user: string;
  smtp_pass: string;
  smtp_from: string;
}

export const systemSettingsService = {
  getAll: async (): Promise<SystemSettingsData> => {
    const response = await api.get('/system-settings');
    return response.data;
  },

  update: async (data: Record<string, number>): Promise<SystemSettingsData> => {
    const payload: Record<string, string> = {};
    for (const key of Object.keys(data)) {
      payload[key] = String(data[key as keyof typeof data]);
    }
    const response = await api.patch('/system-settings', payload);
    return response.data;
  },

  getSmtp: async (): Promise<SmtpSettingsData> => {
    const response = await api.get('/system-settings/smtp');
    return response.data;
  },

  updateSmtp: async (data: Record<string, string>): Promise<SmtpSettingsData> => {
    const response = await api.patch('/system-settings/smtp', data);
    return response.data;
  },
};
