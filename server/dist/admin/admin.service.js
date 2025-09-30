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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const user_schema_1 = require("../auth/schemas/user.schema");
const job_schema_1 = require("../jobs/schemas/job.schema");
let AdminService = class AdminService {
    constructor(users, jobs, conn) {
        this.users = users;
        this.jobs = jobs;
        this.conn = conn;
    }
    async metrics() {
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        let applications = 0;
        try {
            const exists = await this.conn.db
                .listCollections({ name: 'applications' }, { nameOnly: true })
                .hasNext();
            if (exists)
                applications = await this.conn.db.collection('applications').countDocuments();
        }
        catch { }
        const [users, jobs, todayJobs] = await Promise.all([
            this.users.countDocuments(),
            this.jobs.countDocuments(),
            this.jobs.countDocuments({ createdAt: { $gte: startOfToday } }),
        ]);
        return { users, jobs, applications, todayJobs };
    }
    // ---------- USERS CRUD ----------
    async listUsers(q, role, page = 1, limit = 50) {
        const filter = {};
        if (q) {
            const re = new RegExp(q, 'i');
            filter.$or = [{ name: re }, { email: re }];
        }
        if (role)
            filter.role = role;
        const p = Math.max(1, Number(page) || 1);
        const l = Math.min(100, Math.max(1, Number(limit) || 50));
        const [items, total] = await Promise.all([
            this.users.find(filter).select('-password').sort({ createdAt: -1 }).skip((p - 1) * l).limit(l).lean(),
            this.users.countDocuments(filter),
        ]);
        return { items, total, page: p, pages: Math.ceil(total / l) };
    }
    async createUser(dto) {
        if (await this.users.findOne({ email: dto.email })) {
            throw new common_1.BadRequestException('Email already registered');
        }
        const password = await bcrypt.hash(dto.password, 10);
        const doc = await this.users.create({ ...dto, password });
        const { password: _pw, ...plain } = doc.toObject();
        return plain;
    }
    async updateUser(id, dto) {
        const $set = { ...dto };
        if (dto.password)
            $set.password = await bcrypt.hash(dto.password, 10);
        const updated = await this.users.findByIdAndUpdate(id, { $set }, { new: true })
            .select('-password').lean();
        if (!updated)
            throw new common_1.NotFoundException('User not found');
        return updated;
    }
    async deleteUser(id) {
        const oid = mongoose_2.Types.ObjectId.isValid(id) ? new mongoose_2.Types.ObjectId(id) : id;
        try {
            const exists = await this.conn.db
                .listCollections({ name: 'applications' }, { nameOnly: true })
                .hasNext();
            if (exists) {
                await this.conn.db.collection('applications').deleteMany({ applicant: oid });
            }
        }
        catch { }
        await this.jobs.deleteMany({ createdBy: oid });
        const res = await this.users.findByIdAndDelete(id).lean();
        if (!res)
            throw new common_1.NotFoundException('User not found');
        return { deleted: true };
    }
    async listJobs(q, page = 1, limit = 50) {
        const filter = {};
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
    async getJob(id) {
        const doc = await this.jobs.findById(id).lean();
        if (!doc)
            throw new common_1.NotFoundException('Job not found');
        return doc;
    }
    async updateJob(id, dto) {
        const updated = await this.jobs.findByIdAndUpdate(id, { $set: dto }, { new: true }).lean();
        if (!updated)
            throw new common_1.NotFoundException('Job not found');
        return updated;
    }
    async deleteJob(id) {
        const res = await this.jobs.findByIdAndDelete(id).lean();
        if (!res)
            throw new common_1.NotFoundException('Job not found');
        return { deleted: true };
    }
    // ---------- CHARTS ----------
    async dailyCountsMongoose(model, days = 30) {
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
        return this.fillMissingDays(since, rows.map((r) => ({ date: r._id, count: r.count })));
    }
    async dailyCountsNative(collectionName, days = 30) {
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
        return this.fillMissingDays(since, rows.map((r) => ({ date: r._id, count: r.count })));
    }
    fillMissingDays(since, points) {
        const map = new Map(points.map(p => [p.date, p.count]));
        const out = [];
        const d = new Date(since);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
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
        if (!exists)
            return [];
        return this.dailyCountsNative('applications', days);
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(job_schema_1.Job.name)),
    __param(2, (0, mongoose_1.InjectConnection)()),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Connection])
], AdminService);
//# sourceMappingURL=admin.service.js.map