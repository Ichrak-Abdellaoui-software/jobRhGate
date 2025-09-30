"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HrService = void 0;
// server/src/hr/hr.service.ts
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const user_schema_1 = require("../auth/schemas/user.schema");
const job_schema_1 = require("../jobs/schemas/job.schema");
const employee_schema_1 = require("./schemas/employee.schema");
const oid = (id) => (mongoose_2.Types.ObjectId.isValid(id) ? new mongoose_2.Types.ObjectId(id) : null);
let HrService = class HrService {
    constructor(users, jobs, employees, conn, events) {
        this.users = users;
        this.jobs = jobs;
        this.employees = employees;
        this.conn = conn;
        this.events = events;
    }
    /** Construit une URL publique pour un avatar stocké côté serveur */
    avatarUrl(filename) {
        return filename ? `/uploads/avatars/${filename}` : undefined;
    }
    /** Parse robuste: accepte 2025-09-29, 29.09.2025, 29/09/2025, etc. */
    parseDateLoose(s) {
        if (!s)
            return undefined;
        const m = s.match(/^(\d{2})[./-](\d{2})[./-](\d{4})$/);
        if (m)
            return new Date(`${m[3]}-${m[2]}-${m[1]}`);
        const d = new Date(s);
        return isNaN(d.getTime()) ? undefined : d;
    }
    // ---------------------------------------------------------------------------
    // METRICS
    // ---------------------------------------------------------------------------
    async metrics() {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const candidates = await this.users.countDocuments({ role: { $in: ['candidate', 'jobseeker'] } });
        const jobs = await this.jobs.countDocuments({});
        let applications = 0;
        const exists = await this.conn.db
            .listCollections({ name: 'applications' }, { nameOnly: true })
            .hasNext();
        if (exists)
            applications = await this.conn.db.collection('applications').countDocuments({});
        const todayJobs = await this.jobs.countDocuments({ createdAt: { $gte: startOfToday } });
        return { candidates, jobs, applications, todayJobs };
    }
    // ---------------------------------------------------------------------------
    // JOBS
    // ---------------------------------------------------------------------------
    async listJobs(user, q) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        if (!owner)
            throw new common_1.BadRequestException('Invalid user');
        const filter = { createdBy: owner };
        if (q) {
            const re = new RegExp(q, 'i');
            filter.$or = [{ title: re }, { 'location.city': re }, { 'location.country': re }];
        }
        const items = await this.jobs.find(filter).sort({ createdAt: -1 }).lean();
        return { items };
    }
    async createJob(user, dto) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        if (!owner)
            throw new common_1.BadRequestException('Invalid user');
        const salary = dto.salary
            ? {
                amount: Number(dto.salary.amount) || 0,
                currency: dto.salary.currency || 'EUR',
                period: dto.salary.period || 'year',
                negotiable: !!dto.salary.negotiable,
            }
            : undefined;
        const doc = await this.jobs.create({ ...dto, salary, createdBy: owner, status: 'active' });
        return doc.toObject();
    }
    async updateJob(user, id, dto) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const jobId = oid(id);
        if (!owner || !jobId)
            throw new common_1.BadRequestException('Invalid id');
        const $set = { ...dto };
        if (dto.salary) {
            $set.salary = {
                amount: Number(dto.salary.amount) || 0,
                currency: dto.salary.currency || 'EUR',
                period: dto.salary.period || 'year',
                negotiable: !!dto.salary.negotiable,
            };
        }
        const updated = await this.jobs
            .findOneAndUpdate({ _id: jobId, createdBy: owner }, { $set }, { new: true })
            .lean();
        if (!updated)
            throw new common_1.NotFoundException('Job not found');
        return updated;
    }
    async deleteJob(user, id) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const jobId = oid(id);
        if (!owner || !jobId)
            throw new common_1.BadRequestException('Invalid id');
        const res = await this.jobs.findOneAndDelete({ _id: jobId, createdBy: owner }).lean();
        if (!res)
            throw new common_1.NotFoundException('Job not found');
        return { deleted: true };
    }
    // ---------------------------------------------------------------------------
    // APPLICATIONS (liste RH)
    // ---------------------------------------------------------------------------
    async listApplications(user, q, status) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        if (!owner)
            throw new common_1.BadRequestException('Invalid user');
        const coll = this.conn.db.collection('applications');
        // 1) Filtre principal par jobOwner (nouveau flux)
        const filterByOwner = { jobOwner: owner };
        if (status)
            filterByOwner.status = status;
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
                const f2 = { job: { $in: jobIds } };
                if (status)
                    f2.status = status;
                if (q) {
                    const re = new RegExp(q, 'i');
                    f2.$or = [{ applicantName: re }, { applicantEmail: re }, { jobTitle: re }];
                }
                items = await coll.find(f2).sort({ createdAt: -1 }).toArray();
            }
        }
        // 3) Fallback B : debug (montre tout si RH/Admin)
        if (items.length === 0 && (user.role === 'hr' || user.role === 'admin')) {
            const f3 = {};
            if (status)
                f3.status = status;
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
    async setApplicationStatus(user, appId, dto) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const aId = oid(appId);
        if (!owner || !aId)
            throw new common_1.BadRequestException('Invalid id');
        if (!['accepted', 'rejected', 'pending'].includes(dto.status)) {
            throw new common_1.BadRequestException('Invalid status');
        }
        const apps = this.conn.db.collection('applications');
        const app = await apps.findOne({ _id: aId });
        if (!app)
            throw new common_1.NotFoundException('Application not found');
        // Autorisation : RH/Admin ou propriétaire du job
        const isPrivileged = user.role === 'hr' || user.role === 'admin';
        if (!isPrivileged) {
            const job = await this.jobs.findOne({ _id: app.job }).lean();
            if (!job || job.createdBy.toString() !== owner.toString()) {
                throw new common_1.BadRequestException('Forbidden');
            }
        }
        await apps.updateOne({ _id: aId }, { $set: { status: dto.status, note: dto.note ?? null, updatedAt: new Date() } });
        return { ok: true };
    }
    // ---------------------------------------------------------------------------
    // APPLICATION → embauche (optionnel)
    // ---------------------------------------------------------------------------
    async hireFromApplication(user, appId, removeApp = true) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const aId = oid(appId);
        if (!owner || !aId)
            throw new common_1.BadRequestException('Invalid id');
        const app = await this.conn.db.collection('applications').findOne({ _id: aId });
        if (!app)
            throw new common_1.NotFoundException('Application not found');
        const job = await this.jobs.findOne({ _id: app.job });
        if (!job || job.createdBy.toString() !== owner.toString()) {
            throw new common_1.BadRequestException('Forbidden');
        }
        const emp = await this.employees.create({
            name: app.applicantName || app.name || 'New Employee',
            email: (app.applicantEmail || app.email || '').toLowerCase(),
            department: job?.department,
            designation: job?.title,
            salary: Number(app?.expectedSalary || 0),
            startDate: new Date(),
            image: app?.resumeAvatarFilename,
            imageUrl: app?.resumeAvatarUrl,
            createdBy: owner,
            status: 'active',
        });
        if (removeApp) {
            await this.conn.db.collection('applications').deleteOne({ _id: aId });
        }
        else {
            await this.conn.db.collection('applications').updateOne({ _id: aId }, { $set: { status: 'accepted', hiredEmployee: emp._id } });
        }
        return emp.toObject();
    }
    // EMPLOYEES
    async listEmployees(user, q) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        if (!owner)
            throw new common_1.BadRequestException('Invalid user');
        const filter = { createdBy: owner };
        if (q) {
            const re = new RegExp(q, 'i');
            filter.$or = [{ name: re }, { email: re }, { department: re }, { designation: re }];
        }
        const items = await this.employees.find(filter).sort({ createdAt: -1 }).lean();
        items.forEach((i) => (i.imageUrl = i.imageUrl || this.avatarUrl(i.image)));
        return { items };
    }
    /** Crée un employé et son compte user (role=employee) s'il n'existe pas */
    async createEmployee(user, dto, imageFilename) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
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
            }
            catch (err) {
                if (err?.code === 11000)
                    throw new common_1.BadRequestException('Email déjà utilisé');
                throw err;
            }
        }
        const doc = await this.employees.create({
            name: dto.name,
            email,
            phone: dto.phone,
            department: dto.department,
            designation: dto.designation,
            salary: dto.salary ? Number(dto.salary) : undefined,
            startDate: dto.startDate ? this.parseDateLoose(dto.startDate) : undefined,
            dob: dto.dob ? this.parseDateLoose(dto.dob) : undefined,
            status: dto.status ?? 'active',
            manager: dto.manager,
            contractType: dto.contractType,
            notes: dto.notes,
            image: imageFilename,
            imageUrl: this.avatarUrl(imageFilename),
            user: u._id,
            createdBy: owner,
        });
        const plain = doc.toObject();
        plain.imageUrl = this.avatarUrl(plain.image);
        return plain;
    }
    async readEmployee(user, id) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const eId = oid(id);
        if (!owner || !eId)
            throw new common_1.BadRequestException('Invalid id');
        const doc = await this.employees.findOne({ _id: eId, createdBy: owner }).lean();
        if (!doc)
            throw new common_1.NotFoundException('Employee not found');
        doc.imageUrl = doc.imageUrl || this.avatarUrl(doc.image);
        return doc;
    }
    async updateEmployee(user, id, dto, imageFilename) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const eId = oid(id);
        if (!owner || !eId)
            throw new common_1.BadRequestException('Invalid id');
        const $set = { ...dto };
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
        if (!updated)
            throw new common_1.NotFoundException('Employee not found');
        updated.imageUrl = this.avatarUrl(updated.image);
        return updated;
    }
    async deleteEmployee(user, id) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const eId = oid(id);
        if (!owner || !eId)
            throw new common_1.BadRequestException('Invalid id');
        const res = await this.employees.findOneAndDelete({ _id: eId, createdBy: owner }).lean();
        if (!res)
            throw new common_1.NotFoundException('Employee not found');
        return { deleted: true };
    }
    // ---------------------------------------------------------------------------
    // REPORTS (RH)
    // ---------------------------------------------------------------------------
    async reports(user) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = mongoose_2.Types.ObjectId.isValid(user.sub) ? new mongoose_2.Types.ObjectId(user.sub) : null;
        if (!owner)
            throw new common_1.BadRequestException('Invalid user');
        const apps = this.conn.db.collection('applications');
        // On filtre par jobOwner quand présent (nouveau flux), sinon on garde tout (fallback)
        const baseMatch = { $or: [{ jobOwner: owner }, { jobOwner: { $exists: false } }] };
        // KPI
        const totalApps = await apps.countDocuments(baseMatch);
        const accepted = await apps.countDocuments({ ...baseMatch, status: 'accepted' });
        const rejected = await apps.countDocuments({ ...baseMatch, status: 'rejected' });
        const pending = await apps.countDocuments({ ...baseMatch, status: { $in: [null, 'pending'] } });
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
        const offersByDept = new Map();
        for (const j of jobsOfOwner) {
            const d = j.department || '—';
            offersByDept.set(d, (offersByDept.get(d) || 0) + 1);
        }
        const perDeptApps = await apps.aggregate([
            { $match: baseMatch },
            { $group: { _id: { $ifNull: ['$department', '—'] }, apps: { $sum: 1 } } },
            { $project: { _id: 0, department: '$_id', apps: 1 } },
        ]).toArray();
        const deptSummary = Array.from(offersByDept.entries()).map(([department, offers]) => {
            const row = perDeptApps.find((d) => d.department === department);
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
    async listEvents(user, month) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        if (!owner)
            throw new common_1.BadRequestException('Invalid user');
        const filter = { createdBy: owner };
        // option: filtrer par mois (YYYY-MM)
        if (month && /^\d{4}-\d{2}$/.test(month)) {
            const [y, m] = month.split('-').map(Number);
            const from = new Date(y, m - 1, 1);
            const to = new Date(y, m, 1);
            filter.start = { $gte: from, $lt: to };
        }
        const items = await this.events.find(filter).sort({ start: 1 }).lean();
        return { items };
    }
    async createEvent(user, dto) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const doc = await this.events.create({
            ...dto,
            start: new Date(dto.start),
            end: new Date(dto.end),
            createdBy: owner,
        });
        return doc.toObject();
    }
    async updateEvent(user, id, dto) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const eId = oid(id);
        if (!owner || !eId)
            throw new common_1.BadRequestException('Invalid id');
        const $set = { ...dto };
        if ('start' in $set)
            $set.start = new Date($set.start);
        if ('end' in $set)
            $set.end = new Date($set.end);
        const updated = await this.events.findOneAndUpdate({ _id: eId, createdBy: owner }, { $set }, { new: true }).lean();
        if (!updated)
            throw new common_1.NotFoundException('Event not found');
        return updated;
    }
    async deleteEvent(user, id) {
        if (!user?.sub)
            throw new common_1.BadRequestException('Missing user');
        const owner = oid(user.sub);
        const eId = oid(id);
        if (!owner || !eId)
            throw new common_1.BadRequestException('Invalid id');
        const res = await this.events.findOneAndDelete({ _id: eId, createdBy: owner }).lean();
        if (!res)
            throw new common_1.NotFoundException('Event not found');
        return { deleted: true };
    }
};
exports.HrService = HrService;
exports.HrService = HrService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(job_schema_1.Job.name)),
    __param(2, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __param(3, (0, mongoose_1.InjectConnection)()),
    __param(4, (0, mongoose_1.InjectModel)(Event.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Connection,
        mongoose_2.Model])
], HrService);
//# sourceMappingURL=hr.service.js.map