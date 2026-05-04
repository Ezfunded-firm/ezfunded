import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RuleSetDoc } from './rules.types';

@Injectable()
export class RulesService {
  constructor(private prisma: PrismaService) {}

  list() { return this.prisma.ruleSet.findMany({ orderBy: [{ name: 'asc' }, { version: 'desc' }] }); }
  byId(id: string) { return this.prisma.ruleSet.findUnique({ where: { id } }); }
  byName(name: string) { return this.prisma.ruleSet.findFirst({ where: { name, active: true }, orderBy: { version: 'desc' } }); }

  async create(name: string, doc: RuleSetDoc, createdById?: string) {
    const last = await this.prisma.ruleSet.findFirst({ where: { name }, orderBy: { version: 'desc' } });
    return this.prisma.ruleSet.create({
      data: { name, version: (last?.version ?? 0) + 1, rules: doc as any, active: false, createdById },
    });
  }

  async activate(id: string) {
    const target = await this.prisma.ruleSet.findUnique({ where: { id } });
    if (!target) throw new NotFoundException();
    return this.prisma.$transaction([
      this.prisma.ruleSet.updateMany({ where: { name: target.name }, data: { active: false } }),
      this.prisma.ruleSet.update({ where: { id }, data: { active: true } }),
    ]).then(([, r]) => r);
  }

  async update(id: string, doc: RuleSetDoc) {
    const existing = await this.prisma.ruleSet.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    if (existing.active) {
      // never edit an active version; create a new revision instead
      return this.create(existing.name, doc);
    }
    return this.prisma.ruleSet.update({ where: { id }, data: { rules: doc as any } });
  }

  async remove(id: string) {
    const existing = await this.prisma.ruleSet.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    if (existing.active) throw new Error('cannot delete the active rule set');
    return this.prisma.ruleSet.delete({ where: { id } });
  }
}
