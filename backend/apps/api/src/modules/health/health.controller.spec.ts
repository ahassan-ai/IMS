import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            check: jest.fn(),
            liveness: jest.fn().mockReturnValue({ status: 'ok', timestamp: expect.any(String) }),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    service = module.get<HealthService>(HealthService);
  });

  it('should return ok for liveness', () => {
    jest.spyOn(service, 'liveness').mockReturnValue({ status: 'ok', timestamp: new Date().toISOString() });
    const result = controller.liveness();
    expect(result.status).toBe('ok');
    expect(result.timestamp).toBeDefined();
  });

  it('should return ok for health check when database is up', async () => {
    jest.spyOn(service, 'check').mockResolvedValue({
      status: 'ok',
      responseTimeMs: 10,
      checks: { database: { status: 'up', responseTimeMs: 5 }, redis: { status: 'up', responseTimeMs: 5 } },
      timestamp: new Date().toISOString(),
    });
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.checks.database.status).toBe('up');
    expect(result.checks.redis.status).toBe('up');
  });

  it('should throw 503 for health check when database is down', async () => {
    jest.spyOn(service, 'check').mockResolvedValue({
      status: 'error',
      responseTimeMs: 5,
      checks: { database: { status: 'down', responseTimeMs: 5 } },
    });
    await expect(controller.check()).rejects.toThrow();
    try {
      await controller.check();
    } catch (e: any) {
      expect(e.getStatus()).toBe(503);
      expect(e.getResponse().status).toBe('error');
      expect(e.getResponse().checks.database.status).toBe('down');
    }
  });

  it('should return redis down when redis fails', async () => {
    jest.spyOn(service, 'check').mockResolvedValue({
      status: 'ok',
      responseTimeMs: 10,
      checks: { database: { status: 'up', responseTimeMs: 5 }, redis: { status: 'down', responseTimeMs: 5 } },
    });
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.checks.database.status).toBe('up');
    expect(result.checks.redis.status).toBe('down');
  });

  it('should skip redis check when no redis client', async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            check: jest.fn().mockResolvedValue({
              status: 'ok',
              responseTimeMs: 5,
              checks: { database: { status: 'up', responseTimeMs: 5 } },
            }),
            liveness: jest.fn(),
          },
        },
      ],
    }).compile();

    const ctrl = module.get<HealthController>(HealthController);
    const result = await ctrl.check();
    expect(result.checks.redis).toBeUndefined();
  });
});
