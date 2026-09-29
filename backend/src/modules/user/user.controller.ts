import { Controller, Get, UseGuards } from '@nestjs/common';
import { UserService } from './user.service';
import { JwtGuard } from '../../shared/guard/jwt.guard';
import { UserJwtDataDto } from '../../shared/dto/user-jwt-data.dto';
import { UserData } from '../../shared/decorators/user-data.decorator';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtGuard)
  @Get('/me')
  async infoAboutUser(@UserData() data: UserJwtDataDto) {
    return this.userService.getInfoAboutUser(data);
  }
}
