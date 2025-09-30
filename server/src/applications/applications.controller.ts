import { Controller, Post, Param, Body, Req, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { ApplicationsService } from './applications.service';

const CV_DIR = path.join(process.cwd(), 'uploads', 'cvs');
if (!fs.existsSync(CV_DIR)) fs.mkdirSync(CV_DIR, { recursive: true });

const storage = diskStorage({
  destination: (_req, _file, cb) => cb(null, CV_DIR),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${path.extname(file.originalname||'.pdf')}`),
});

type ReqUserWrap = { user?: { sub?: string; email?: string; name?: string } };

@Controller('applications')
@UseGuards(AuthGuard('jwt'))
export class ApplicationsController {
  constructor(private readonly svc: ApplicationsService) {}

  @Post('apply/:jobId')
  @UseInterceptors(FileInterceptor('cv', { storage })) // 👈 le champ file DOIT s'appeler "cv"
  apply(
    @Req() req: ReqUserWrap,
    @Param('jobId') jobId: string,
    @UploadedFile() file?: Express.Multer.File,
    @Body('message') message?: string,
    @Body('firstName') firstName?: string,
    @Body('lastName') lastName?: string,
    @Body('skillsCsv') skillsCsv?: string,
  ) {
    const skills = (skillsCsv || '').split(',').map(s => s.trim()).filter(Boolean);
    return this.svc.apply(req.user, jobId, { message, firstName, lastName, skills, cvFilename: file?.filename });
  }
}
