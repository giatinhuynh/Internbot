import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { registerRoute } from './openapi/registerRoute';
import { docsRouter } from './openapi/docs';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

// API docs
app.use(docsRouter);

// Routes — registerRoute handles both Express + OpenAPI in one call
registerRoute(app, 'get', '/healthcheck', {
  summary: 'Health check',
  responses: {
    200: {
      description: 'Service is healthy',
      content: {
        'application/json': {
          schema: z.object({ status: z.literal('ok') }),
        },
      },
    },
  },
  handler: (_req, res) => {
    res.status(200).json({ status: 'ok' });
  },
});

// Add routes here. Example:
// import { createUnitOfWork } from '../infrastructure/firestore/firestoreUnitOfWork';
// import { firebaseTokenVerifier } from '../infrastructure/auth/verifyIdToken';
// const authMiddleware = createAuthMiddleware(firebaseTokenVerifier);
//
// registerRoute(app, "post", "/users", {
//   summary: "Create a user",
//   security: [{ bearerAuth: [] }],
//   request: {
//     body: { content: { "application/json": { schema: CreateUserRequestSchema } } },
//   },
//   responses: {
//     201: { description: "User created", content: { "application/json": { schema: UserResponseSchema } } },
//     401: { description: "Unauthorized", content: { "application/json": { schema: ProblemDetailSchema } } },
//   },
//   middleware: [authMiddleware],
//   handler: createUserHandler(createUnitOfWork),
// });

// Error handler must be registered after all routes
app.use(errorHandler);

export { app };
