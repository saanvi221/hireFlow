import express from "express";
import {
  getMyProfile,
  updateMyProfile,
  getSavedJobs,
  toggleSavedJob,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadResume } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/profile", protect, getMyProfile);
router.put(
  "/profile",
  protect,
  authorizeRoles("candidate"),
  uploadResume,
  updateMyProfile
);
router.get("/saved-jobs", protect, authorizeRoles("candidate"), getSavedJobs);
router.post(
  "/saved-jobs/:jobId",
  protect,
  authorizeRoles("candidate"),
  toggleSavedJob
);

export default router;
