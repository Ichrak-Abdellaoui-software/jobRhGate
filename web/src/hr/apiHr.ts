import api from '../api';

export type HrJobUpdate = Partial<{
  title: string;
  department: string;
  employmentType: string;
  status: 'active' | 'draft' | 'closed';
  location: { city?: string; country?: string };
  description: string;
  tags: string[];
  salary: { amount: number; currency: string; period: string; negotiable?: boolean };
}>;

export const hrApi = {
  // JOBS
  list(q?: string) { return api.get('/hr/jobs', { params: { q: q ?? '' } }); },
  create(payload: any) { return api.post('/hr/jobs', payload); },
  update(id: string, patch: HrJobUpdate) { return api.patch(`/hr/jobs/${id}`, patch); },
  remove(id: string) { return api.delete(`/hr/jobs/${id}`); },

  // APPLICATIONS
  listApps: (params?: any) => api.get('/hr/applications', { params }),
  listCandidates: (params?: any) => api.get('/hr/applications', { params }),
  setAppStatus: (id: string, status: 'accepted'|'rejected'|'pending', note?: string) =>
    api.patch(`/hr/applications/${id}/status`, { status, note }),
  hire: (id: string, payload?: any) => api.post(`/hr/applications/${id}/hire`, payload),

  // EMPLOYEES
  listEmployees: (params?: any) => api.get('/hr/employees', { params }),
  createEmployee: (payload: any) => api.post('/hr/employees', payload),
  updateEmployee: (id: string, payload: any) => api.patch(`/hr/employees/${id}`, payload),
  removeEmployee: (id: string) => api.delete(`/hr/employees/${id}`),

  employees: {
    read: (id: string) => api.get(`/hr/employees/${id}`),
    list: (q?: string) => api.get('/hr/employees', { params: { q } }),
    create: (payload: any) => api.post('/hr/employees', payload),
    update: (id: string, body: any) => api.patch(`/hr/employees/${id}`, body),
    updateMultipart: (id: string, fd: FormData) =>
      api.patch(`/hr/employees/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }),
    remove: (id: string) => api.delete(`/hr/employees/${id}`),
  },
  events: {
    list: (month?: string) => api.get('/hr/events', { params: { month } }),
    create: (body: any) => api.post('/hr/events', body),
    update: (id: string, body: any) => api.patch(`/hr/events/${id}`, body),
    remove: (id: string) => api.delete(`/hr/events/${id}`),
  },
 
  reports() { return api.get('/hr/reports'); },
};

export default hrApi;
