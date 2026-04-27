import { Router } from "express";

import { getCurrentUser, googleAuth } from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

export const authRouter = Router();

authRouter.post("/google", googleAuth);
authRouter.get("/me", requireAuth, getCurrentUser);
