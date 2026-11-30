import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './modules/app.module';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService, ConfigType } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import appConfig from './config/app.config';
import { postgresTestConnection } from './modules/postgres/postgres.test.connection';
import { join } from 'node:path';
import { SEQUELIZE } from './shared/constants/constants';

async function bootstrap() {
  const httpApp = await NestFactory.create<NestExpressApplication>(AppModule);
  httpApp.use(cookieParser());
  // REST API lives under /api, SSR pages (/, /games, /auth/login) stay at the root
  httpApp.setGlobalPrefix('api', {
    exclude: [
      { path: '/', method: RequestMethod.GET },
      { path: 'games', method: RequestMethod.GET },
      { path: 'auth/login', method: RequestMethod.GET },
      { path: 'cabinet', method: RequestMethod.GET },
    ],
  });
  httpApp.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true }),
  );

  const config = new DocumentBuilder()
    .setTitle('web-labs-backend-dev')
    .setDescription('')
    .addBearerAuth()
    .setVersion('0.0.1')
    .build();

  const document = SwaggerModule.createDocument(httpApp, config);
  SwaggerModule.setup('api/docs', httpApp, document);

  const configService = httpApp.get(ConfigService);
  const appConf: ConfigType<typeof appConfig> = configService.get('app');

  if (!appConf) {
    throw new Error('Missing configuration values');
  }

  httpApp.setBaseViewsDir(join(process.cwd(), 'views'));
  httpApp.setViewEngine('hbs');

  httpApp.enableCors({
    origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5011').split(','),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });

  await httpApp.listen(appConf.http_port, '0.0.0.0', () =>
    console.log(`Server running on port ${appConf.http_port}`),
  );

  await postgresTestConnection(httpApp.get(SEQUELIZE));
}
bootstrap();
