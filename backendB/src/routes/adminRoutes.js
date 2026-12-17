import { Router } from "express";
import { createStaffAccount } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = Router();
router.post("/users", protect, authorize("admin"), createStaffAccount);

export default router;
