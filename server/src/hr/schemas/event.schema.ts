import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as M } from 'mongoose';

export type EventDocument = HydratedDocument<Event>;

@Schema({ timestamps: true })
export class Event {
  @Prop({ required: true }) title: string;

  @Prop({ required: true, enum: ['meeting','interview','training','holiday','deadline','other'], default: 'meeting' })
  type: string;

  @Prop({ enum: ['scheduled','completed','cancelled'], default: 'scheduled' })
  status: string;

  @Prop() description?: string;
  @Prop() location?: string;

  @Prop({ required: true }) start: Date;
  @Prop({ required: true }) end: Date;

  @Prop() organizer?: string;             
  @Prop({ type: [String], default: [] }) attendees: string[];

  @Prop() color?: string;                    

  @Prop({ type: M.Types.ObjectId, ref: 'User', index: true }) createdBy: any;
}
export const EventSchema = SchemaFactory.createForClass(Event);
