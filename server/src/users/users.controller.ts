import { Controller, Patch, UseGuards, Body, Req, Post, UseInterceptors, UploadedFile, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { UsersService } from './users.service';

const storage = diskStorage({
  destination: './uploads/avatars',
  filename: (_req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random()*1e9) + extname(file.originalname)),
});

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('users')
export class UsersController {
  constructor(private service: UsersService) {}

  private uid(req: any) {
    return req.user?.id ?? req.user?.userId ?? req.user?.sub;
  }

  @Get('me')
  async me(@Req() req: any) {
    const u = await this.service.me(this.uid(req));
    return { user: { ...u, avatarUrl: u.avatar ? `/uploads/avatars/${u.avatar}` : undefined } };
  }

  @Patch('me')
  async updateMe(@Body() body: { name?: string; role?: 'employer'|'jobseeker' }, @Req() req: any) {
    const u = await this.service.updateProfile(this.uid(req), body);
    return { user: { ...u, avatarUrl: u.avatar ? `/uploads/avatars/${u.avatar}` : undefined } };
  }

  @Post('me/avatar')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('avatar', { storage }))
  async uploadAvatar(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    const u = await this.service.updateAvatar(this.uid(req), file?.filename);
    return { user: { ...u, avatarUrl: u.avatar ? `/uploads/avatars/${u.avatar}` : undefined } };
  }
}
