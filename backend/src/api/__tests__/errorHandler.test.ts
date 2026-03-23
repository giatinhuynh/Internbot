import { describe, it, expect } from 'vitest';
import request from 'supertest';
import express from 'express';
import { z } from 'zod';
import { UnauthorizedError } from '../errors';
import { NotFoundError, ForbiddenError, ConflictError, ValidationError } from '../../domain/errors';
import { errorHandler } from '../middleware/errorHandler';

function createTestApp(): ReturnType<typeof express> {
  const app = express();
  app.get('/unauthorized', () => {
    throw new UnauthorizedError();
  });
  app.get('/not-found', () => {
    throw new NotFoundError('Student 123 not found');
  });
  app.get('/forbidden', () => {
    throw new ForbiddenError();
  });
  app.get('/conflict', () => {
    throw new ConflictError('Already exists');
  });
  app.get('/validation', () => {
    throw new ValidationError('Name required');
  });
  app.get('/zod', () => {
    z.object({ id: z.string() }).parse({});
  });
  app.get('/unexpected', () => {
    throw new Error('something broke');
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  const app = createTestApp();

  it('returns 401 with RFC 9457 body for UnauthorizedError', async () => {
    const res = await request(app).get('/unauthorized');

    expect(res.status).toBe(401);
    expect(res.body).toEqual({
      type: 'UNAUTHORIZED',
      title: 'UnauthorizedError',
      status: 401,
      detail: 'Unauthorized',
    });
  });

  it('returns 404 with RFC 9457 body for NotFoundError', async () => {
    const res = await request(app).get('/not-found');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      type: 'NOT_FOUND',
      title: 'NotFoundError',
      status: 404,
      detail: 'Student 123 not found',
    });
  });

  it('returns 403 with RFC 9457 body for ForbiddenError', async () => {
    const res = await request(app).get('/forbidden');

    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      type: 'FORBIDDEN',
      title: 'ForbiddenError',
      status: 403,
      detail: 'Forbidden',
    });
  });

  it('returns 409 with RFC 9457 body for ConflictError', async () => {
    const res = await request(app).get('/conflict');

    expect(res.status).toBe(409);
    expect(res.body).toEqual({
      type: 'CONFLICT',
      title: 'ConflictError',
      status: 409,
      detail: 'Already exists',
    });
  });

  it('returns 400 with RFC 9457 body for ValidationError', async () => {
    const res = await request(app).get('/validation');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      type: 'VALIDATION_ERROR',
      title: 'ValidationError',
      status: 400,
      detail: 'Name required',
    });
  });

  it('returns 400 with RFC 9457 body and errors for ZodError', async () => {
    const res = await request(app).get('/zod');
    const body = res.body as {
      type: string;
      title: string;
      status: number;
      detail: string;
      errors: unknown[];
    };

    expect(res.status).toBe(400);
    expect(body.type).toBe('VALIDATION_ERROR');
    expect(body.title).toBe('Validation Error');
    expect(body.status).toBe(400);
    expect(body.detail).toBe('Request validation failed');
    expect(body.errors).toBeInstanceOf(Array);
    expect(body.errors.length).toBeGreaterThan(0);
  });

  it('returns 500 with RFC 9457 body for unknown errors without leaking details', async () => {
    const res = await request(app).get('/unexpected');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      type: 'INTERNAL_ERROR',
      title: 'Internal Server Error',
      status: 500,
      detail: 'Internal server error',
    });
  });
});
