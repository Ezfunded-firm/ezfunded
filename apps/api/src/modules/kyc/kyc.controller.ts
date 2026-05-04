import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsOptional, IsString, Length, Matches } from 'class-validator';
import { Request } from 'express';
import { KycService } from './kyc.service';

class PanDto { @Matches(/^[A-Z]{5}\d{4}[A-Z]$/) panNumber!: string; @IsString() panName!: string; }
class AadhaarDto { @Matches(/^\d{12}$/) aadhaarNumber!: string; }
class SelfieDto { @IsString() s3Key!: string; @IsOptional() livenessScore?: number; }
class AddressDto { @IsString() s3Key!: string; @IsString() type!: string; }
class BankDto { @Matches(/^\d{8,20}$/) accountNumber!: string; @Matches(/^[A-Z]{4}0\w{6}$/) ifsc!: string; @IsString() holderName!: string; }

@UseGuards(AuthGuard('jwt'))
@Controller('kyc')
export class KycController {
  constructor(private kyc: KycService) {}

  private uid = (req: Request) => (req.user as { id: string }).id;

  @Get() get(@Req() r: Request) { return this.kyc.get(this.uid(r)); }
  @Post('pan') pan(@Req() r: Request, @Body() d: PanDto) { return this.kyc.submitPan(this.uid(r), d.panNumber, d.panName); }
  @Post('aadhaar') aadhaar(@Req() r: Request, @Body() d: AadhaarDto) { return this.kyc.submitAadhaar(this.uid(r), d.aadhaarNumber); }
  @Post('selfie') selfie(@Req() r: Request, @Body() d: SelfieDto) { return this.kyc.submitSelfie(this.uid(r), d.s3Key, d.livenessScore); }
  @Post('address') address(@Req() r: Request, @Body() d: AddressDto) { return this.kyc.submitAddress(this.uid(r), d.s3Key, d.type); }
  @Post('bank') bank(@Req() r: Request, @Body() d: BankDto) { return this.kyc.submitBank(this.uid(r), d.accountNumber, d.ifsc, d.holderName); }
  @Post('submit') submit(@Req() r: Request) { return this.kyc.submitForReview(this.uid(r)); }
}
