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
exports.AuthService = void 0;
// server/src/auth/auth.service.ts
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const jwt_1 = require("@nestjs/jwt");
const user_schema_1 = require("./schemas/user.schema");
let AuthService = class AuthService {
    constructor(userModel, jwt) {
        this.userModel = userModel;
        this.jwt = jwt;
    }
    toPublicUser(u) {
        const obj = u.toObject ? u.toObject() : u;
        delete obj.password;
        if (obj.avatar)
            obj.avatarUrl = `/uploads/avatars/${obj.avatar}`;
        return obj;
    }
    assertInviteIfNeeded(role, dto) {
        if (role === 'admin') {
            const expected = process.env.ADMIN_INVITE_CODE;
            if (!expected || (dto.adminCode ?? '') !== expected) {
                throw new common_1.BadRequestException('Invalid admin invite code');
            }
        }
        if (role === 'hr') {
            const expected = process.env.HR_INVITE_CODE;
            if (!expected || (dto.hrCode ?? '') !== expected) {
                throw new common_1.BadRequestException('Invalid HR invite code');
            }
        }
    }
    async register(dto) {
        const email = dto.email.toLowerCase();
        const exists = await this.userModel.exists({ email });
        if (exists)
            throw new common_1.BadRequestException('Email already registered');
        // rôle demandé + normalisation
        const requested = (dto.role ?? 'jobseeker');
        // 👉 inclure 'employee' dans la whitelist
        const allowed = ['jobseeker', 'employer', 'admin', 'hr', 'employee'];
        let role = allowed.includes(requested) ? requested : 'jobseeker';
        // (optionnel) si tu veux empêcher la création d'employee via /auth/register public :
        // if (role === 'employee') role = 'jobseeker';
        // codes d’invitation si nécessaire
        this.assertInviteIfNeeded(role, dto);
        const hash = await bcrypt.hash(dto.password, 10);
        const user = await this.userModel.create({
            name: dto.name,
            email,
            password: hash,
            role,
        });
        return this.toAuth(user);
    }
    async login(dto) {
        const email = dto.email.toLowerCase();
        const user = await this.userModel.findOne({ email }).select('+password');
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const ok = await bcrypt.compare(dto.password, user.password);
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        return this.toAuth(user);
    }
    async me(userId) {
        const u = await this.userModel.findById(userId);
        if (!u)
            throw new common_1.UnauthorizedException('User not found');
        return this.toPublicUser(u);
    }
    async toAuth(user) {
        const payload = { sub: user._id.toString(), email: user.email, role: user.role };
        const token = await this.jwt.signAsync(payload);
        return { token, user: this.toPublicUser(user) };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map