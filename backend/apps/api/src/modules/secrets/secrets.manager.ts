import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface SecretRule {
  name: string;
  required: boolean;
  minLength?: number;
  generate?: () => string;
}

@Injectable()
export class SecretsManager implements OnModuleInit {
  private readonly logger = new Logger(SecretsManager.name);

  constructor(private configService: ConfigService) {}

  private readonly requiredSecrets: SecretRule[] = [
    { name: 'JWT_SECRET', required: true, minLength: 32 },
    { name: 'JWT_REFRESH_SECRET', required: true, minLength: 32 },
    { name: 'DB_PASSWORD', required: true, minLength: 8 },
  ];

  onModuleInit(): void {
    if (this.configService.get('NODE_ENV') === 'test') {
      return;
    }

    const missing: string[] = [];
    const weak: string[] = [];

    for (const rule of this.requiredSecrets) {
      const value = this.configService.get<string>(rule.name);

      if (!value || value.trim() === '') {
        if (rule.required) {
          missing.push(rule.name);
        }
        continue;
      }

      if (rule.minLength && value.length < rule.minLength) {
        weak.push(`${rule.name} (min ${rule.minLength} chars)`);
      }

      if (this.isPlaceholder(value)) {
        weak.push(`${rule.name} (appears to be a placeholder)`);
      }
    }

    if (missing.length > 0) {
      this.logger.error(`Missing required secrets: ${missing.join(', ')}`);
      throw new Error(`Missing required secrets: ${missing.join(', ')}`);
    }

    if (weak.length > 0) {
      this.logger.warn(`Weak or placeholder secrets detected: ${weak.join(', ')}`);
    }

    this.logger.log('Secrets validation completed');
  }

  getSecret(name: string): string | undefined {
    return this.configService.get<string>(name);
  }

  getSecretOrThrow(name: string): string {
    const value = this.configService.get<string>(name);
    if (!value) {
      throw new Error(`Secret ${name} is not configured`);
    }
    return value;
  }

  private isPlaceholder(value: string): boolean {
    const placeholders = [
      'change-in-production',
      'change_me',
      'your-',
      'placeholder',
      'secret_here',
      'default',
      'admin',
      'password',
      '123456',
    ];
    const lower = value.toLowerCase();
    return placeholders.some((p) => lower.includes(p));
  }
}
