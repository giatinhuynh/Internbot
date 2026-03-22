import { z } from "zod";

export const ProblemDetailSchema = z
  .object({
    type: z.string().meta({ example: "NOT_FOUND" }),
    title: z.string().meta({ example: "NotFoundError" }),
    status: z.number().int().meta({ example: 404 }),
    detail: z.string().meta({ example: "Not found" }),
  })
  .meta({ id: "ProblemDetail" });
