import 'express';

export interface JwtUserPayload {
  sub: number;
  email: string;
  role: string;
}

declare module 'express' {
  interface Request {
    user?: JwtUserPayload;
  }
}