import type { Request, Response, NextFunction } from "express";
import { verifyIdToken } from "../../infrastructure/auth/verifyIdToken";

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
  res: Response,
  next: NextFunction,
) {
  try {
    const decoded = await verifyIdToken(req.headers.authorization);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
}
