import * as fs from 'fs';
import * as path from 'path';
import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, Req,
  UseGuards, UseInterceptors, UploadedFile, BadRequestException, HttpException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { HrService } from './hr.service';
import { CreateHrJobDto } from './dto/create-hr-job.dto';
import { UpdateHrJobDto } from './dto/update-hr-job.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

const AVATAR_DIR = path.join(process.cwd(), 'uploads', 'avatars');
if (!fs.existsSync(AVATAR_DIR)) fs.mkdirSync(AVATAR_DIR, { recursive: true });

const avatarStorage = diskStorage({
  destination: (_req, _file, cb) => cb(null, AVATAR_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  },
});

type ReqUserFull = { user?: { sub?: string; email?: string; role?: string } };

@ApiTags('hr')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('hr','admin')
@Controller('hr')
export class HrController {
  constructor(private readonly service: HrService) {}

  // KPI
  @Get('metrics') metrics() { return this.service.metrics(); }

  // Rapports
  @Get('reports') reports(@Req() req: ReqUserFull) { return this.service.reports(req.user); }

  // JOBS
  @Get('jobs') listJobs(@Req() req: ReqUserFull, @Query('q') q?: string) {
    return this.service.listJobs(req.user, q);
  }
  @Post('jobs') createJob(@Req() req: ReqUserFull, @Body() dto: CreateHrJobDto) {
    return this.service.createJob(req.user, dto);
  }
  @Patch('jobs/:id') updateJob(
    @Req() req: ReqUserFull, @Param('id') id: string, @Body() dto: UpdateHrJobDto
  ) {
    return this.service.updateJob(req.user, id, dto);
  }
  @Delete('jobs/:id') deleteJob(@Req() req: ReqUserFull, @Param('id') id: string) {
    return this.service.deleteJob(req.user, id);
  }

  // APPLICATIONS
  @Get('applications')
  listApplications(@Req() req: ReqUserFull, @Query('q') q?: string, @Query('status') status?: string) {
    return this.service.listApplications(req.user, q, status);
  }

  @Patch('applications/:id/status')
  setAppStatus(@Req() req: ReqUserFull, @Param('id') id: string, @Body() dto: UpdateApplicationStatusDto) {
    return this.service.setApplicationStatus(req.user, id, dto);
  }

  @Post('applications/:id/hire')
  hire(@Req() req: ReqUserFull, @Param('id') id: string) {
    return this.service.hireFromApplication(req.user, id, true);
  }

  // EMPLOYEES
  @Get('employees')
  listEmployees(@Req() req: ReqUserFull, @Query('q') q?: string) {
    return this.service.listEmployees(req.user, q);
  }

  @Post('employees')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar', { storage: avatarStorage }))
  async createEmployee(
    @Req() req: ReqUserFull,
    @Body() dto: CreateEmployeeDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    try {
      return await this.service.createEmployee(req.user, dto, file?.filename);
    } catch (e: any) {
      if (e instanceof HttpException) throw e; // ne pas écraser 4xx/5xx utiles
      throw new BadRequestException(e?.message || 'Failed to create employee');
    }
  }
  @Get('employees/:id')
  readEmployee(@Req() req: ReqUserFull, @Param('id') id: string) {
    return this.service.readEmployee(req.user, id);
  }
  @Patch('employees/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar', { storage: avatarStorage }))
  async updateEmployee(
    @Req() req: ReqUserFull,
    @Param('id') id: string,
    @Body() dto: UpdateEmployeeDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    try {
      return await this.service.updateEmployee(req.user, id, dto, file?.filename);
    } catch (e: any) {
      if (e instanceof HttpException) throw e; // conserve Forbidden/NotFound, etc.
      throw new BadRequestException(e?.message || 'Failed to update employee');
    }
  }

  @Delete('employees/:id')
  deleteEmployee(@Req() req: ReqUserFull, @Param('id') id: string) {
    return this.service.deleteEmployee(req.user, id);
  }
  // EVENTS
@Get('events')
listEvents(@Req() req: ReqUserFull, @Query('month') month?: string) {
  return this.service.listEvents(req.user, month);
}
@Post('events')
createEvent(@Req() req: ReqUserFull, @Body() dto: CreateEventDto) {
  return this.service.createEvent(req.user, dto);
}
@Patch('events/:id')
updateEvent(@Req() req: ReqUserFull, @Param('id') id: string, @Body() dto: UpdateEventDto) {
  return this.service.updateEvent(req.user, id, dto);
}
@Delete('events/:id')
deleteEvent(@Req() req: ReqUserFull, @Param('id') id: string) {
  return this.service.deleteEvent(req.user, id);
}

}
