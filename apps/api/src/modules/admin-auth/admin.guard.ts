import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AdminAuthService } from './admin-auth.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private auth: AdminAuthService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const tok = req.cookies?.admin_access ?? req.headers?.authorization?.replace(/^Bearer\s+/i, '');
    if (!tok) throw new UnauthorizedException('no admin token');
    try {
      const payload = await this.auth.verifyAccess(tok);
      req.admin = { id: payload.sub, email: payload.email, permissions: payload.perms };
      return true;
    } catch {
      throw new UnauthorizedException('invalid admin token');
    }
  }
}
