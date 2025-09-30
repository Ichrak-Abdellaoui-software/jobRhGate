import 'express';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      sub: string;          // user id
      email?: string;
      role?: 'admin' | 'hr' | 'employer' | 'jobseeker' | string;
    };
  }
}
