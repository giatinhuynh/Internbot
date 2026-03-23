import type { Request, Response, NextFunction, RequestHandler } from 'express';
import type { Actor } from '../../application/actor';
import { UnauthorizedError } from '../errors';

export interface TokenVerifier {
  verify: (authorizationHeader: string | undefined) => Promise<Actor>;
}

declare module 'express' {
  interface Request {
    user?: Actor;
  }
}

/**
 * Creates Express middleware that verifies auth tokens.
 * Attaches decoded user to req.user.
 * Use on protected routes: app.get('/users', createAuthMiddleware(firebaseTokenVerifier), handler)
 */
export function createAuthMiddleware(tokenVerifier: TokenVerifier): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      req.user = await tokenVerifier.verify(req.headers.authorization);
      next();
    } catch {
      throw new UnauthorizedError();
    }
  };
}
