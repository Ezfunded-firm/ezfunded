import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission } from './permissions';

export const PERM_KEY = 'rbac:permissions';
export const RequirePermissions = (...perms: Permission[]) => SetMetadata(PERM_KEY, perms);

@Injectable()
export class AdminRbacGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission[]>(PERM_KEY, [ctx.getHandler(), ctx.getClass()]) ?? [];
    const req = ctx.switchToHttp().getRequest();
    const admin = req.admin as { permissions: string[] } | undefined;
    if (!admin) throw new UnauthorizedException('admin auth required');
    if (required.length === 0) return true;
    const ok = required.every((p) => admin.permissions.includes(p));
    if (!ok) throw new ForbiddenException(`missing permission: ${required.filter((p) => !admin.permissions.includes(p)).join(', ')}`);
    return true;
  }
}
