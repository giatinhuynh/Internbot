import { onRequest } from 'firebase-functions/v2/https';
import { app } from './api/app';

// HTTP API — single Express app (fat lambda pattern)
// All HTTP routes go through this one function.
export const api = onRequest(app);

// Event triggers — one function per trigger (thin lambda pattern)
// export { onUserCreated } from './triggers/onUserCreated';
