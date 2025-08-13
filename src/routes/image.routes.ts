// routes/imageRoutes.ts
import { Router } from "express";

import {
  uploadImage,
  getImage,
  uploadImages,
} from "../controllers/imageController";
import { imageUpload } from "../utils/imageupload";

const router = Router();

// Upload endpoint: field name is "image"
router.post("/upload", imageUpload.single("image"), uploadImage);

router.post("/bulkupload", imageUpload.array("images", 10), uploadImages);

// Retrieve endpoint: /image/:id
router.get("/image/:id", getImage);

export default router;
