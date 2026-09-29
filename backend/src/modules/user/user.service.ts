import { Inject, Injectable } from '@nestjs/common';
import {
  USER_ENTITY_REPOSITORY,
  UserProfileType,
} from '../../shared/constants/constants';
import { UserEntity } from './entity/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserJwtDataDto } from '../../shared/dto/user-jwt-data.dto';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_ENTITY_REPOSITORY)
    private readonly userEntityRepository: typeof UserEntity,
  ) {}

  async create(data: CreateUserDto): Promise<UserEntity> {
    return this.userEntityRepository.create({
      ...data,
      userType: UserProfileType.USER,
    });
  }

  async getById(id: string): Promise<UserEntity> {
    return this.userEntityRepository.findByPk(id);
  }
  async getByEmail(email: string): Promise<UserEntity> {
    return this.userEntityRepository.findOne({
      where: { email },
    });
  }

  async getInfoAboutUser(data: UserJwtDataDto) {
    return this.userEntityRepository.findByPk(data.sub);
  }
}
