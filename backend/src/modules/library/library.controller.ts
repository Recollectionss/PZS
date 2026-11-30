import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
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
import { UpdateLibraryDto } from './dto/update_library.dto';
import { CreateLibraryDto } from './dto/create_library.dto';

@Controller('library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER, UserProfileType.ADMIN)
  @Get()
  async get(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @UserData() userData: UserJwtDataDto,
  ) {
    return this.libraryService.get(page, limit, userData);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER, UserProfileType.ADMIN)
  @Post()
  async addRecord(
    @UserData() userData: UserJwtDataDto,
    @Body() data: CreateLibraryDto,
  ) {
    return this.libraryService.addRecord(userData, data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER, UserProfileType.ADMIN)
  @Patch()
  async update(
    @UserData() userData: UserJwtDataDto,
    @Body() data: UpdateLibraryDto,
  ) {
    return this.libraryService.update(userData, data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.USER, UserProfileType.ADMIN)
  @Delete(':id')
  async delete(
    @Param('id', ParseUUIDPipe) id: string,
    @UserData() userData: UserJwtDataDto,
  ) {
    return this.libraryService.delete(id, userData);
  }
}
