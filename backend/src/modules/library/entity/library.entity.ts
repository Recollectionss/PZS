import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';
import { LibraryStatus } from '../../../shared/constants/constants';
import { GameEntity } from '../../game/enitity/game.entity';
import { UserEntity } from '../../user/entity/user.entity';

@Table({ tableName: 'library_entity' })
export class LibraryEntity extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    unique: true,
    allowNull: false,
  })
  id: string;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @BelongsTo(() => UserEntity)
  user: UserEntity;

  @ForeignKey(() => GameEntity)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  gameId: string;

  @BelongsTo(() => GameEntity)
  game: GameEntity;

  @Column({
    type: DataType.ENUM(...Object.values(LibraryStatus)),
    allowNull: false,
  })
  status: LibraryStatus;
}
