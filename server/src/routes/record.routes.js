import { Router } from "express";
import {
  createRecord,
  getAllRecords,
  getRecordById,
} from "../controllers/record.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(authenticateUser);

// Create a new record
router.post("/", createRecord);

// Get all records
router.get("/", getAllRecords);

// Get a specific record by ID
router.get("/:id", getRecordById);

export default router;