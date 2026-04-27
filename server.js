import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { authRouter } from "./src/routes/authRoutes.js";
import { taskRouter } from "./src/routes/taskRoutes.js";
import { uploadRouter } from "./src/routes/uploadRoutes.js";
import { errorHandler, notFoundHandler } from "./src/middleware/errorMiddleware.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  process.env.DEVELOPMENT_URL,
  process.env.PRODUCTION_URL,
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
]
  .filter(Boolean);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("CORS blocked"));
    },
    credentials: true,
  }),
);

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, service: "work-server" });
});

app.use("/api/auth", authRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/uploads", uploadRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export { app };
