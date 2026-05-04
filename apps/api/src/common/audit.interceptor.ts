import { CallHandler, ExecutionContext, Injectable, NestInterceptor, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { tap } from 'rxjs';
import { PrismaService } from '../modules/prisma/prisma.service';

export const AUDIT_KEY = 'audit:action';
export const Audit = (action: string) => SetMetadata(AUDIT_KEY, action);

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector, private prisma: PrismaService) {}

  intercept(ctx: ExecutionContext, next: CallHandler) {
    const action = this.reflector.get<string>(AUDIT_KEY, ctx.getHandler());
    if (!action) return next.handle();
    const req = ctx.switchToHttp().getRequest();
    const actor = req.admin?.id ?? req.user?.id;
    const actorKind = req.admin ? 'ADMIN' : req.user ? 'USER' : 'SYSTEM';
    const ip = req.ip;
    return next.handle().pipe(
      tap({
        next: (res) => {
          const targetId = req.params?.id ?? res?.id;
          this.prisma.auditLog.create({
            data: { actorId: actor, actorKind, action, targetType: action.split('.')[0], targetId, ip, payload: req.body ? sanitize(req.body) : undefined },
          }).catch(() => {});
        },
      }),
    );
  }
}

function sanitize(v: any) {
  if (!v) return v;
  const clone = { ...v };
  for (const k of Object.keys(clone)) if (/password|secret|token|otp|code|signature/i.test(k)) clone[k] = '***';
  return clone;
}
