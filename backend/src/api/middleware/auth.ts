import type { Request, Response, NextFunction } from "express";
import { verifyIdToken } from "../../infrastructure/auth/verifyIdToken";
import { UnauthorizedError } from "../../domain/errors";

declare module "express" {
  interface Request {
    user?: import("firebase-admin/auth").DecodedIdToken;
  }
}

/**
 * Express middleware that verifies Firebase Auth ID token.
 * Attaches decoded token to req.user.
 * Use on protected routes: app.get('/users', authMiddleware, handler)
 */
export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  try {
    req.user = await verifyIdToken(req.headers.authorization);
    next();
  } catch {
    throw new UnauthorizedError();
  }
}
