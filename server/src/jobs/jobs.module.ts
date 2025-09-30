import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { Job, JobSchema } from './schemas/job.schema';
import { Saved, SavedSchema } from './schemas/saved.schema';
import { Comment,CommentSchema } from './schemas/comment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Job.name, schema: JobSchema },
      { name: Saved.name, schema: SavedSchema },
      { name: Comment.name, schema: CommentSchema },
    ]),],
  controllers: [JobsController],
  providers: [JobsService],
  exports: [MongooseModule],
})
export class JobsModule {}
