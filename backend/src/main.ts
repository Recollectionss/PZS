import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService, ConfigType } from '@nestjs/config';
import postgresConfig from './config/postgres.config';
import appConfig from './config/app.config';
import { postgresTestConnection } from './modules/postgres/postgres.test.connection';
import { join } from 'node:path';

async function bootstrap() {
  const httpApp = await NestFactory.create(AppModule);
  httpApp.useGlobalPipes(new ValidationPipe());

  const config = new DocumentBuilder()
    .setTitle('web-labs-backend-dev')
    .setDescription('')
    .addBearerAuth()
    .setVersion('0.0.1')
    .build();

  const document = SwaggerModule.createDocument(httpApp, config);
  SwaggerModule.setup('api', httpApp, document);

  const configService = httpApp.get(ConfigService);

  const postgresConf: ConfigType<typeof postgresConfig> =
    configService.get('postgres');
  const appConf: ConfigType<typeof appConfig> = configService.get('app');

  if (!postgresConf || !appConf) {
    throw new Error('Missing configuration values');
  }

  const httpAdapter = httpApp.getHttpAdapter();
  const expressApp = httpAdapter.getInstance();

  expressApp.setBaseViewsDir(join(process.cwd(), 'views'));
  expressApp.setViewEngine('hbs');

  // httpApp.enableCors({
  //   origin: 'http://frontend-dev:5011',
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  //   allowedHeaders: 'Content-Type, Accept, Authorization',
  //   credentials: true,
  //   preflightContinue: false,
  //   optionsSuccessStatus: 204,
  // });

  await httpApp.listen(appConf.http_port, '0.0.0.0', () =>
    console.log(`Server running on port ${appConf.http_port}`),
  );

  await postgresTestConnection(postgresConf, appConf);
}
bootstrap();
