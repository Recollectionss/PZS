import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { UserProfileType } from '../../constants/constants';

describe('RolesGuard', () => {
  const makeContext = (user?: { userType: UserProfileType }) =>
    ({
      getHandler: () => undefined,
      getClass: () => undefined,
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    }) as unknown as ExecutionContext;

  const makeGuard = (roles?: string[]) => {
    const reflector = new Reflector();
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(roles);
    return new RolesGuard(reflector);
  };

  it('allows a user with a required role', () => {
    const guard = makeGuard([UserProfileType.ADMIN]);
    expect(
      guard.canActivate(makeContext({ userType: UserProfileType.ADMIN })),
    ).toBe(true);
  });

  it('denies a user without a required role', () => {
    const guard = makeGuard([UserProfileType.ADMIN]);
    expect(() =>
      guard.canActivate(makeContext({ userType: UserProfileType.USER })),
    ).toThrow(ForbiddenException);
  });

  it('denies a request without a user', () => {
    const guard = makeGuard([UserProfileType.USER]);
    expect(() => guard.canActivate(makeContext())).toThrow(ForbiddenException);
  });

  it('allows any authenticated user when no roles are set', () => {
    const guard = makeGuard(undefined);
    expect(
      guard.canActivate(makeContext({ userType: UserProfileType.USER })),
    ).toBe(true);
  });
});
