import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { createDocument } from 'zod-openapi';

const paths: ZodOpenApiPathsObject = {};

export function registerPath(
  method: string,
  path: string,
  operation: Record<string, unknown>,
): void {
  const existing = paths[path] ?? {};
  paths[path] = { ...existing, [method]: operation };
}

export function generateDocument(): ReturnType<typeof createDocument> {
  return createDocument({
    openapi: '3.1.0',
    info: {
      title: 'Internbot API',
      version: '0.1.0',
      description: 'Internbot backend API',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'Firebase ID Token',
        },
      },
    },
    paths,
  });
}
