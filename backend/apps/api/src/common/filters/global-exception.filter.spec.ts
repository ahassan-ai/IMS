import { Test, TestingModule } from '@nestjs/testing';
import { GlobalExceptionFilter } from './global-exception.filter';
import { HttpException, HttpStatus, ArgumentsHost } from '@nestjs/common';

describe('GlobalExceptionFilter', () => {
  let filter: GlobalExceptionFilter;
  let mockJson: jest.Mock;
  let mockStatus: jest.Mock;
  let mockGetResponse: jest.Mock;
  let mockGetRequest: jest.Mock;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GlobalExceptionFilter],
    }).compile();

    filter = module.get<GlobalExceptionFilter>(GlobalExceptionFilter);
  });

  beforeEach(() => {
    mockJson = jest.fn();
    mockStatus = jest.fn().mockReturnValue({ json: mockJson });
    mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus, headersSent: false });
    mockGetRequest = jest.fn().mockReturnValue({
      url: '/test',
      method: 'GET',
      correlationId: 'corr-123',
    });
  });

  function createMockHost(): ArgumentsHost {
    return {
      switchToHttp: () => ({
        getResponse: mockGetResponse,
        getRequest: mockGetRequest,
      }),
    } as unknown as ArgumentsHost;
  }

  it('should return 500 for unknown exceptions', () => {
    filter.catch(new Error('Unknown error'), createMockHost());

    expect(mockStatus).toHaveBeenCalledWith(500);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        data: null,
        message: 'Internal server error',
      }),
    );
  });

  it('should return correct status for HTTP exceptions', () => {
    filter.catch(new HttpException('Not Found', 404), createMockHost());

    expect(mockStatus).toHaveBeenCalledWith(404);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'Not Found' }),
    );
  });

  it('should join array validation messages', () => {
    filter.catch(
      new HttpException(
        { message: ['email is required', 'name is required'], error: 'Bad Request' },
        400,
      ),
      createMockHost(),
    );

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'email is required; name is required' }),
    );
  });

  it('should skip when headers already sent', () => {
    mockGetResponse.mockReturnValue({ status: mockStatus, headersSent: true });

    filter.catch(new Error('test'), createMockHost());

    expect(mockJson).not.toHaveBeenCalled();
  });

  it('should include requestId from correlationId', () => {
    filter.catch(new HttpException('test', 400), createMockHost());

    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        meta: expect.objectContaining({ requestId: 'corr-123' }),
      }),
    );
  });
});
