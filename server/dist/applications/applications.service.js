"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const job_schema_1 = require("../jobs/schemas/job.schema");
const OID = (id) => (mongoose_2.Types.ObjectId.isValid(id) ? new mongoose_2.Types.ObjectId(id) : null);
let ApplicationsService = class ApplicationsService {
    constructor(conn, jobs) {
        this.conn = conn;
        this.jobs = jobs;
    }
    async apply(user, jobId, payload) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Not authenticated');
        const jId = OID(jobId);
        if (!jId)
            throw new common_1.BadRequestException('Invalid job id');
        const job = (await this.jobs.findById(jId));
        if (!job)
            throw new common_1.BadRequestException('Job not found');
        const coll = this.conn.db.collection('applications');
        // anti-doublon user+job
        const dup = await coll.findOne({ job: jId, applicant: OID(user.sub) });
        if (dup)
            return { ok: true, alreadyApplied: true, application: dup };
        const now = new Date();
        const fullName = (payload.firstName && payload.lastName ? `${payload.firstName} ${payload.lastName}` : payload.firstName) ||
            user.name ||
            (user.email?.split('@')[0] ?? '');
        const doc = {
            job: jId,
            jobTitle: job.title || '',
            jobOwner: job.createdBy ? OID(String(job.createdBy)) : undefined, // 👈 utilisé côté RH
            applicant: OID(user.sub),
            applicantName: fullName,
            applicantEmail: (user.email || '').toLowerCase(),
            firstName: payload.firstName || '',
            lastName: payload.lastName || '',
            skills: Array.isArray(payload.skills) ? payload.skills : [],
            message: payload.message || '',
            status: 'pending', // pending | accepted | rejected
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
};
exports.ApplicationsService = ApplicationsService;
exports.ApplicationsService = ApplicationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectConnection)()),
    __param(1, (0, mongoose_1.InjectModel)(job_schema_1.Job.name)),
    __metadata("design:paramtypes", [mongoose_2.Connection, Object])
], ApplicationsService);
//# sourceMappingURL=applications.service.js.map