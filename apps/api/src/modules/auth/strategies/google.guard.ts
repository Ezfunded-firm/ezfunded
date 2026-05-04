import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Response } from 'express';
import { isGoogleEnabled } from './google.strategy';

/**
 * Wraps the Google AuthGuard so that, when GOOGLE_CLIENT_ID is not configured,
 * the user is redirected back to the web login with `?error=google_not_configured`
 * instead of receiving a confusing 500.
 */
@Injectable()
export class GoogleEnabledGuard extends AuthGuard('google') implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!isGoogleEnabled()) {
      const res = context.switchToHttp().getResponse<Response>();
      const web = process.env.WEB_ORIGIN ?? 'http://localhost:3000';
      res.redirect(`${web}/login?error=google_not_configured`);
      return false;
    }
    return (await super.canActivate(context)) as boolean;
  }
}
