import { HttpException, HttpStatus, LoggerService } from '@nestjs/common';

export interface KafkaResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: number | string;
    details?: Record<string, any>;
  };
  meta?: any;
}

export class ResponseConsumerHelper {
  static handleResponse<T>(
    topic: string,
    result: KafkaResponse<T>,
    logger: LoggerService, // Standardized checking
    defaultStatus: HttpStatus = HttpStatus.BAD_REQUEST,
  ): any {
    if (result.success === false) {
      const message = result.error?.message || 'Internal server error';
      const details = result.error?.details;
      let code = result.error?.code || defaultStatus;

      // Ensure code is a number
      if (typeof code === 'string') {
        code = HttpStatus.BAD_REQUEST;
      }

      logger.error(`[${topic}] Failed: ${message}`, '');

      throw new HttpException(
        {
          success: false,
          data: null,
          code,
          message,
          ...details,
        },
        code,
      );
    }

    logger.log(`[${topic}] Success`);
    return {
      success: true,
      data: result.data,
      code: HttpStatus.OK,
      ...(result.meta ? { meta: result.meta } : {}),
    };
  }

  static handleError(topic: string, error: any, logger: LoggerService): never {
    logger.error(`[${topic}] Error: ${error.message}`, error.stack);
    
    if (error.name === 'TimeoutError') {
      throw new HttpException(
        {
          success: false,
          data: null,
          code: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Service temporarily unavailable',
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    const code = error.status || error.statusCode || HttpStatus.INTERNAL_SERVER_ERROR;
    throw new HttpException(
      {
        success: false,
        data: null,
        code,
        message: error.message || 'Internal server error',
      },
      code,
    );
  }
}
