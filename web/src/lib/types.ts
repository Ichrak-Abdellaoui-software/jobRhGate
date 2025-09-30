export type UserLite = { _id: string; name: string; email: string; avatarUrl?: string };
export type Job = {
  _id: string;
  title: string;
  description: string;
  employmentType: string;
  skills: string[];
  tags: string[];
  salary?: { amount: number; currency: string; period: string; negotiable: boolean };
  location?: { city?: string; country?: string };
  createdAt: string;
  createdBy: UserLite; // <<<<<< reçoit populate()
};
