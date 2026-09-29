import { Module } from '@nestjs/common';
import { postgresProviders } from './postgres.providers';
import { ConfigModule } from '@nestjs/config';
import postgresConfig from '../../config/postgres.config';
import appConfig from '../../config/app.config';

@Module({
  providers: [...postgresProviders],
  exports: [...postgresProviders],
  imports: [ConfigModule.forRoot({ load: [postgresConfig, appConfig] })],
})
export class PostgresModule {}
