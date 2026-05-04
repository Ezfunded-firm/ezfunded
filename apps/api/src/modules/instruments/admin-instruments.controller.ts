import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString } from 'class-validator';
import { InstrumentsService } from './instruments.service';
import { AdminGuard } from '../admin-auth/admin.guard';
import { AdminRbacGuard, RequirePermissions } from '../../common/rbac.guard';
import { PERMISSIONS } from '../../common/permissions';
import { PaginationDto } from '../../common/pagination.dto';
import { Audit } from '../../common/audit.interceptor';

class UpsertInstrumentDto {
  @IsString() token!: string;
  @IsString() symbol!: string;
  @IsOptional() @IsString() name?: string;
  @IsString() exchange!: string;
  @IsString() segment!: string;
  @IsString() instrumentType!: string;
  @IsInt() lotSize!: number;
  @IsNumber() tickSize!: number;
  @IsOptional() @Type(() => Date) expiry?: Date;
  @IsOptional() @IsNumber() strike?: number;
  @IsOptional() @IsString() optionType?: string;
  @IsOptional() @IsBoolean() whitelisted?: boolean;
}

class BulkUpsertDto { @IsArray() items!: UpsertInstrumentDto[]; }
class WhitelistDto { @IsBoolean() whitelisted!: boolean; }

@UseGuards(AdminGuard, AdminRbacGuard)
@Controller('admin/instruments')
export class AdminInstrumentsController {
  constructor(private inst: InstrumentsService) {}

  @Get() @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  list(
    @Query() p: PaginationDto,
    @Query('exchange') exchange?: string,
    @Query('segment') segment?: string,
    @Query('whitelisted') whitelisted?: string,
  ) {
    const wl = whitelisted === 'true' ? true : whitelisted === 'false' ? false : undefined;
    return this.inst.search(p, { exchange, segment, whitelisted: wl });
  }

  @Post() @Audit('instruments.upsert') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  upsert(@Body() dto: UpsertInstrumentDto) { return this.inst.upsert(dto); }

  @Post('bulk') @Audit('instruments.bulkUpsert') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  bulk(@Body() dto: BulkUpsertDto) { return this.inst.bulkUpsert(dto.items); }

  @Patch(':token/whitelist') @Audit('instruments.whitelist') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  whitelist(@Param('token') token: string, @Body() dto: WhitelistDto) { return this.inst.setWhitelisted(token, dto.whitelisted); }

  @Delete(':token') @Audit('instruments.delete') @RequirePermissions(PERMISSIONS.INSTRUMENTS_WRITE)
  remove(@Param('token') token: string) { return this.inst.remove(token); }
}
