import { Router } from "express";
import { requireAuth, authorizeRoles } from "../middleware/auth";
import {
  addAgentPhotos,
  createAgent,
  deleteAgent,
  getAgent,
  listAgents,
  removeAgentPhoto,
  updateAgent,
} from "../controllers/agent.controller";
import { upload } from "../utils/upload";

const router = Router();

router.use(requireAuth);

router.get("/", listAgents);
router.get("/:id", getAgent);
router.post("/", authorizeRoles("admin"), createAgent);
router.put("/:id", authorizeRoles("admin"), updateAgent);
router.delete("/:id", authorizeRoles("admin"), deleteAgent);

// Motor photos
router.post(
  "/:id/motor-photos",
  requireAuth,
  upload.array("images", 10),
  addAgentPhotos
);
router.delete("/:id/motor-photos", requireAuth, removeAgentPhoto);

export default router;
