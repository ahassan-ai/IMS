import { Test, TestingModule } from '@nestjs/testing';
import { Reflector } from '@nestjs/core';
import { ResponseEnvelopeInterceptor } from './response-envelope.interceptor';
import { CallHandler, ExecutionContext } from '@nestjs/common';
import { of } from 'rxjs';

describe('ResponseEnvelopeInterceptor', () => {
  let interceptor: ResponseEnvelopeInterceptor<any>;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResponseEnvelopeInterceptor,
        { provide: Reflector, useValue: { getAllAndOverride: jest.fn() } },
      ],
    }).compile();

    interceptor = module.get<ResponseEnvelopeInterceptor<any>>(ResponseEnvelopeInterceptor);
    reflector = module.get<Reflector>(Reflector);
  });

  function createMockContext(skipEnvelope = false): ExecutionContext {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(skipEnvelope);
    return {
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ correlationId: 'req-123' }),
      }),
    } as unknown as ExecutionContext;
  }

  it('should wrap null data in envelope', (done) => {
    const context = createMockContext();
    const next: CallHandler = { handle: () => of(null) };

    interceptor.intercept(context, next).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toBeNull();
      expect(result.message).toBe('OK');
      expect(result.meta.requestId).toBe('req-123');
      done();
    });
  });

  it('should wrap array data in envelope with total', (done) => {
    const context = createMockContext();
    const next: CallHandler = { handle: () => of(['a', 'b', 'c']) };

    interceptor.intercept(context, next).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toEqual(['a', 'b', 'c']);
      expect(result.meta.total).toBe(3);
      done();
    });
  });

  it('should wrap paginated result with merged meta', (done) => {
    const context = createMockContext();
    const paginatedResult = {
      data: [{ id: '1' }],
      meta: { total: 10, page: 1, limit: 10, totalPages: 1 },
    };
    const next: CallHandler = { handle: () => of(paginatedResult) };

    interceptor.intercept(context, next).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toEqual([{ id: '1' }]);
      expect(result.meta.total).toBe(10);
      expect(result.meta.page).toBe(1);
      done();
    });
  });

  it('should skip envelope when decorator is set', (done) => {
    const context = createMockContext(true);
    const rawData = { hello: 'world' };
    const next: CallHandler = { handle: () => of(rawData) };

    interceptor.intercept(context, next).subscribe((result) => {
      expect(result).toEqual(rawData);
      done();
    });
  });

  it('should wrap regular object in envelope', (done) => {
    const context = createMockContext();
    const next: CallHandler = { handle: () => of({ id: '1', name: 'test' }) };

    interceptor.intercept(context, next).subscribe((result) => {
      expect(result.success).toBe(true);
      expect(result.data).toEqual({ id: '1', name: 'test' });
      done();
    });
  });
});
