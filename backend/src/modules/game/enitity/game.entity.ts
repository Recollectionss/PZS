import { Column, DataType, HasMany, Model, Table } from 'sequelize-typescript';
import { UUID } from 'sequelize';
import { LibraryEntity } from '../../library/entity/library.entity';

@Table({ tableName: 'game_entity' })
export class GameEntity extends Model {
  @Column({
    type: UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    allowNull: false,
    unique: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  title: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  description: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  releaseDate: Date;

  @HasMany(() => LibraryEntity)
  library: LibraryEntity[];
}
