import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../auth/schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly model: Model<UserDocument>) {}

  async me(id: string) {
    const u = await this.model
      .findById(new Types.ObjectId(id))
      .select('-password')
      .lean();
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async updateProfile(userId: string, body: { name?: string; role?: 'employer' | 'jobseeker' }) {
    const u = await this.model
      .findByIdAndUpdate(new Types.ObjectId(userId), { $set: body }, { new: true })
      .select('-password')
      .lean();
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  async updateAvatar(userId: string, filename?: string) {
    if (!filename) throw new BadRequestException('No file uploaded');
    const u = await this.model
      .findByIdAndUpdate(new Types.ObjectId(userId), { $set: { avatar: filename } }, { new: true })
      .select('-password')
      .lean();
    if (!u) throw new NotFoundException('User not found');
    return u;
  }

  // (optionnel, si tu l’utilises ailleurs)
  async setAvatar(id: string, filename: string) {
    const u = await this.model
      .findByIdAndUpdate(new Types.ObjectId(id), { avatar: filename }, { new: true })
      .select('-password')
      .lean();
    if (!u) throw new NotFoundException('User not found');
    return u;
  }
}
