import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggerService } from './common/services/logger.service';

async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    console.clear();
  }
  const logger = new LoggerService();
  const app = await NestFactory.create(AppModule, {
    logger,
  });
  const configService = app.get(ConfigService);
  const corsOrigins = configService.get<string>('CORS_ORIGINS');
  const origin = corsOrigins
    ? corsOrigins.split(',').map((o) => o.trim())
    : true;

  app.enableCors({
    origin,
    credentials: true,
  });

  app.setGlobalPrefix('api/v1');

  const swaggerConfig = new DocumentBuilder()
    .setTitle('API Gateway BO UT')
    .setDescription(
      '**API Gateway for Backoffice (BO) UTransfer (UT)**\n\n' +
      '### Standards & Conventions:\n' +
      '- **Payload Format**: 100% `camelCase` for all request/response parameters.\n' +
      '- **Base Path**: All endpoint routes are prefixed with `/api/v1`.\n' +
      '- **Authentication**: JWT-based cookie mechanism using secure `HttpOnly` cookies.'
    )
    .setVersion('1.0')
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument, {
    useGlobalPrefix: true,
  });

  const port = Number(configService.get<string | number>('PORT', 3000));
  const host = configService.get<string>('HOST', '0.0.0.0');

  logger.log(`Swagger route configured at http://localhost:${port}/api/v1/docs`, 'Bootstrap');

  await app.init();
  await app.listen(port, host);

  logger.log(`Swagger available at http://localhost:${port}/api/v1/docs`, 'Bootstrap');
}
bootstrap();
