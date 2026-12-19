import express from "express";
import {
  getJobs,
  getMyJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
} from "../controllers/jobController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { validate } from "../middleware/validate.js";
import { createJobSchema } from "../validators/schemas.js";

const router = express.Router();

router.get("/", getJobs);
router.get("/my", protect, authorizeRoles("recruiter"), getMyJobs);
router.get("/:id", getJobById);
router.post("/", protect, authorizeRoles("recruiter"), validate(createJobSchema), createJob);
router.patch("/:id", protect, authorizeRoles("recruiter", "admin"), updateJob);
router.delete("/:id", protect, authorizeRoles("recruiter", "admin"), deleteJob);

export default router;
