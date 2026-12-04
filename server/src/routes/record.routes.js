import { Router } from "express";
import {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
  getDeletedRecords,
  restoreRecord,
} from "../controllers/record.controller.js";

import { authenticateUser } from "../middleware/auth.middleware.js";

const router = Router();

// All routes require authentication
router.use(authenticateUser);

// Create a new record
router.post("/", createRecord);

// Get all active records
router.get("/", getAllRecords);

// Get deleted records (Trash)
router.get("/trash", getDeletedRecords);

// Get a specific record by ID
router.get("/:id", getRecordById);

// Update a specific record
router.put("/:id", updateRecord);

// Move a specific record to trash
router.delete("/:id", deleteRecord);

// Restore a deleted record
router.patch("/:id/restore", restoreRecord);

export default router;