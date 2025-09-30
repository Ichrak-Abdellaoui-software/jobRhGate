// server/src/hr/hr.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, FilterQuery, Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from '../auth/schemas/user.schema';
import { Job, JobDocument } from '../jobs/schemas/job.schema';

import { Employee, EmployeeDocument } from './schemas/employee.schema';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { CreateHrJobDto } from './dto/create-hr-job.dto';
import { UpdateHrJobDto } from './dto/update-hr-job.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { EventDocument } from './schemas/event.schema';

type Authed = { sub?: string; email?: string; role?: string } | undefined;
const oid = (id: string) => (Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null);

@Injectable()
export class HrService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
    @InjectModel(Job.name)  private readonly jobs:  Model<JobDocument>,
    @InjectModel(Employee.name) private readonly employees: Model<EmployeeDocument>,
    @InjectConnection()     private readonly conn:  Connection,
    @InjectModel(Event.name) private readonly events: Model<EventDocument>,
  ) {}

  /** Construit une URL publique pour un avatar stocké côté serveur */
  private avatarUrl(filename?: string) {
    return filename ? `/uploads/avatars/${filename}` : undefined;
  }

  /** Parse robuste: accepte 2025-09-29, 29.09.2025, 29/09/2025, etc. */
  private parseDateLoose(s?: string) {
    if (!s) return undefined;
    const m = s.match(/^(\d{2})[./-](\d{2})[./-](\d{4})$/);
    if (m) return new Date(`${m[3]}-${m[2]}-${m[1]}`);
    const d = new Date(s);
    return isNaN(d.getTime()) ? undefined : d;
  }

  // ---------------------------------------------------------------------------
  // METRICS
  // ---------------------------------------------------------------------------
  async metrics() {
    const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);

    const candidates = await this.users.countDocuments({ role: { $in: ['candidate', 'jobseeker'] } });
    const jobs       = await this.jobs.countDocuments({});
    let applications = 0;

    const exists = await this.conn.db
      .listCollections({ name: 'applications' }, { nameOnly: true })
      .hasNext();
    if (exists) applications = await this.conn.db.collection('applications').countDocuments({});

    const todayJobs  = await this.jobs.countDocuments({ createdAt: { $gte: startOfToday } });

    return { candidates, jobs, applications, todayJobs };
  }

  // ---------------------------------------------------------------------------
  // JOBS
  // ---------------------------------------------------------------------------
  async listJobs(user: Authed, q?: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    if (!owner) throw new BadRequestException('Invalid user');

    const filter: FilterQuery<JobDocument> = { createdBy: owner };
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [{ title: re }, { 'location.city': re }, { 'location.country': re }];
    }
    const items = await this.jobs.find(filter).sort({ createdAt: -1 }).lean();
    return { items };
  }

  async createJob(user: Authed, dto: CreateHrJobDto) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    if (!owner) throw new BadRequestException('Invalid user');

    const salary = dto.salary
      ? {
          amount: Number(dto.salary.amount) || 0,
          currency: (dto.salary as any).currency || 'EUR',
          period: (dto.salary as any).period || 'year',
          negotiable: !!(dto.salary as any).negotiable,
        }
      : undefined;

    const doc = await this.jobs.create({ ...dto, salary, createdBy: owner, status: 'active' });
    return doc.toObject();
  }

  async updateJob(user: Authed, id: string, dto: UpdateHrJobDto) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    const jobId = oid(id);
    if (!owner || !jobId) throw new BadRequestException('Invalid id');

    const $set: any = { ...dto };
    if (dto.salary) {
      $set.salary = {
        amount: Number(dto.salary.amount) || 0,
        currency: (dto.salary as any).currency || 'EUR',
        period: (dto.salary as any).period || 'year',
        negotiable: !!(dto.salary as any).negotiable,
      };
    }

    const updated = await this.jobs
      .findOneAndUpdate({ _id: jobId, createdBy: owner }, { $set }, { new: true })
      .lean();

    if (!updated) throw new NotFoundException('Job not found');
    return updated;
  }

  async deleteJob(user: Authed, id: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    const jobId = oid(id);
    if (!owner || !jobId) throw new BadRequestException('Invalid id');

    const res = await this.jobs.findOneAndDelete({ _id: jobId, createdBy: owner }).lean();
    if (!res) throw new NotFoundException('Job not found');
    return { deleted: true };
  }

  // ---------------------------------------------------------------------------
  // APPLICATIONS (liste RH)
  // ---------------------------------------------------------------------------
  async listApplications(user: { sub?: string; role?: string } | undefined, q?: string, status?: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    if (!owner) throw new BadRequestException('Invalid user');

    const coll = this.conn.db.collection('applications');

    // 1) Filtre principal par jobOwner (nouveau flux)
    const filterByOwner: any = { jobOwner: owner };
    if (status) filterByOwner.status = status;
    if (q) {
      const re = new RegExp(q, 'i');
      filterByOwner.$or = [{ applicantName: re }, { applicantEmail: re }, { jobTitle: re }];
    }

    let items = await coll.find(filterByOwner).sort({ createdAt: -1 }).toArray();

    // 2) Fallback A : anciennes candidatures sans jobOwner → via les jobs du RH
    if (items.length === 0) {
      const jobs = await this.jobs.find({ createdBy: owner }).select('_id').lean();
      const jobIds = jobs.map(j => j._id);
      if (jobIds.length) {
        const f2: any = { job: { $in: jobIds } };
        if (status) f2.status = status;
        if (q) {
          const re = new RegExp(q, 'i');
          f2.$or = [{ applicantName: re }, { applicantEmail: re }, { jobTitle: re }];
        }
        items = await coll.find(f2).sort({ createdAt: -1 }).toArray();
      }
    }

    // 3) Fallback B : debug (montre tout si RH/Admin)
    if (items.length === 0 && (user.role === 'hr' || user.role === 'admin')) {
      const f3: any = {};
      if (status) f3.status = status;
      if (q) {
        const re = new RegExp(q, 'i');
        f3.$or = [{ applicantName: re }, { applicantEmail: re }, { jobTitle: re }];
      }
      items = await coll.find(f3).sort({ createdAt: -1 }).limit(200).toArray();
    }

    return { items };
  }

  // ---------------------------------------------------------------------------
  // APPLICATIONS (changer statut)
  // ---------------------------------------------------------------------------
  async setApplicationStatus(user: Authed, appId: string, dto: UpdateApplicationStatusDto) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    const aId = oid(appId);
    if (!owner || !aId) throw new BadRequestException('Invalid id');

    if (!['accepted', 'rejected', 'pending'].includes(dto.status)) {
      throw new BadRequestException('Invalid status');
    }

    const apps = this.conn.db.collection('applications');
    const app = await apps.findOne({ _id: aId });
    if (!app) throw new NotFoundException('Application not found');

    // Autorisation : RH/Admin ou propriétaire du job
    const isPrivileged = user.role === 'hr' || user.role === 'admin';
    if (!isPrivileged) {
      const job = await this.jobs.findOne({ _id: app.job }).lean();
      if (!job || job.createdBy.toString() !== owner.toString()) {
        throw new BadRequestException('Forbidden');
      }
    }

    await apps.updateOne(
      { _id: aId },
      { $set: { status: dto.status, note: dto.note ?? null, updatedAt: new Date() } },
    );

    return { ok: true };
  }

  // ---------------------------------------------------------------------------
  // APPLICATION → embauche (optionnel)
  // ---------------------------------------------------------------------------
  async hireFromApplication(user: Authed, appId: string, removeApp = true) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    const aId = oid(appId);
    if (!owner || !aId) throw new BadRequestException('Invalid id');

    const app = await this.conn.db.collection('applications').findOne({ _id: aId });
    if (!app) throw new NotFoundException('Application not found');

    const job = await this.jobs.findOne({ _id: app.job });
    if (!job || job.createdBy.toString() !== owner.toString()) {
      throw new BadRequestException('Forbidden');
    }

    const emp = await this.employees.create({
      name: (app as any).applicantName || (app as any).name || 'New Employee',
      email: ((app as any).applicantEmail || (app as any).email || '').toLowerCase(),
      department: (job as any)?.department,
      designation: job?.title,
      salary: Number((app as any)?.expectedSalary || 0),
      startDate: new Date(),
      image: (app as any)?.resumeAvatarFilename,
      imageUrl: (app as any)?.resumeAvatarUrl,
      createdBy: owner,
      status: 'active',
    });

    if (removeApp) {
      await this.conn.db.collection('applications').deleteOne({ _id: aId });
    } else {
      await this.conn.db.collection('applications').updateOne(
        { _id: aId },
        { $set: { status: 'accepted', hiredEmployee: emp._id } },
      );
    }

    return emp.toObject();
  }

 
  // EMPLOYEES
  
  async listEmployees(user: Authed, q?: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    if (!owner) throw new BadRequestException('Invalid user');

    const filter: FilterQuery<EmployeeDocument> = { createdBy: owner };
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [{ name: re }, { email: re }, { department: re }, { designation: re }];
    }

    const items = await this.employees.find(filter).sort({ createdAt: -1 }).lean();
    items.forEach((i) => (i.imageUrl = i.imageUrl || this.avatarUrl((i as any).image)));
    return { items };
  }

  /** Crée un employé et son compte user (role=employee) s'il n'existe pas */
  async createEmployee(user: Authed, dto: CreateEmployeeDto, imageFilename?: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub)!;

    const email = dto.email.toLowerCase();

    // créer le user employé si besoin
    let u = await this.users.findOne({ email });
    if (!u) {
      const password = await bcrypt.hash(dto.password || 'secret123', 10);
      try {
        u = await this.users.create({
          name: dto.name,
          email,
          password,
          role: 'employee',
        });
      } catch (err: any) {
        if (err?.code === 11000) throw new BadRequestException('Email déjà utilisé');
        throw err;
      }
    }

    const doc = await this.employees.create({
      name: dto.name,
      email,
      phone: (dto as any).phone,
      department: dto.department,
      designation: dto.designation,
      salary: dto.salary ? Number(dto.salary) : undefined,
      startDate: dto.startDate ? this.parseDateLoose(dto.startDate) : undefined,
      dob: (dto as any).dob ? this.parseDateLoose((dto as any).dob) : undefined,
      status: (dto as any).status ?? 'active',
      manager: (dto as any).manager,
      contractType: (dto as any).contractType,
      notes: (dto as any).notes,
      image: imageFilename,
      imageUrl: this.avatarUrl(imageFilename),
      user: u._id,
      createdBy: owner,
    });

    const plain = doc.toObject();
    plain.imageUrl = this.avatarUrl(plain.image);
    return plain;
  }
  async readEmployee(user: Authed, id: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub); const eId = oid(id);
    if (!owner || !eId) throw new BadRequestException('Invalid id');
  
    const doc = await this.employees.findOne({ _id: eId, createdBy: owner }).lean();
    if (!doc) throw new NotFoundException('Employee not found');
    doc.imageUrl = doc.imageUrl || this.avatarUrl((doc as any).image);
    return doc;
  }
  async updateEmployee(user: Authed, id: string, dto: UpdateEmployeeDto, imageFilename?: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    const eId = oid(id);
    if (!owner || !eId) throw new BadRequestException('Invalid id');

    const $set: any = { ...dto };

    if ('salary' in $set) {
      $set.salary = $set.salary != null ? Number($set.salary) : undefined;
    }
    if ('startDate' in $set) {
      $set.startDate = this.parseDateLoose($set.startDate);
    }
    if ('dob' in $set) {
      $set.dob = this.parseDateLoose($set.dob);
    }
    if (imageFilename) {
      $set.image = imageFilename;
      $set.imageUrl = this.avatarUrl(imageFilename);
    }

    const updated = await this.employees
      .findOneAndUpdate({ _id: eId, createdBy: owner }, { $set }, { new: true })
      .lean();

    if (!updated) throw new NotFoundException('Employee not found');
    updated.imageUrl = this.avatarUrl((updated as any).image);
    return updated;
  }

  async deleteEmployee(user: Authed, id: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub);
    const eId = oid(id);
    if (!owner || !eId) throw new BadRequestException('Invalid id');

    const res = await this.employees.findOneAndDelete({ _id: eId, createdBy: owner }).lean();
    if (!res) throw new NotFoundException('Employee not found');
    return { deleted: true };
  }

  // ---------------------------------------------------------------------------
  // REPORTS (RH)
  // ---------------------------------------------------------------------------
  async reports(user: { sub?: string; role?: string } | undefined) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = Types.ObjectId.isValid(user.sub!) ? new Types.ObjectId(user.sub!) : null;
    if (!owner) throw new BadRequestException('Invalid user');

    const apps = this.conn.db.collection('applications');

    // On filtre par jobOwner quand présent (nouveau flux), sinon on garde tout (fallback)
    const baseMatch: any = { $or: [{ jobOwner: owner }, { jobOwner: { $exists: false } }] };

    // KPI
    const totalApps = await apps.countDocuments(baseMatch);
    const accepted  = await apps.countDocuments({ ...baseMatch, status: 'accepted' });
    const rejected  = await apps.countDocuments({ ...baseMatch, status: 'rejected' });
    const pending   = await apps.countDocuments({ ...baseMatch, status: { $in: [null, 'pending'] } });
    const finalized = accepted + rejected;
    const conversion = totalApps ? Math.round((accepted / totalApps) * 100) : 0;

    // Répartition par statut (camembert)
    const statusPie = await apps.aggregate([
      { $match: baseMatch },
      { $group: { _id: { $ifNull: ['$status', 'pending'] }, count: { $sum: 1 } } },
      { $project: { _id: 0, status: '$_id', count: 1 } },
    ]).toArray();

    // Candidatures par job (bar chart)
    const appsPerJob = await apps.aggregate([
      { $match: baseMatch },
      { $group: { _id: { $ifNull: ['$jobTitle', '—'] }, count: { $sum: 1 } } },
      { $project: { _id: 0, jobTitle: '$_id', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 12 },
    ]).toArray();

    // Analyse par département
    const jobsOfOwner = await this.jobs.find({ createdBy: owner }).select('department').lean();
    const offersByDept = new Map<string, number>();
    for (const j of jobsOfOwner) {
      const d = (j as any).department || '—';
      offersByDept.set(d, (offersByDept.get(d) || 0) + 1);
    }

    const perDeptApps = await apps.aggregate([
      { $match: baseMatch },
      { $group: { _id: { $ifNull: ['$department', '—'] }, apps: { $sum: 1 } } },
      { $project: { _id: 0, department: '$_id', apps: 1 } },
    ]).toArray();

    const deptSummary = Array.from(offersByDept.entries()).map(([department, offers]) => {
      const row = perDeptApps.find((d: any) => d.department === department);
      const appsCount = row?.apps || 0;
      const appsPerOffer = offers ? +(appsCount / offers).toFixed(1) : 0;
      return { department, offers, apps: appsCount, appsPerOffer };
    });

    return {
      kpis: { totalApps, inProgress: pending, finalized, conversion },
      statusPie,
      appsPerJob,
      deptSummary,
    };
  }
  // --------- EVENTS ----------
