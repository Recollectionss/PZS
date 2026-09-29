import { ConfigType } from '@nestjs/config';
import { Sequelize } from 'sequelize-typescript';
import { POSTGRES, SEQUELIZE } from '../../shared/constants/constants';
import postgresConfig from '../../config/postgres.config';
import appConfig from '../../config/app.config';

export const postgresProviders = [
  {
    provide: SEQUELIZE,
    inject: [postgresConfig.KEY, appConfig.KEY],
    useFactory: async (
      postgresConf: ConfigType<typeof postgresConfig>,
      appConf: ConfigType<typeof appConfig>,
    ) => {
      const sequelize = new Sequelize({
        logging: console.log,
        dialect: POSTGRES,
        host: postgresConf.host,
        port: postgresConf.port,
        database: postgresConf.db,
        username: postgresConf.user,
        password: postgresConf.pass,
      });
      sequelize.addModels([]);

      if (appConf.node_env === 'testing') {
        await sequelize.sync({ force: true });
      }
      return sequelize;
    },
  },
];
