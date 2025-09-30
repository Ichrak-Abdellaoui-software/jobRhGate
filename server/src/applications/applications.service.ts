
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/mongoose';
import { Connection, Types } from 'mongoose';
import { Job, JobDocument } from '../jobs/schemas/job.schema';

type ReqUser = { sub?: string; email?: string; name?: string } | undefined;
const OID = (id: string) => (Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null);

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectConnection() private readonly conn: Connection,
    @InjectModel(Job.name) private readonly jobs: { findById: (id: any) => Promise<JobDocument | null> },
  ) {}

  async apply(
    user: ReqUser,
    jobId: string,
    payload: { message?: string; firstName?: string; lastName?: string; skills?: string[]; cvFilename?: string },
  ) {
    if (!user?.sub) throw new BadRequestException('Not authenticated');

    const jId = OID(jobId);
    if (!jId) throw new BadRequestException('Invalid job id');

    const job = (await this.jobs.findById(jId)) as any;
    if (!job) throw new BadRequestException('Job not found');

    const coll = this.conn.db.collection('applications');

    // anti-doublon user+job
    const dup = await coll.findOne({ job: jId, applicant: OID(user.sub) });
    if (dup) return { ok: true, alreadyApplied: true, application: dup };

    const now = new Date();
    const fullName =
      (payload.firstName && payload.lastName ? `${payload.firstName} ${payload.lastName}` : payload.firstName) ||
      user.name ||
      (user.email?.split('@')[0] ?? '');

    const doc: any = {
      job: jId,
      jobTitle: job.title || '',
      jobOwner: job.createdBy ? OID(String(job.createdBy)) : undefined, // 👈 utilisé côté RH
      applicant: OID(user.sub!),
      applicantName: fullName,
      applicantEmail: (user.email || '').toLowerCase(),
      firstName: payload.firstName || '',
      lastName: payload.lastName || '',
      skills: Array.isArray(payload.skills) ? payload.skills : [],
      message: payload.message || '',
      status: 'pending',                 // pending | accepted | rejected
      createdAt: now,
      updatedAt: now,
    };

    if (payload.cvFilename) {
      doc.cvFilename = payload.cvFilename;
      doc.cvUrl = `/uploads/cvs/${payload.cvFilename}`;
    }

    const res = await coll.insertOne(doc);
    doc._id = res.insertedId;
    return { ok: true, application: doc };
  }
}
