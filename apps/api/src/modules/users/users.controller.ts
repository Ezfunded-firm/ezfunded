import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { Request } from 'express';
import { UsersService } from './users.service';

class UpdateProfileDto {
  @IsOptional() @IsString() fullName?: string;
  @IsOptional() @IsString() handle?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() state?: string;
  @IsOptional() @IsString() pincode?: string;
  @IsOptional() @Type(() => Date) dob?: Date;
}

@UseGuards(AuthGuard('jwt'))
@Controller('me')
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  async me(@Req() req: Request) {
    const u = (req.user as { id: string }).id;
    return this.users.findById(u);
  }

  @Patch('profile')
  updateProfile(@Req() req: Request, @Body() dto: UpdateProfileDto) {
    const u = (req.user as { id: string }).id;
    return this.users.updateProfile(u, dto);
  }
}
