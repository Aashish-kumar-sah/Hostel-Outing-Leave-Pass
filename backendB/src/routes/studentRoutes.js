import { Router } from "express";
import { getStudents, getStudentsById,createStudent, updateStudent,deleteStudents } from "../controllers/studentControllers.js";
import { authorize } from "../middleware/roleMiddleware.js";
const router = Router();

router.get("/", getStudents);
router.get("/:id", getStudentsById);

router.post("/", authorize("admin", "warden"), createStudent);
router.put("/:id", authorize("admin", "warden"), updateStudent);

router.delete("/:id", authorize("admin"), deleteStudents);


export default router;