import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LibraryService } from './library.service';
import { JwtGuard } from '../../shared/guard/jwt.guard';
import { RolesGuard } from '../../shared/guard/roles/roles.guard';
import { Roles } from '../../shared/decorators/roles/roles.decorator';
import { UserProfileType } from '../../shared/constants/constants';
import { UserJwtDataDto } from '../../shared/dto/user-jwt-data.dto';
import { UserData } from '../../shared/decorators/user-data.decorator';
import { LibraryDto } from './dto/library.dto';
import { UpdateLibraryDto } from './dto/update_library.dto';
import {CreateLibraryDto} from "./dto/create_library.dto";

@Controller('library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER)
  @Get()
  async get(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @UserData() userData: UserJwtDataDto,
  ) {
    return this.libraryService.get(page, limit, userData);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER)
  @Post()
  async addRecord(
    @UserData() userData: UserJwtDataDto,
    @Body() data: CreateLibraryDto,
  ) {
    return this.libraryService.addRecord(userData, data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER)
  @Patch()
  async update(
    @UserData() userData: UserJwtDataDto,
    @Body() data: UpdateLibraryDto,
  ) {
    return this.libraryService.update(userData, data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER)
  @Delete(':id')
  async delete(@Param('id') id: string, @UserData() userData: UserJwtDataDto) {
    return this.libraryService.delete(id, userData);
  }
}
