// server/src/auth/schemas/user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;
export type UserRole = 'jobseeker' | 'employer' | 'admin' | 'hr' | 'employee';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true }) name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  // penser à .select('+password') quand tu veux lire le hash
  @Prop({ required: true, select: false })
  password: string;

  @Prop({
    type: String,
    enum: ['jobseeker', 'employer', 'admin', 'hr', 'employee'], // 👈 ajout de 'employee'
    default: 'jobseeker',
    index: true,
  })
  role: UserRole;

  @Prop() avatar?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
