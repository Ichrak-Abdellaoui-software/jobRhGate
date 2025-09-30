// server/src/jobs/schemas/job.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type JobDocument = HydratedDocument<Job>;

@Schema({ timestamps: true })
export class Job {
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) description: string;

  // ✅ ajoute la propriété
  @Prop() department?: string;

  @Prop({ required: true, enum: ['Full Time','Part Time','Contract','Internship','Temporary'] })
  employmentType: string;

  @Prop({ type: [String], default: [] }) skills: string[];
  @Prop({ type: [String], default: [] }) tags: string[];

  @Prop({
    type: {
      amount: Number,
      currency: { type: String, enum: ['EUR','USD','GBP','TND'] },
      period: { type: String, enum: ['hour','day','week','month','year'] },
      negotiable: Boolean,
    },
  })
  salary?: {
    amount: number;
    currency: 'EUR'|'USD'|'GBP'|'TND';
    period: 'hour'|'day'|'week'|'month'|'year';
    negotiable: boolean;
  };

  @Prop({ type: Number, default: 0 }) commentCount: number;

  @Prop({ type: { city: String, country: String } })
  location?: { city?: string; country?: string };

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  @Prop({ type: String, enum: ['active','draft','closed'], default: 'active' })
  status: string;
}

export const JobSchema = SchemaFactory.createForClass(Job);
