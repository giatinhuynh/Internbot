import type { Request, Response } from "express";

export function healthcheckHandler(_req: Request, res: Response) {
  res.status(200).json({ status: "ok" });
}
