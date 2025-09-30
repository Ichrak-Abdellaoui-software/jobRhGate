// Type partagé pour éviter les divergences d'import
export type ContractType = 'CDI' | 'CDD' | 'Freelance' | 'Stage' | 'Temps partiel';

export type Employee = {
  _id: string;
  name: string;
  email: string;

  department?: string;
  designation?: string;
  salary?: number | string;
  startDate?: string; 
  phone?: string;
  notes?: string;

  contractType?: ContractType;
  imageUrl?: string;
  status?: 'active' | 'leave';

  createdAt?: string;
};
export type RHEventType = 'meeting'|'interview'|'training'|'holiday'|'deadline'|'other';
export type RHEventStatus = 'scheduled'|'completed'|'cancelled';

export type RHEvent = {
  _id?: string;
  title: string;
  type: RHEventType;
  status: RHEventStatus;
  description?: string;
  location?: string;
  start: string | Date;
  end: string | Date;
  organizer?: string;
  attendees: string[];
  color?: string;
  createdAt?: string;
};
