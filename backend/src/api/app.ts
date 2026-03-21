import express from "express";
import cors from "cors";
import { healthcheckHandler } from "./healthcheck";

const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

// Routes
app.get("/healthcheck", healthcheckHandler);

// Add routes here:
// app.post('/users', authMiddleware, createUserHandler);
// app.get('/internships', authMiddleware, getInternshipsHandler);

export { app };
