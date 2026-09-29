import { GAME_ENTITY_REPOSITORY } from '../../../shared/constants/constants';
import { GameEntity } from './game.entity';

export const GameEntityProviders = [
  {
    provide: GAME_ENTITY_REPOSITORY,
    useValue: GameEntity,
  },
];
