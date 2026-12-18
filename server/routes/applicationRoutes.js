import express from "express";
import {
  applyToJob,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  updateApplicationStatus,
} from "../controllers/applicationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("candidate"), uploadResume, applyToJob);
router.get("/my", protect, authorizeRoles("candidate"), getMyApplications);
router.get("/recruiter", protect, authorizeRoles("recruiter", "admin"), getRecruiterApplications);
router.get("/job/:jobId", protect, authorizeRoles("recruiter"), getJobApplications);
router.patch("/:id/status", protect, authorizeRoles("recruiter"), updateApplicationStatus);

export default router;
