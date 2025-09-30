import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AdminService } from './admin.service';
import { AdminCreateUserDto, AdminUpdateUserDto } from './dto/admin-user.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
@Controller('admin')
export class AdminController {
  constructor(private service: AdminService) {}

  // ---- METRICS ----
  @Get('metrics')
  metrics() {
    return this.service.metrics();
  }

  // ---- USERS ----
  @Get('users')
  listUsers(
    @Query('q') q?: string,
    @Query('role') role?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listUsers(q, role, Number(page), Number(limit));
  }

  @Post('users')
  createUser(@Body() dto: AdminCreateUserDto) {
    return this.service.createUser(dto);
  }

  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() dto: AdminUpdateUserDto) {
    return this.service.updateUser(id, dto);
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.service.deleteUser(id);
  }

  // ---- JOBS back-office (évite les 404 /admin/jobs) ----
  @Get('jobs')
  listJobs(
    @Query('q') q?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.listJobs(q, Number(page), Number(limit));
  }

  @Get('jobs/:id')
  getJob(@Param('id') id: string) {
    return this.service.getJob(id);
  }

  @Patch('jobs/:id')
  updateJob(@Param('id') id: string, @Body() dto: any) {
    return this.service.updateJob(id, dto);
  }

  @Delete('jobs/:id')
  deleteJob(@Param('id') id: string) {
    return this.service.deleteJob(id);
  }

  // ---- CHARTS ----
  @Get('charts/jobs/daily')
  jobsDaily(@Query('days') days?: string) {
    return this.service.chartsJobsDaily(Number(days || 90));
  }

  @Get('charts/applications/daily')
  appsDaily(@Query('days') days?: string) {
    return this.service.chartsApplicationsDaily(Number(days || 90));
  }
}
