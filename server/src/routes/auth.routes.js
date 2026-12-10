import { Router } from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
} from "../controllers/auth.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";

const router = Router();

// Public authentication routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected profile route
router.get("/profile", authenticateUser, getUserProfile);

// Update the authenticated user's profile
router.put("/profile", authenticateUser, updateUserProfile);

// Change password for the authenticated user
router.patch("/change-password", authenticateUser, changePassword);

export default router;