import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SavedDocument = Saved & Document;

@Schema({ timestamps: true })
export class Saved {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  user: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Job', required: true, index: true })
  job: Types.ObjectId;
}

export const SavedSchema = SchemaFactory.createForClass(Saved);
SavedSchema.index({ user: 1, job: 1 }, { unique: true });
