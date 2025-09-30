import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AdminDocument = Admin & Document;

@Schema({ timestamps: true })
export class Admin {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  user: Types.ObjectId;

  // Permissions "simples" si tu veux affiner plus tard
  @Prop({ type: [String], default: ['users.read','users.write','jobs.read','jobs.write'] })
  permissions: string[];
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
