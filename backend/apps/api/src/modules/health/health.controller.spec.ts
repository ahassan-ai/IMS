import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { DataSource } from 'typeorm';
import Redis from 'ioredis';

describe('HealthController', () => {
  let controller: HealthController;
  let dataSource: DataSource;
  let redis: Redis;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: DataSource,
          useValue: {
            query: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
          },
        },
        {
          provide: 'REDIS_CLIENT',
          useValue: {
            ping: jest.fn().mockResolvedValue('PONG'),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    dataSource = module.get<DataSource>(DataSource);
    redis = module.get('REDIS_CLIENT');
  });

  it('should return ok for liveness', () => {
    const result = controller.liveness();
    expect(result.status).toBe('ok');
    expect(result.timestamp).toBeDefined();
  });

  it('should return ok for health check when database is up', async () => {
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.checks.database.status).toBe('up');
    expect(result.checks.redis.status).toBe('up');
    expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('should return error for health check when database is down', async () => {
    jest.spyOn(dataSource, 'query').mockRejectedValueOnce(new Error('Connection refused'));
    const result = await controller.check();
    expect(result.status).toBe('error');
    expect(result.checks.database.status).toBe('down');
    expect(result.checks.redis).toBeUndefined();
  });

  it('should return redis down when redis fails', async () => {
    jest.spyOn(redis, 'ping').mockRejectedValueOnce(new Error('Timeout'));
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.checks.database.status).toBe('up');
    expect(result.checks.redis.status).toBe('down');
  });

  it('should skip redis check when no redis client', async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: DataSource, useValue: { query: jest.fn().mockResolvedValue([{ '?column?': 1 }]) } },
        { provide: 'REDIS_CLIENT', useValue: undefined },
      ],
    }).compile();

    const ctrl = module.get<HealthController>(HealthController);
    const result = await ctrl.check();
    expect(result.checks.redis).toBeUndefined();
  });
});
