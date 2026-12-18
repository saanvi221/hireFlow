import express from "express";
import { getRecruiterAnalytics, getAdminAnalytics } from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/recruiter", protect, authorizeRoles("recruiter"), getRecruiterAnalytics);
router.get("/admin", protect, authorizeRoles("admin"), getAdminAnalytics);

export default router;
