import { Router } from "express";

import { uploadAttachment } from "../controllers/uploadController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

export const uploadRouter = Router();

uploadRouter.use(requireAuth);
uploadRouter.post("/", upload.single("file"), uploadAttachment);
