import { ConfigType } from '@nestjs/config';
import { Sequelize } from 'sequelize-typescript';
import { POSTGRES, SEQUELIZE } from '../../shared/constants/constants';
import postgresConfig from '../../config/postgres.config';
import appConfig from '../../config/app.config';
import { UserEntity } from '../user/entity/user.entity';
import { GameEntity } from '../game/enitity/game.entity';
import { LibraryEntity } from '../library/entity/library.entity';

export const postgresProviders = [
  {
    provide: SEQUELIZE,
    inject: [postgresConfig.KEY, appConfig.KEY],
    useFactory: async (
      postgresConf: ConfigType<typeof postgresConfig>,
      appConf: ConfigType<typeof appConfig>,
    ) => {
      const sequelize = new Sequelize({
        logging: appConf.node_env === 'development' ? console.log : false,
        dialect: POSTGRES,
        host: postgresConf.host,
        port: postgresConf.port,
        database: postgresConf.db,
        username: postgresConf.user,
        password: postgresConf.pass,
      });
      sequelize.addModels([UserEntity, GameEntity, LibraryEntity]);

      if (appConf.node_env === 'testing') {
        await sequelize.sync({ force: true });
      }
      return sequelize;
    },
  },
];
