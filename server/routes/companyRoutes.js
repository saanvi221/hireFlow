import express from "express";
import {
  registerCompany,
  getMyCompanies,
  getAllCompanies,
  verifyCompany,
} from "../controllers/companyController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";
import { uploadLogo } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/", protect, authorizeRoles("recruiter"), uploadLogo, registerCompany);
router.get("/my", protect, authorizeRoles("recruiter"), getMyCompanies);
router.get("/", protect, authorizeRoles("admin"), getAllCompanies);
router.patch("/:id/verify", protect, authorizeRoles("admin"), verifyCompany);

export default router;
