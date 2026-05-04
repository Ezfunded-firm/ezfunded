import { Controller, Get } from '@nestjs/common';
import { AnnouncementsService } from './announcements.service';

@Controller('announcements')
export class AnnouncementsController {
  constructor(private a: AnnouncementsService) {}
  @Get() active() { return this.a.active(); }
}
