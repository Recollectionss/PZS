import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Reflector } from '@nestjs/core';
import { UserJwtDataDto } from '../../dto/user-jwt-data.dto';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest();
    const user = request.user as UserJwtDataDto;

    if (!user) throw new ForbiddenException('Unauthorized access');

    if (requiredRoles && !requiredRoles.includes(user.userType)) {
      throw new ForbiddenException('Access denied');
    }
    return true;
  }
}
