import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { DataSource } from 'typeorm';

describe('HealthController', () => {
  let controller: HealthController;
  let dataSource: DataSource;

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
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    dataSource = module.get<DataSource>(DataSource);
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
    expect(dataSource.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('should return error for health check when database is down', async () => {
    jest.spyOn(dataSource, 'query').mockRejectedValueOnce(new Error('Connection refused'));
    const result = await controller.check();
    expect(result.status).toBe('error');
    expect(result.checks.database.status).toBe('down');
  });
});
