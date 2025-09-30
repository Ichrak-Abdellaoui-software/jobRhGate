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
exports.JobsService = void 0;
// server/src/jobs/jobs.service.ts
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const job_schema_1 = require("./schemas/job.schema");
// NEW
const saved_schema_1 = require("./schemas/saved.schema");
const comment_schema_1 = require("./schemas/comment.schema");
function withAvatarUrl(u) {
    if (!u)
        return u;
    return { ...u, avatarUrl: u.avatar ? `/uploads/avatars/${u.avatar}` : undefined };
}
let JobsService = class JobsService {
    constructor(jobModel, savedModel, commentModel) {
        this.jobModel = jobModel;
        this.savedModel = savedModel;
        this.commentModel = commentModel;
    }
    // ---------- CREATE ----------
    async create(dto, userId) {
        if (!userId)
            throw new common_1.BadRequestException('Missing user id');
        const doc = await this.jobModel.create({
            ...dto,
            createdBy: new mongoose_2.Types.ObjectId(userId),
        });
        const job = await this.jobModel
            .findById(doc._id)
            .populate('createdBy', 'name email role avatar')
            .lean();
        return { ...job, createdBy: withAvatarUrl(job?.createdBy) };
    }
    // ---------- LIST (filters + pagination) ----------
    async findAll(query) {
        const { q, type, tag, city, country, page = 1, limit = 12 } = query;
        const filter = {};
        if (q) {
            const re = new RegExp(q, 'i');
            filter.$or = [
                { title: re },
                { description: re },
                { tags: { $in: [re] } },
                { skills: { $in: [re] } },
            ];
        }
        if (type)
            filter.employmentType = type;
        if (tag)
            filter.tags = { $in: [new RegExp(tag, 'i')] };
        if (city)
            filter['location.city'] = new RegExp(city, 'i');
        if (country)
            filter['location.country'] = new RegExp(country, 'i');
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
    async findOne(id) {
        const job = await this.jobModel
            .findById(id)
            .populate('createdBy', 'name email role avatar')
            .lean();
        if (!job)
            throw new common_1.NotFoundException('Job not found');
        return { ...job, createdBy: withAvatarUrl(job.createdBy) };
    }
    // ---------- LIST MINE ----------
    async listMine(userId) {
        const rows = await this.jobModel
            .find({ createdBy: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .populate('createdBy', 'name email role avatar')
            .lean();
        return rows.map((j) => ({ ...j, createdBy: withAvatarUrl(j.createdBy) }));
    }
    // ---------- UPDATE ----------
    async update(id, dto, userId) {
        const updated = await this.jobModel
            .findOneAndUpdate({ _id: new mongoose_2.Types.ObjectId(id), createdBy: new mongoose_2.Types.ObjectId(userId) }, dto, { new: true })
            .populate('createdBy', 'name email role avatar')
            .lean();
        if (!updated)
            throw new common_1.NotFoundException('Job not found or not owned');
        return { ...updated, createdBy: withAvatarUrl(updated.createdBy) };
    }
    // ---------- DELETE ----------
    async remove(id, userId) {
        const res = await this.jobModel.findOneAndDelete({
            _id: new mongoose_2.Types.ObjectId(id),
            createdBy: new mongoose_2.Types.ObjectId(userId),
        });
        if (!res)
            throw new common_1.NotFoundException('Job not found or not owned');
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
    async toggleSave(jobId, userId) {
        const where = { job: new mongoose_2.Types.ObjectId(jobId), user: new mongoose_2.Types.ObjectId(userId) };
        const existing = await this.savedModel.findOne(where);
        if (existing) {
            await this.savedModel.deleteOne({ _id: existing._id });
            return { saved: false };
        }
        await this.savedModel.create(where);
        return { saved: true };
    }
    async listSaved(userId) {
        const rows = await this.savedModel
            .find({ user: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .populate({
            path: 'job',
            populate: { path: 'createdBy', select: 'name email role avatar' },
        })
            .lean();
        return rows
            .map(r => r.job)
            .filter(Boolean)
            .map((j) => ({ ...j, createdBy: withAvatarUrl(j.createdBy) }));
    }
    async savedIds(userId) {
        const rows = await this.savedModel.find({ user: new mongoose_2.Types.ObjectId(userId) }).select('job').lean();
        return rows.map(r => String(r.job));
    }
    // ---- COMMENTS ----
    async listComments(jobId) {
        const rows = await this.commentModel
            .find({ job: new mongoose_2.Types.ObjectId(jobId) })
            .sort({ createdAt: -1 })
            .populate('author', 'name email avatar')
            .lean();
        return rows.map(c => ({ ...c, author: withAvatarUrl(c.author) }));
    }
    async addComment(jobId, userId, dto) {
        const created = await this.commentModel.create({
            job: new mongoose_2.Types.ObjectId(jobId),
            author: new mongoose_2.Types.ObjectId(userId),
            text: dto.text,
        });
        const full = await this.commentModel
            .findById(created._id)
            .populate('author', 'name email avatar')
            .lean();
        return { ...full, author: withAvatarUrl(full?.author) };
    }
    async removeComment(commentId, userId) {
        const doc = await this.commentModel.findById(commentId);
        if (!doc)
            throw new common_1.NotFoundException('Comment not found');
        if (String(doc.author) !== String(userId)) {
            throw new common_1.BadRequestException('Not allowed');
        }
        await this.commentModel.deleteOne({ _id: doc._id });
        return { deleted: true };
    }
};
exports.JobsService = JobsService;
exports.JobsService = JobsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(job_schema_1.Job.name)),
    __param(1, (0, mongoose_1.InjectModel)(saved_schema_1.Saved.name)),
    __param(2, (0, mongoose_1.InjectModel)(comment_schema_1.Comment.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], JobsService);
//# sourceMappingURL=jobs.service.js.map