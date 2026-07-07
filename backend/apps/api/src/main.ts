import { NestFactory, Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, ClassSerializerInterceptor, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { RequestLoggingInterceptor } from './common/interceptors/request-logging.interceptor';
import { ResponseEnvelopeInterceptor } from './common/interceptors/response-envelope.interceptor';
import { CacheInterceptor } from './common/interceptors/cache.interceptor';
import { CacheService } from './modules/cache/cache.service';
import { CorrelationIdMiddleware } from './common/middleware/correlation-id.middleware';
import { ResponseTimeMiddleware } from './common/middleware/response-time.middleware';
import { WinstonLogger } from './common/logger/winston-logger';
import { AppModule } from './app.module';

function validateRequiredEnv(): void {
  const logger = new Logger('Bootstrap');
  const requiredEnvs = [
    { key: 'JWT_SECRET', minLength: 32 },
    { key: 'JWT_REFRESH_SECRET', minLength: 32 },
    { key: 'CSRF_SECRET', minLength: 32 },
    { key: 'DB_PASSWORD', minLength: 8 },
  ];

  for (const env of requiredEnvs) {
    const value = process.env[env.key];
    if (!value || value.length < env.minLength) {
      logger.error(
        `FATAL: ${env.key} is missing or too short (< ${env.minLength} chars). ` +
        `Generate one with: node -e "console.log(require('crypto').randomBytes(${Math.ceil(env.minLength / 2)}).toString('hex'))"`
      );
      process.exit(1);
    }
  }
}

async function bootstrap(retryCount = 0): Promise<void> {
  const logger = new Logger('Bootstrap');
  validateRequiredEnv();
  let app;
  try {
    app = await NestFactory.create(AppModule, {
      logger: new WinstonLogger('Bootstrap'),
    });
  } catch (err) {
    if (retryCount < 3) {
      logger.warn(`App creation failed, retrying in 3s... (attempt ${retryCount + 1}/3)`);
      await new Promise(resolve => setTimeout(resolve, 3000));
      return bootstrap(retryCount + 1);
    }
    throw err;
  }

  app.setGlobalPrefix('api/v1');

  const correlationMiddleware = new CorrelationIdMiddleware();
  app.use(correlationMiddleware.use.bind(correlationMiddleware));
  const responseTimeMiddleware = new ResponseTimeMiddleware();
  app.use(responseTimeMiddleware.use.bind(responseTimeMiddleware));
  app.use(cookieParser());
  app.use(compression());

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "blob:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
  }));
  const configService = app.get(ConfigService);
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const corsOrigins = configService.get<string>('CORS_ORIGINS')?.split(',').filter(Boolean);
  if (isProduction && !corsOrigins?.length) {
    logger.warn('CORS_ORIGINS not set in production. CORS is disabled (same-origin only).');
  }
  app.enableCors({
    origin: corsOrigins?.length ? corsOrigins : (isProduction ? false : ['http://localhost:5173']),
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new ClassSerializerInterceptor(reflector));
  app.useGlobalInterceptors(new RequestLoggingInterceptor());
  app.useGlobalInterceptors(new ResponseEnvelopeInterceptor(reflector));
  const cacheService = app.get(CacheService);
  app.useGlobalInterceptors(new CacheInterceptor(cacheService, reflector));
  app.useGlobalFilters(new GlobalExceptionFilter());

  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('IMS - Internal Audit Management System')
      .setDescription('Enterprise Internal Audit Management System API for ISO 9001:2015, 14001:2015, 45001:2018')
      .setVersion('1.0')
      .addBearerAuth()
      .addApiKey({ type: 'apiKey', in: 'header', name: 'X-API-Key' }, 'apiKey')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = parseInt(configService.get<string>('PORT') || '3000', 10);

  try {
    await app.listen(port);
    logger.log(`Application is running on http://localhost:${port}`);
  } catch (err: unknown) {
    const errorCode = (err as { code?: string }).code;
    if (errorCode === 'EADDRINUSE' && retryCount < 3) {
      logger.warn(`Port ${port} is in use, retrying in 3s... (attempt ${retryCount + 1}/3)`);
      await app.close();
      await new Promise(resolve => setTimeout(resolve, 3000));
      return bootstrap(retryCount + 1);
    }
    await app.close().catch(() => {});
    throw err;
  }
}
bootstrap();
