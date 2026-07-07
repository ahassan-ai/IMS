import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  // ─── بيئة التشغيل ───
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),

  // ─── الأمان — إلزامي بطول ≥ 32 ───
  JWT_SECRET: Joi.string().required().min(32),
  JWT_REFRESH_SECRET: Joi.string().required().min(32),
  CSRF_SECRET: Joi.string().required().min(32),
  JWT_EXPIRES_IN: Joi.string().default('1d'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  // ─── قاعدة البيانات ───
  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().default('postgres'),
  DB_PASSWORD: Joi.string().required().min(8),
  DB_DATABASE: Joi.string().required(),

  // ─── Redis ───
  REDIS_URL: Joi.string().uri({ scheme: ['redis'] }).optional(),
  CACHE_TTL: Joi.number().default(300),

  // ─── CORS ───
  CORS_ORIGINS: Joi.string().default('http://localhost:5173'),

  // ─── AI / LLM ───
  AI_PROVIDER: Joi.string().valid('openai', 'anthropic', 'azure').optional(),
  AI_API_KEY: Joi.string().when('AI_PROVIDER', { is: Joi.exist(), then: Joi.required() }),
  AI_MODEL: Joi.string().optional(),

  // ─── التخزين ───
  STORAGE_TYPE: Joi.string().valid('local', 's3', 'azure').default('local'),
  STORAGE_LOCAL_PATH: Joi.string().default('./uploads'),

  // AWS S3
  AWS_REGION: Joi.string().when('STORAGE_TYPE', { is: 's3', then: Joi.required() }),
  AWS_ACCESS_KEY_ID: Joi.string().when('STORAGE_TYPE', { is: 's3', then: Joi.required() }),
  AWS_SECRET_ACCESS_KEY: Joi.string().when('STORAGE_TYPE', { is: 's3', then: Joi.required() }),
  AWS_S3_BUCKET: Joi.string().when('STORAGE_TYPE', { is: 's3', then: Joi.required() }),

  // Azure Blob
  AZURE_STORAGE_CONNECTION_STRING: Joi.string().when('STORAGE_TYPE', { is: 'azure', then: Joi.required() }),
  AZURE_STORAGE_CONTAINER: Joi.string().when('STORAGE_TYPE', { is: 'azure', then: Joi.required() }),

  // ─── SMTP / البريد الإلكتروني ───
  SMTP_HOST: Joi.string().optional(),
  SMTP_PORT: Joi.number().optional(),
  SMTP_USER: Joi.string().optional(),
  SMTP_PASS: Joi.string().optional(),
  SMTP_FROM: Joi.string().email().optional(),

  // ─── LDAP ───
  LDAP_URL: Joi.string().uri({ scheme: ['ldap', 'ldaps'] }).optional(),
  LDAP_BASE_DN: Joi.string().optional(),
  LDAP_BIND_DN: Joi.string().optional(),
  LDAP_BIND_PASSWORD: Joi.string().optional(),
  LDAP_SEARCH_FILTER: Joi.string().optional(),

  // ─── Azure AD SSO ───
  AZURE_AD_TENANT_ID: Joi.string().optional(),
  AZURE_AD_CLIENT_ID: Joi.string().optional(),
  AZURE_AD_CLIENT_SECRET: Joi.string().optional(),
  AZURE_AD_CALLBACK_URL: Joi.string().uri().optional(),
  AZURE_AD_RESOURCE: Joi.string().optional(),

  // ─── تشفير البيانات الحساسة ───
  ENCRYPTION_KEY: Joi.string().min(32).optional(),

  // ─── التكامل مع ERP ───
  ERP_TYPE: Joi.string().valid('sap', 'oracle').optional(),
  ERP_API_URL: Joi.string().uri().when('ERP_TYPE', { is: Joi.exist(), then: Joi.required() }),
  ERP_API_KEY: Joi.string().when('ERP_TYPE', { is: Joi.exist(), then: Joi.required() }),

  // ─── WhatsApp / Twilio ───
  TWILIO_ACCOUNT_SID: Joi.string().optional(),
  TWILIO_AUTH_TOKEN: Joi.string().optional(),
  TWILIO_WHATSAPP_NUMBER: Joi.string().optional(),

  // ─── المراقبة (Monitoring) ───
  METRICS_API_KEY: Joi.string().optional(),
  LOG_LEVEL: Joi.string().valid('error', 'warn', 'info', 'debug', 'verbose').default('info'),

  // ─── النسخ الاحتياطي (Backup) ───
  BACKUP_DIR: Joi.string().default('./backups'),
  BACKUP_RETENTION_DAYS: Joi.number().default(30),

  // ─── التقارير ───
  REPORT_EXPORT_DIR: Joi.string().default('./exports'),

  // ─── Grafana ───
  GRAFANA_ADMIN_PASSWORD: Joi.string().optional(),
});
