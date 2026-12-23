import { Router } from "express";
import { authorize } from "../middleware/roleMiddleware.js";
import {
  createPassRequest,
  attachPassFiles,
  deletePassRequest,
  getPass,
  getPasses,
  reviewPassRequest,
  updatePassRequest,
} from "../controllers/passController.js";

const router = Router();

router.use(authorize("student", "warden", "admin"));
router.get("/", getPasses);
router.get("/:id", getPass);
router.post("/", authorize("student"), createPassRequest);
router.post("/:id/attachments", attachPassFiles);
router.put("/:id", authorize("student"), updatePassRequest);
router.delete("/:id", authorize("student", "admin"), deletePassRequest);
router.patch("/:id/review", authorize("warden", "admin"), reviewPassRequest);

export default router;
