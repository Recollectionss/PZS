import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  GOOGLE_CLIENT_FRONTEND,
  GOOGLE_CLIENT_WEB,
} from '../../../../shared/constants/constants';

/**
 * Remembers which client started the Google sign-in (SSR pages or the SPA frontend)
 * in the OAuth `state` parameter, so the callback knows where to send the user back.
 * Only the two known values are accepted - no arbitrary redirect URLs.
 */
@Injectable()
export class GoogleOauthGuard extends AuthGuard('google') {
  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    return {
      state:
        req.query?.client === GOOGLE_CLIENT_FRONTEND
          ? GOOGLE_CLIENT_FRONTEND
          : GOOGLE_CLIENT_WEB,
    };
  }
}
