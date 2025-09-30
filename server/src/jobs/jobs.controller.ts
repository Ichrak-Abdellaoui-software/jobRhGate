// server/src/jobs/jobs.controller.ts
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

@ApiTags('jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  // --- PUBLIC: liste + recherche + pagination ---
  @Get()
  findAll(@Query() query: any) {
    return this.jobs.findAll(query);
  }

  // --- PUBLIC: derniers jobs (pour "Recent Jobs") ---
  @Get('recent')
  recent(@Query('limit') limit?: string) {
    return this.jobs.recent(limit ? Number(limit) : 9);
  }

  // --- AUTH: mes offres ---
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('mine')
  listMine(@Req() req: any) {
    return this.jobs.listMine(req.user.id);
  }

  // --- AUTH: créer une offre ---
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Body() dto: CreateJobDto, @Req() req: any) {
    return this.jobs.create(dto, req.user.id);
  }

  // --- PUBLIC: détails ---
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobs.findOne(id);
  }

  // --- AUTH: modifier (owner only) ---
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateJobDto, @Req() req: any) {
    return this.jobs.update(id, dto, req.user.id);
  }

  // --- AUTH: supprimer (owner only) ---
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: any) {
    return this.jobs.remove(id, req.user.id);
  }

  // ==========================
  //     SAVE / UNSAVE
  // ==========================
  // Toggle save (enregistrer / retirer)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/save')
  toggleSave(@Param('id') id: string, @Req() req: any) {
    return this.jobs.toggleSave(id, req.user.id);
  }

  // Mes posts enregistrés (retourne les jobs)
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('saved/mine')
  savedMine(@Req() req: any) {
    return this.jobs.listSaved(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('saved/ids')
  savedIds(@Req() req: any) {
    return this.jobs.savedIds(req.user.id);
  }

  // ==========================
  //        COMMENTS
  // ==========================
  // Lister commentaires d'un job
  @Get(':id/comments')
  getComments(@Param('id') id: string) {
    return this.jobs.listComments(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/comments')
  addComment(
    @Param('id') id: string,
    @Body() dto: CreateCommentDto,
    @Req() req: any,
  ) {
    return this.jobs.addComment(id, req.user.id, dto);
  }

  // Supprimer mon commentaire
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Delete('comments/:commentId')
  removeComment(@Param('commentId') commentId: string, @Req() req: any) {
    return this.jobs.removeComment(commentId, req.user.id);
  }
}
