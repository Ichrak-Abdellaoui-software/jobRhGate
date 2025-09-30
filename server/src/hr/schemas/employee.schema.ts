import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EmployeeDocument = HydratedDocument<Employee>;

@Schema({ timestamps: true })
export class Employee {
  @Prop({ required: true }) name: string;
  @Prop({ required: true, lowercase: true, trim: true }) email: string;

  @Prop() department?: string;
  @Prop() designation?: string;

  @Prop() salary?: number;
  @Prop() dob?: Date;

  @Prop() image?: string; // filename
  @Prop() imageUrl?: string; // pré-calculé côté service

  @Prop({ type: Types.ObjectId, ref: 'User' }) user?: Types.ObjectId; // compte de login
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) createdBy: Types.ObjectId;
  // server/src/hr/schemas/employee.schema.ts


  @Prop() phone?: string;

  @Prop() notes?: string;

  // 👇 NOUVEAU
  @Prop({ type: String, enum: ['active', 'onleave'], default: 'active', index: true })
  status: 'active' | 'onleave';

  @Prop() manager?: string;


  @Prop() contractType?: 'CDI' | 'CDD' | 'Freelance' | 'Stage' | 'Alternance';
  @Prop() startDate?: Date;

}





export const EmployeeSchema = SchemaFactory.createForClass(Employee);
