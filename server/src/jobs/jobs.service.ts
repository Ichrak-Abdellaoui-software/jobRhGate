// server/src/jobs/jobs.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { Job, JobDocument } from './schemas/job.schema';
import { CreateJobDto } from './dto/create-job.dto';
import { UpdateJobDto } from './dto/update-job.dto';

// NEW
import { Saved, SavedDocument } from './schemas/saved.schema';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';

function withAvatarUrl(u: any) {
  if (!u) return u;
  return { ...u, avatarUrl: u.avatar ? `/uploads/avatars/${u.avatar}` : undefined };
}

@Injectable()
export class JobsService {
  constructor(
    @InjectModel(Job.name) private jobModel: Model<JobDocument>,
    // NEW injections
    @InjectModel(Saved.name) private savedModel: Model<SavedDocument>,
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
  ) {}

  // ---------- CREATE ----------
  async create(dto: CreateJobDto, userId: string) {
    if (!userId) throw new BadRequestException('Missing user id');
    const doc = await this.jobModel.create({
      ...dto,
      createdBy: new Types.ObjectId(userId),
    });

    const job = await this.jobModel
      .findById(doc._id)
      .populate('createdBy', 'name email role avatar')
      .lean();

    return { ...job, createdBy: withAvatarUrl(job?.createdBy) };
  }

  // ---------- LIST (filters + pagination) ----------
  async findAll(query: any) {
    const { q, type, tag, city, country, page = 1, limit = 12 } = query;

    const filter: FilterQuery<JobDocument> = {};
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [
        { title: re },
        { description: re },
        { tags: { $in: [re] } },
        { skills: { $in: [re] } },
      ];
    }
    if (type) filter.employmentType = type;
    if (tag) filter.tags = { $in: [new RegExp(tag, 'i')] };
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (country) filter['location.country'] = new RegExp(country, 'i');

    const p = Math.max(1, Number(page) || 1);
    const l = Math.min(50, Math.max(1, Number(limit) || 12));

    const [rows, total] = await Promise.all([
      this.jobModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((p - 1) * l)
        .limit(l)
        .populate('createdBy', 'name email role avatar')
        .lean(),
      this.jobModel.countDocuments(filter),
    ]);

    const items = rows.map((j) => ({ ...j, createdBy: withAvatarUrl(j.createdBy) }));
    return { items, total, page: p, pages: Math.ceil(total / l) };
  }

  // ---------- GET ONE ----------
  async findOne(id: string) {
    const job = await this.jobModel
      .findById(id)
      .populate('createdBy', 'name email role avatar')
      .lean();
    if (!job) throw new NotFoundException('Job not found');
    return { ...job, createdBy: withAvatarUrl(job.createdBy) };
  }

  // ---------- LIST MINE ----------
  async listMine(userId: string) {
    const rows = await this.jobModel
      .find({ createdBy: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name email role avatar')
      .lean();
    return rows.map((j) => ({ ...j, createdBy: withAvatarUrl(j.createdBy) }));
  }

  // ---------- UPDATE ----------
  async update(id: string, dto: UpdateJobDto, userId: string) {
    const updated = await this.jobModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), createdBy: new Types.ObjectId(userId) },
        dto,
        { new: true },
      )
      .populate('createdBy', 'name email role avatar')
      .lean();

    if (!updated) throw new NotFoundException('Job not found or not owned');
    return { ...updated, createdBy: withAvatarUrl(updated.createdBy) };
  }

  // ---------- DELETE ----------
  async remove(id: string, userId: string) {
    const res = await this.jobModel.findOneAndDelete({
      _id: new Types.ObjectId(id),
      createdBy: new Types.ObjectId(userId),
    });
    if (!res) throw new NotFoundException('Job not found or not owned');
    return { deleted: true };
  }

  // =========================================================
  // ================  AJOUTS DEMANDÉS  ======================
  // =========================================================

  // ---- RECENT JOBS ----
  async recent(limit = 9) {
    const rows = await this.jobModel
      .find({})
      .sort({ createdAt: -1 })
      .limit(Math.min(50, Number(limit) || 9))
      .populate('createdBy', 'name email role avatar')
      .lean();
    return rows.map(j => ({ ...j, createdBy: withAvatarUrl(j.createdBy) }));
  }

  // ---- SAVE / UNSAVE (toggle) ----
  async toggleSave(jobId: string, userId: string) {
    const where = { job: new Types.ObjectId(jobId), user: new Types.ObjectId(userId) };
    const existing = await this.savedModel.findOne(where);
    if (existing) {
      await this.savedModel.deleteOne({ _id: existing._id });
      return { saved: false };
    }
    await this.savedModel.create(where);
    return { saved: true };
  }

  async listSaved(userId: string) {
    const rows = await this.savedModel
      .find({ user: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .populate({
        path: 'job',
        populate: { path: 'createdBy', select: 'name email role avatar' },
      })
      .lean();

    return rows
      .map(r => r.job)
      .filter(Boolean)
      .map((j: any) => ({ ...j, createdBy: withAvatarUrl(j.createdBy) }));
  }

  async savedIds(userId: string) {
    const rows = await this.savedModel.find({ user: new Types.ObjectId(userId) }).select('job').lean();
    return rows.map(r => String(r.job));
  }

  // ---- COMMENTS ----
  async listComments(jobId: string) {
    const rows = await this.commentModel
      .find({ job: new Types.ObjectId(jobId) })
      .sort({ createdAt: -1 })
      .populate('author', 'name email avatar')
      .lean();
    return rows.map(c => ({ ...c, author: withAvatarUrl(c.author) }));
  }

  async addComment(jobId: string, userId: string, dto: CreateCommentDto) {
    const created = await this.commentModel.create({
      job: new Types.ObjectId(jobId),
      author: new Types.ObjectId(userId),
      text: dto.text,
    });

    const full = await this.commentModel
      .findById(created._id)
      .populate('author', 'name email avatar')
      .lean();

    return { ...full, author: withAvatarUrl(full?.author) };
  }

  async removeComment(commentId: string, userId: string) {
    const doc = await this.commentModel.findById(commentId);
    if (!doc) throw new NotFoundException('Comment not found');
    if (String(doc.author) !== String(userId)) {
      throw new BadRequestException('Not allowed');
    }
    await this.commentModel.deleteOne({ _id: doc._id });
    return { deleted: true };
  }
}
