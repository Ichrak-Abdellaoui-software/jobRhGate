import { Controller, Get, Post, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CommentsService } from './comments.service';

@ApiTags('comments')
@Controller('jobs')
export class CommentsController {
  constructor(private service: CommentsService) {}

  @Get(':jobId/comments')
  list(@Param('jobId') jobId: string) {
    return this.service.list(jobId);
  }

  @Post(':jobId/comments')
  @ApiBearerAuth() @UseGuards(AuthGuard('jwt'))
  async add(@Param('jobId') jobId: string, @Body('text') text: string, @Req() req: any) {
    return this.service.add(jobId, req.user.id, text);
  }

  @Delete('comments/:commentId')
  @ApiBearerAuth() @UseGuards(AuthGuard('jwt'))
  async remove(@Param('commentId') commentId: string, @Req() req: any) {
    return this.service.remove(commentId, req.user.id);
  }
}
