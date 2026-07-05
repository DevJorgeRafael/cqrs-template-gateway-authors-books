import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { KAFKA_CLIENT } from './constants/kafka.constants';
import { KafkaBridgeService } from './services/kafka-bridge.service';
import { LoggerService } from './services/logger.service';
import { CommonService } from './services/common.service';

@Module({
    imports: [
        ClientsModule.registerAsync([
            {
                name: KAFKA_CLIENT,
                imports: [ConfigModule],
                inject: [ConfigService],
                useFactory: (configService: ConfigService) => {
                    const brokers = configService.get<string>('URL_BROKER', 'localhost:9092')
                        .split(',')
                        .map((broker) => broker.trim())
                        .filter(Boolean);

                    // 1. Extraemos los valores a variables para fijar su tipo en TypeScript
                    const kfUsername = configService.get<string>('KFUSERNAME');
                    const kfPassword = configService.get<string>('KFPASSWORD');

                    return {
                        transport: Transport.KAFKA,
                        options: {
                            client: {
                                clientId: configService.get<string>('CLIENT_ID_KAFKA', 'apigateway-bo-ut'),
                                brokers,
                                requestTimeout: Number(configService.get<string | number>('KAFKA_REQUEST_TIMEOUT', 30000)),
                                connectionTimeout: Number(configService.get<string | number>('KAFKA_CONNECTION_TIMEOUT', 10000)),

                                // 2. Evaluamos las variables en caché. TypeScript ahora confía en que no son undefined.
                                ...(kfUsername && kfPassword
                                    ? {
                                        ssl: false,
                                        sasl: {
                                            mechanism: 'plain' as const, // Garantiza compatibilidad con SASLOptions
                                            username: kfUsername,
                                            password: kfPassword,
                                        },
                                    }
                                    : { ssl: false }),
                            },
                            consumer: {
                                groupId: `${configService.get<string>('GROUP_ID_KAFKA', 'apigateway-bo-ut-consumer')}-${Date.now()}`,
                            },
                        },
                    };
                },
            },
        ]),
    ],
    providers: [LoggerService, KafkaBridgeService, CommonService],
    exports: [LoggerService, KafkaBridgeService, CommonService],
})
export class CommonModule { }