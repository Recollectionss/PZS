import { Column, DataType, Model, Table } from 'sequelize-typescript';
import { UserProfileType } from '../../../shared/constants/constants';

@Table({ tableName: 'user_entity' })
export class UserEntity extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
    allowNull: false,
    unique: true,
  })
  id: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  password: string;

  @Column({
    type: DataType.STRING,
    unique: true,
    allowNull: true,
  })
  googleId: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserProfileType)),
    allowNull: false,
  })
  userType: UserProfileType;
}
