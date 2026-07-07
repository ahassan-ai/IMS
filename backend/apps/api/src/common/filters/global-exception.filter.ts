import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request & { correlationId?: string; requestId?: string }>();

    if (response.headersSent) {
      this.logger.warn('Headers already sent, skipping error response');
      return;
    }

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? (exception.getResponse() as string | { message: string | string[] })
        : 'Internal server error';

    const errorMessage = this.extractMessage(message);

    const errorResponse = {
      success: false,
      data: null,
      message: errorMessage,
      meta: {
        timestamp: new Date().toISOString(),
        path: request.url,
        requestId: request.correlationId || request.requestId || '',
      },
    };

    if (status >= 500) {
      this.logger.error(
        `[${request.correlationId || request.requestId}] ${request.method} ${request.url} ${status} - ${errorMessage}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        `[${request.correlationId || request.requestId}] ${request.method} ${request.url} ${status} - ${errorMessage}`,
      );
    }

    response.status(status).json(errorResponse);
  }

  private extractMessage(
    response: string | { message: string | string[]; error?: string },
  ): string {
    if (typeof response === 'string') {
      return response;
    }

    if (Array.isArray(response.message)) {
      return response.message.join('; ');
    }

    return response.message || response.error || 'Unknown error';
  }
}
