import { Router } from "express";
import { createStaffAccount, getUsers, removeUser, updateUser } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/roleMiddleware.js";

const router = Router();
router.get("/users", protect, authorize("admin"), getUsers);
router.post("/users", protect, authorize("admin"), createStaffAccount);
router.put("/users/:id", protect, authorize("admin"), updateUser);
router.delete("/users/:id", protect, authorize("admin"), removeUser);

export default router;
