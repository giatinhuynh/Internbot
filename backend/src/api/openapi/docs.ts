import { Router } from 'express';
import { apiReference } from '@scalar/express-api-reference';
import { generateDocument } from './registry';

const router = Router();

// Cache the generated spec — regenerated only on cold start
let cachedSpec: ReturnType<typeof generateDocument> | null = null;

router.get('/openapi.json', (_req, res) => {
  cachedSpec ??= generateDocument();
  res.json(cachedSpec);
});

router.use(
  '/docs',
  apiReference({
    spec: { url: '/openapi.json' },
    theme: 'kepler',
  }),
);

export { router as docsRouter };
