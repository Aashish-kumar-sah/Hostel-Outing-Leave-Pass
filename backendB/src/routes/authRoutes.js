import { Router } from "express";
import { register, login, me, logout, requestPasswordReset, resetPassword, updateMe, deleteMe } from "../controllers/authController.js";
import {protect} from "../middleware/authMiddleware.js";
const router = Router();

router.post("/register", register);
router.post("/login",login);
router.post("/forgot-password", requestPasswordReset);
router.post("/reset-password", resetPassword);

router.post("/logout", logout);
router.get("/me", protect, me)
router.put("/me", protect, updateMe);
router.delete("/me", protect, deleteMe);

export default router;