async listEvents(user: Authed, month?: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub); if (!owner) throw new BadRequestException('Invalid user');
  
    const filter: any = { createdBy: owner };
    // option: filtrer par mois (YYYY-MM)
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [y, m] = month.split('-').map(Number);
      const from = new Date(y, m - 1, 1);
      const to   = new Date(y, m, 1);
      filter.start = { $gte: from, $lt: to };
    }
    const items = await this.events.find(filter).sort({ start: 1 }).lean();
    return { items };
  }
  
  async createEvent(user: Authed, dto: any) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub)!;
  
    const doc = await this.events.create({
      ...dto,
      start: new Date(dto.start),
      end: new Date(dto.end),
      createdBy: owner,
    });
    return doc.toObject();
  }
  
  async updateEvent(user: Authed, id: string, dto: any) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub); const eId = oid(id);
    if (!owner || !eId) throw new BadRequestException('Invalid id');
  
    const $set: any = { ...dto };
    if ('start' in $set) $set.start = new Date($set.start);
    if ('end'   in $set) $set.end   = new Date($set.end);
  
    const updated = await this.events.findOneAndUpdate(
      { _id: eId, createdBy: owner }, { $set }, { new: true }
    ).lean();
    if (!updated) throw new NotFoundException('Event not found');
    return updated;
  }
  
  async deleteEvent(user: Authed, id: string) {
    if (!user?.sub) throw new BadRequestException('Missing user');
    const owner = oid(user.sub); const eId = oid(id);
    if (!owner || !eId) throw new BadRequestException('Invalid id');
  
    const res = await this.events.findOneAndDelete({ _id: eId, createdBy: owner }).lean();
    if (!res) throw new NotFoundException('Event not found');
    return { deleted: true };
  }
  
}
