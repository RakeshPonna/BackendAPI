import { Router } from "express";
import authRoutes from "./auth.routes";
import agentRoutes from "./agent.routes";
import customerRoutes from "./customer.routes";
import technicianRoutes from "./technician.routes";
import images from "./image.routes";
import { upload } from "../utils/upload";
import path from "path";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/agents", agentRoutes);
router.use("/customers", customerRoutes);
router.use("/technicians", technicianRoutes);
router.use("/images", images);

router.post("/upload", requireAuth, upload.single("image"), (req, res) => {
  const file = (req as any).file as Express.Multer.File | undefined;
  if (!file) return res.status(400).json({ message: "No file uploaded" });
  const publicPath = `/uploads/${path.basename(file.path)}`;
  res.status(201).json({ url: publicPath });
});

export default router;
