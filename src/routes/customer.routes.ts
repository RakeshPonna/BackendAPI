import { Router } from "express";
import { requireAuth, authorizeRoles } from "../middleware/auth";
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  listCustomers,
  updateCustomer,
  addMotorPhotos,
  removeMotorPhoto,
} from "../controllers/customer.controller";
import { upload } from "../utils/upload";

const router = Router();

router.use(requireAuth);

router.get("/", listCustomers);
router.get("/:id", getCustomer);
router.post("/", authorizeRoles("admin"), createCustomer);
router.put("/:id", authorizeRoles("admin"), updateCustomer);
router.delete("/:id", authorizeRoles("admin"), deleteCustomer);

// Motor photos
router.post(
  "/:id/motor-photos",
  requireAuth,
  upload.array("images", 10),
  addMotorPhotos
);
router.delete("/:id/motor-photos", requireAuth, removeMotorPhoto);

export default router;
