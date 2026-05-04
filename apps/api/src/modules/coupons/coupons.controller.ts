import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsInt, IsString, Min } from 'class-validator';
import { CouponsService } from './coupons.service';

class ValidateDto {
  @IsString() code!: string;
  @IsString() planCode!: string;
  @IsInt() @Min(1) amountInr!: number;
}

@UseGuards(AuthGuard('jwt'))
@Controller('coupons')
export class CouponsController {
  constructor(private coupons: CouponsService) {}

  @Post('validate')
  validate(@Body() dto: ValidateDto) { return this.coupons.validate(dto.code, dto.planCode, dto.amountInr); }
}
