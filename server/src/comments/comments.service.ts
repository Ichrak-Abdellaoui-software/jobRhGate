import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from '../jobs/schemas/comment.schema';
import { Job, JobDocument } from '../jobs/schemas/job.schema';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private readonly model: Model<CommentDocument>,
    @InjectModel(Job.name) private readonly jobModel: Model<JobDocument>,
  ) {}

  async list(jobId: string) {
    return this.model
      .find({ job: new Types.ObjectId(jobId) })
      .sort({ createdAt: 1 })
      .populate('author', 'name email avatar')
      .lean();
  }

  async add(jobId: string, userId: string, text: string) {
    const created = await this.model.create({
      job: new Types.ObjectId(jobId),
      author: new Types.ObjectId(userId),
      text,
    });

    // Incrémente le compteur sur le job
    await this.jobModel.findByIdAndUpdate(
      jobId,
      { $inc: { commentCount: 1 } },
      { new: false }
    );

    const j = await this.jobModel.findById(jobId).select('commentCount').lean();
    return { comment: created, count: j?.commentCount ?? 0 };
  }

  async remove(commentId: string, userId: string) {
    // 1) Lire juste ce qu’il faut (job) pour éviter les soucis de types
    const c = await this.model
      .findOne({
        _id: new Types.ObjectId(commentId),
        author: new Types.ObjectId(userId),
      })
      .select('job') // on ne récupère que job
      .lean();

    if (!c) throw new NotFoundException('Comment not found or not owned');

    // 2) Supprimer
    await this.model.deleteOne({ _id: new Types.ObjectId(commentId) });

    // 3) Décrémenter le compteur
    await this.jobModel.findByIdAndUpdate(c.job, { $inc: { commentCount: -1 } });

    const j = await this.jobModel.findById(c.job).select('commentCount').lean();

    return {
      deleted: true,
      count: j?.commentCount ?? 0,
      jobId: String(c.job),
    };
  }
}
