// server/src/applications/schemas/application.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ApplicationDocument = HydratedDocument<Application>;

@Schema({ timestamps: true })
export class Application {
  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  job: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  candidate: Types.ObjectId;

  @Prop({ type: String, enum: ['pending','interviewing','accepted','rejected','hired'], default: 'pending' })
  status: string;

  @Prop() notes?: string;
}

export const ApplicationSchema = SchemaFactory.createForClass(Application);
ApplicationSchema.index({ job: 1, candidate: 1 }, { unique: true }); // 1 candidature/job
