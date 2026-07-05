import { Inject, Injectable, HttpStatus } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, timeout } from 'rxjs';
import { LoggerService } from './logger.service';
import { KAFKA_CLIENT } from '../constants/kafka.constants';
import {
  KafkaResponse,
  ResponseConsumerHelper,
} from '../helpers/response-consumer.helper';

@Injectable()
export class KafkaBridgeService {
  private connectPromise?: Promise<unknown>;

  constructor(
    @Inject(KAFKA_CLIENT) private readonly client: ClientKafka,
    private readonly configService: ConfigService,
    private readonly logger: LoggerService,
  ) {}

  private async ensureConnected(): Promise<void> {
    if (!this.connectPromise) {
      this.connectPromise = this.client.connect()
        .then(() => undefined)
        .catch((error) => {
          this.logger.warn(`Kafka connection could not be established: ${(error as Error).message}`);
          throw error;
        })
        .finally(() => {
          this.connectPromise = undefined;
        });
    }
    await this.connectPromise;
  }

  private async runWithRetry<T>(operation: () => Promise<T>, retries: number): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        if (attempt === retries) {
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 200 * (attempt + 1)));
      }
    }
    throw lastError;
  }

  async send<T>(
    topic: string,
    payload: any,
    options: { retries?: number; timeout?: number; defaultStatus?: HttpStatus } = {},
  ): Promise<any> {
    const {
      retries = 2,
      timeout: ms = Number(this.configService.get<string | number>('KAFKA_REQUEST_TIMEOUT', 30000)),
      defaultStatus = HttpStatus.OK,
    } = options;

    await this.ensureConnected();

    return this.runWithRetry(async () => {
      this.logger.log(`[${topic}] Request: ${JSON.stringify(payload)}`);
      try {
        const result = await firstValueFrom(
          this.client.send<KafkaResponse<T>>(topic, payload).pipe(timeout(ms)),
        );

        return ResponseConsumerHelper.handleResponse(
          topic,
          result,
          this.logger,
          defaultStatus,
        );
      } catch (error) {
        ResponseConsumerHelper.handleError(topic, error, this.logger);
      }
    }, retries);
  }

  async emit(topic: string, payload: any): Promise<void> {
    await this.ensureConnected();
    this.logger.log(`[${topic}] Emit: ${JSON.stringify(payload)}`);
    this.client.emit(topic, payload);
  }
}
