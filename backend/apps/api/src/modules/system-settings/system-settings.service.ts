import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemSetting } from './entities/system-setting.entity';
import { AuditTrailService } from '../audit-trail/audit-trail.service';

export interface SystemSettingsDto {
  data_retention_days: number;
  audit_log_retention_days: number;
  session_timeout_minutes: number;
  max_login_attempts: number;
}

export interface SmtpSettings {
  smtp_host: string;
  smtp_port: string;
  smtp_user: string;
  smtp_pass: string;
  smtp_from: string;
}

const DEFAULT_SETTINGS: Record<string, string> = {
  data_retention_days: '365',
  audit_log_retention_days: '730',
  session_timeout_minutes: '60',
  max_login_attempts: '5',
};

const SMTP_DEFAULTS: Record<string, string> = {
  smtp_host: '',
  smtp_port: '587',
  smtp_user: '',
  smtp_pass: '',
  smtp_from: 'noreply@ims-system.com',
};

const SETTING_TYPES: Record<string, string> = {
  data_retention_days: 'number',
  audit_log_retention_days: 'number',
  session_timeout_minutes: 'number',
  max_login_attempts: 'number',
  smtp_host: 'string',
  smtp_port: 'string',
  smtp_user: 'string',
  smtp_pass: 'password',
  smtp_from: 'string',
};

const ALL_DEFAULTS = { ...DEFAULT_SETTINGS, ...SMTP_DEFAULTS };

@Injectable()
export class SystemSettingsService {
  constructor(
    @InjectRepository(SystemSetting)
    private settingsRepository: Repository<SystemSetting>,
    @Inject(forwardRef(() => AuditTrailService))
    private auditTrailService: AuditTrailService,
  ) {}

  async ensureDefaults(): Promise<void> {
    const keys = Object.keys(ALL_DEFAULTS);
    for (const key of keys) {
      const existing = await this.settingsRepository.findOne({ where: { key } });
      if (!existing) {
        await this.settingsRepository.save(
          this.settingsRepository.create({
            key,
            value: ALL_DEFAULTS[key],
            type: SETTING_TYPES[key] || 'string',
          }),
        );
      }
    }
  }

  async getValue(key: string): Promise<string> {
    const setting = await this.settingsRepository.findOne({ where: { key } });
    return setting?.value ?? ALL_DEFAULTS[key] ?? '';
  }

  async getNumberValue(key: string): Promise<number> {
    const val = await this.getValue(key);
    return parseInt(val, 10) || 0;
  }

  async getAll(): Promise<Record<string, string>> {
    await this.ensureDefaults();
    const settings = await this.settingsRepository.find();
    const result: Record<string, string> = {};
    for (const s of settings) {
      result[s.key] = s.value;
    }
    return result;
  }

  async getTyped(): Promise<SystemSettingsDto> {
    const raw = await this.getAll();
    return {
      data_retention_days: parseInt(raw.data_retention_days, 10) || 365,
      audit_log_retention_days: parseInt(raw.audit_log_retention_days, 10) || 730,
      session_timeout_minutes: parseInt(raw.session_timeout_minutes, 10) || 60,
      max_login_attempts: parseInt(raw.max_login_attempts, 10) || 5,
    };
  }

  async getSmtpSettings(): Promise<SmtpSettings> {
    const raw = await this.getAll();
    return {
      smtp_host: raw.smtp_host || '',
      smtp_port: raw.smtp_port || '587',
      smtp_user: raw.smtp_user || '',
      smtp_pass: raw.smtp_pass ? '********' : '',
      smtp_from: raw.smtp_from || 'noreply@ims-system.com',
    };
  }

  async update(updates: Record<string, string>, userId?: string): Promise<Record<string, string>> {
    for (const [key, value] of Object.entries(updates)) {
      if (!(key in ALL_DEFAULTS)) continue;
      if (SETTING_TYPES[key] === 'password' && value === '********') continue;
      let setting = await this.settingsRepository.findOne({ where: { key } });
      if (setting) {
        setting.value = value;
      } else {
        setting = this.settingsRepository.create({
          key,
          value,
          type: SETTING_TYPES[key] || 'string',
        });
      }
      await this.settingsRepository.save(setting);
    }

    await this.auditTrailService.log({
      entityType: 'system_settings',
      entityId: 'global',
      action: 'system_settings.updated',
      changes: updates,
      userId,
    });

    return this.getAll();
  }
}
