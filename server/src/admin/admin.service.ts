import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel, InjectConnection } from '@nestjs/mongoose';
import { Connection, FilterQuery, Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from '../auth/schemas/user.schema';
import { Job, JobDocument } from '../jobs/schemas/job.schema';
import { AdminCreateUserDto, AdminUpdateUserDto } from './dto/admin-user.dto';



type Point = { date: string; count: number };

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
    @InjectModel(Job.name)  private readonly jobs:  Model<JobDocument>,

    @InjectConnection()     private readonly conn:  Connection,
  ) {}

  async metrics() {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    let applications = 0;
    try {
      const exists = await this.conn.db
        .listCollections({ name: 'applications' }, { nameOnly: true })
        .hasNext();
      if (exists) applications = await this.conn.db.collection('applications').countDocuments();
    } catch {}

    const [users, jobs, todayJobs] = await Promise.all([
      this.users.countDocuments(),
      this.jobs.countDocuments(),
      this.jobs.countDocuments({ createdAt: { $gte: startOfToday } }),
    ]);
    return { users, jobs, applications, todayJobs };
  }

  // ---------- USERS CRUD ----------
  async listUsers(q?: string, role?: string, page = 1, limit = 50) {
    const filter: FilterQuery<UserDocument> = {};
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [{ name: re }, { email: re }];
    }
    if (role) filter.role = role;

    const p = Math.max(1, Number(page) || 1);
    const l = Math.min(100, Math.max(1, Number(limit) || 50));

    const [items, total] = await Promise.all([
      this.users.find(filter).select('-password').sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
      this.users.countDocuments(filter),
    ]);
    return { items, total, page: p, pages: Math.ceil(total / l) };
  }

  async createUser(dto: AdminCreateUserDto) {
    if (await this.users.findOne({ email: dto.email })) {
      throw new BadRequestException('Email already registered');
    }
    const password = await bcrypt.hash(dto.password, 10);
    const doc = await this.users.create({ ...dto, password });
    const { password: _pw, ...plain } = doc.toObject();
    return plain;
  }

  async updateUser(id: string, dto: AdminUpdateUserDto) {
    const $set: any = { ...dto };
    if (dto.password) $set.password = await bcrypt.hash(dto.password, 10);

    const updated = await this.users.findByIdAndUpdate(id, { $set }, { new: true })
      .select('-password').lean();
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }

  async deleteUser(id: string) {
    const oid = Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : (id as any);

    try {
      const exists = await this.conn.db
        .listCollections({ name: 'applications' }, { nameOnly: true })
        .hasNext();
      if (exists) {
        await this.conn.db.collection('applications').deleteMany({ applicant: oid });
      }
    } catch {}

    await this.jobs.deleteMany({ createdBy: oid });

    const res = await this.users.findByIdAndDelete(id).lean();
    if (!res) throw new NotFoundException('User not found');
    return { deleted: true };
  }

  async listJobs(q?: string, page = 1, limit = 50) {
    const filter: FilterQuery<JobDocument> = {};
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [
        { title: re },
        { description: re },
        { tags: re },
        { skills: re },
        { 'location.city': re },
        { 'location.country': re },
      ];
    }
    const p = Math.max(1, Number(page) || 1);
    const l = Math.min(100, Math.max(1, Number(limit) || 50));

    const [items, total] = await Promise.all([
      this.jobs.find(filter).sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
      this.jobs.countDocuments(filter),
    ]);
    return { items, total, page: p, pages: Math.ceil(total / l) };
  }

  async getJob(id: string) {
    const doc = await this.jobs.findById(id).lean();
    if (!doc) throw new NotFoundException('Job not found');
    return doc;
  }

  async updateJob(id: string, dto: any) {
    const updated = await this.jobs.findByIdAndUpdate(id, { $set: dto }, { new: true }).lean();
    if (!updated) throw new NotFoundException('Job not found');
    return updated;
  }

  async deleteJob(id: string) {
    const res = await this.jobs.findByIdAndDelete(id).lean();
    if (!res) throw new NotFoundException('Job not found');
    return { deleted: true };
  }

  // ---------- CHARTS ----------
  private async dailyCountsMongoose(model: Model<any>, days = 30): Promise<Point[]> {
    const since = new Date();
    since.setDate(since.getDate() - Math.max(1, Number(days || 30)));
    since.setHours(0, 0, 0, 0);

    const rows = await model.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).exec();

    return this.fillMissingDays(since, rows.map((r: any) => ({ date: r._id, count: r.count })));
  }

  private async dailyCountsNative(collectionName: string, days = 30): Promise<Point[]> {
    const since = new Date();
    since.setDate(since.getDate() - Math.max(1, Number(days || 30)));
    since.setHours(0, 0, 0, 0);

    const rows = await this.conn.db.collection(collectionName).aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).toArray();

    return this.fillMissingDays(since, rows.map((r: any) => ({ date: r._id, count: r.count })));
  }

  private fillMissingDays(since: Date, points: Point[]): Point[] {
    const map = new Map(points.map(p => [p.date, p.count]));
    const out: Point[] = [];
    const d = new Date(since);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (; d <= today; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      out.push({ date: key, count: map.get(key) ?? 0 });
    }
    return out;
  }

  chartsJobsDaily(days = 90) {
    return this.dailyCountsMongoose(this.jobs, days);
  }

  async chartsApplicationsDaily(days = 90) {

    const exists = await this.conn.db
      .listCollections({ name: 'applications' }, { nameOnly: true })
      .hasNext();
    if (!exists) return [];
    return this.dailyCountsNative('applications', days);
  }
}
