import { Router } from "express";
import { getDashboardSummary } from "../controllers/dashboard.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = Router();

// Protect all dashboard endpoints
router.use(authenticateUser);

// Dashboard summary
router.get("/summary", getDashboardSummary);

export default router;