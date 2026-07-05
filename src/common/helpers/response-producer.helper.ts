import { HttpStatus } from '@nestjs/common';

export interface KafkaResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: number;
    details?: Record<string, any>;
  };
  meta?: {
    timestamp: string;
    responseType?: string;
    pagination?: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
    [key: string]: any;
  };
}

export class ResponseProducerHelper {
  private static sanitizeErrorMessage(error: any): string {
    const response =
      error?.response && typeof error.response === 'object' ? error.response : undefined;
    const payload = response?.data || response || error;

    const firstDetail = Array.isArray(payload?.details) ? payload.details[0] : undefined;
    const issue = firstDetail?.issue;
    const description = firstDetail?.description;
    const providerMessage = payload?.message;

    if (description && issue) {
      return `${description} (${issue})`;
    }

    if (description) {
      return description;
    }

    const message = providerMessage || error?.message || '';

    const knownPatterns: Array<{ pattern: RegExp; message: string }> = [
      {
        pattern: /duplicate key value violates unique constraint/i,
        message: 'El recurso ya existe o ya fue vinculado previamente.',
      },
      {
        pattern: /null value in column .* violates not-null constraint/i,
        message: 'Falta un campo obligatorio.',
      },
      {
        pattern: /violates foreign key constraint/i,
        message: 'No se puede completar la operación porque el recurso relacionado no existe.',
      },
      {
        pattern: /invalid input syntax for type/i,
        message: 'El formato de algunos datos enviados no es válido.',
      },
      {
        pattern: /could not serialize access due to concurrent update/i,
        message:
          'La operación no pudo completarse por un conflicto de concurrencia. Intenta nuevamente.',
      },
      {
        pattern: /(token_not_found|resource_not_found)/i,
        message: 'El token proporcionado no existe o ya no es válido.',
      },
      {
        pattern: /authorization failed|invalid_client|invalid_token/i,
        message: 'No fue posible autenticar la solicitud con PayPal.',
      },
    ];

    for (const rule of knownPatterns) {
      if (rule.pattern.test(String(message))) {
        return rule.message;
      }
    }

    if (typeof message === 'string' && message.trim().length > 0) {
      return (
        message.replace(/\b(UQ|FK|IDX|PK)_[A-Za-z0-9_]+\b/g, '').trim() ||
        'Error interno del servidor'
      );
    }

    return 'Error interno del servidor';
  }

  static success<T>(data: T, meta?: Record<string, any>, responseType?: string): KafkaResponse<T> {
    return {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        ...(responseType ? { responseType } : {}),
        ...meta,
      },
    };
  }

  static error(message: string, code: number = HttpStatus.INTERNAL_SERVER_ERROR): KafkaResponse {
    return {
      success: false,
      error: { message, code },
      meta: { timestamp: new Date().toISOString() },
    };
  }

  static errorWithDetails(
    message: string,
    code: number,
    details: Record<string, any>,
  ): KafkaResponse {
    return {
      success: false,
      error: { message, code, details },
      meta: { timestamp: new Date().toISOString() },
    };
  }

  static paginated<T>(data: T[], total: number, page: number, limit: number): KafkaResponse<T[]> {
    return {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    };
  }

  static handleError(topic: string, error: any, logger?: any): KafkaResponse {
    if (logger) {
      logger.error(`[${topic}] Failed: ${error?.message || 'Unknown error'}`);
    }

    const isDuplicateKeyError =
      error?.code === '23505' ||
      error?.driverError?.code === '23505' ||
      /duplicate key value violates unique constraint/i.test(error?.message || '');

    if (isDuplicateKeyError) {
      return {
        success: false,
        error: {
          message: 'El recurso ya existe o ya fue vinculado previamente.',
          code: HttpStatus.CONFLICT,
        },
        meta: { timestamp: new Date().toISOString() },
      };
    }

    const statusMap: Record<string, number> = {
      UnauthorizedException: HttpStatus.UNAUTHORIZED,
      NotFoundException: HttpStatus.NOT_FOUND,
      ConflictException: HttpStatus.CONFLICT,
      BadRequestException: HttpStatus.BAD_REQUEST,
      ForbiddenException: HttpStatus.FORBIDDEN,
    };

    const code =
      error.status || statusMap[error.constructor?.name] || HttpStatus.INTERNAL_SERVER_ERROR;

    const message = this.sanitizeErrorMessage(error);

    return {
      success: false,
      error: { message, code },
      meta: { timestamp: new Date().toISOString() },
    };
  }
}
