import express from "express";
import { getAllApplications, getAllUsers } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/applications", getAllApplications);
router.get("/users", getAllUsers);

export default router;
