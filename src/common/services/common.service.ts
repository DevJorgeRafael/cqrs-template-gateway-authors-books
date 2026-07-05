import { Inject, Injectable, Logger, OnApplicationShutdown, OnModuleInit, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientKafka } from '@nestjs/microservices';
import { KAFKA_CLIENT } from '../constants/kafka.constants';
import { KafkaBridgeService } from './kafka-bridge.service';
import { TOPICS_AUTHORS_BOOKS } from '../../microservices/authors-books/shared/utils/topics.util';

@Injectable()
export class CommonService implements OnModuleInit, OnApplicationShutdown {
    private readonly responseTopics = [
        ...Object.values(TOPICS_AUTHORS_BOOKS),
    ];
    private readonly logger = new Logger(CommonService.name);
    private connectPromise?: Promise<unknown>;

    constructor(
        @Inject(KAFKA_CLIENT) private readonly client: ClientKafka,
        private readonly kafkaBridgeService: KafkaBridgeService,
        private readonly configService: ConfigService,
    ) { }

    async onModuleInit(): Promise<void> {
        for (const topic of this.responseTopics) {
            this.client.subscribeToResponseOf(topic);
        }

        const requestTimeout = Number(this.configService.get<string | number>('KAFKA_REQUEST_TIMEOUT', 30000));
        const connectionTimeout = Number(this.configService.get<string | number>('KAFKA_CONNECTION_TIMEOUT', 10000));

        this.logger.log(
            `Kafka configured with requestTimeout=${requestTimeout}ms and connectionTimeout=${connectionTimeout}ms`,
        );
    }

    async onApplicationShutdown(): Promise<void> {
        await this.client.close();
    }

    async request<T>(
        topic: string,
        payload: any,
        optionsOrRetries?: number | { retries?: number; defaultStatus?: HttpStatus }
    ): Promise<T> {
        let retries = 2;
        let defaultStatus = HttpStatus.OK;

        if (typeof optionsOrRetries === 'number') {
            retries = optionsOrRetries;
        } else if (optionsOrRetries) {
            retries = optionsOrRetries.retries ?? 2;
            defaultStatus = optionsOrRetries.defaultStatus ?? HttpStatus.OK;
        }

        return this.kafkaBridgeService.send<T>(topic, payload, { retries, defaultStatus });
    }

    async emit(topic: string, payload: any): Promise<void> {
        await this.kafkaBridgeService.emit(topic, payload);
    }
}