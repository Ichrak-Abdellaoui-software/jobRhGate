// server/src/auth/auth.service.ts
import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

import { User, UserDocument } from './schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

// 👉 Inclure 'employee' ici
type Role = 'jobseeker' | 'employer' | 'admin' | 'hr' | 'employee';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly jwt: JwtService,
  ) {}

  private toPublicUser(u: UserDocument | any) {
    const obj = u.toObject ? u.toObject() : u;
    delete obj.password;
    if (obj.avatar) obj.avatarUrl = `/uploads/avatars/${obj.avatar}`;
    return obj;
  }

  private assertInviteIfNeeded(role: Role, dto: RegisterDto) {
    if (role === 'admin') {
      const expected = process.env.ADMIN_INVITE_CODE;
      if (!expected || (dto.adminCode ?? '') !== expected) {
        throw new BadRequestException('Invalid admin invite code');
      }
    }
    if (role === 'hr') {
      const expected = process.env.HR_INVITE_CODE;
      if (!expected || (dto.hrCode ?? '') !== expected) {
        throw new BadRequestException('Invalid HR invite code');
      }
    }
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();

    const exists = await this.userModel.exists({ email });
    if (exists) throw new BadRequestException('Email already registered');

    // rôle demandé + normalisation
    const requested = (dto.role ?? 'jobseeker') as Role;

    // 👉 inclure 'employee' dans la whitelist
    const allowed: Role[] = ['jobseeker', 'employer', 'admin', 'hr', 'employee'];
    let role: Role = allowed.includes(requested) ? requested : 'jobseeker';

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

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase();
    const user = await this.userModel.findOne({ email }).select('+password');
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    return this.toAuth(user);
  }

  async me(userId: string) {
    const u = await this.userModel.findById(userId);
    if (!u) throw new UnauthorizedException('User not found');
    return this.toPublicUser(u);
  }

  private async toAuth(user: UserDocument) {
    const payload = { sub: user._id.toString(), email: user.email, role: user.role };
    const token = await this.jwt.signAsync(payload);
    return { token, user: this.toPublicUser(user) };
  }
}
