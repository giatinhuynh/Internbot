import express from "express";
import cors from "cors";
import { healthcheckHandler } from "./healthcheck";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

// Routes
app.get("/healthcheck", healthcheckHandler);

// Add routes here:
// app.post('/users', authMiddleware, createUserHandler);
// app.get('/internships', authMiddleware, getInternshipsHandler);

// Error handler must be registered after all routes
app.use(errorHandler);

export { app };
