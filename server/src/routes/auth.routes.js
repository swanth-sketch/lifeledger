import { Router } from "express";
import {
  registerUser,
  loginUser,
} from "../controllers/auth.controller.js";
import { ok } from "node:assert";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

export default router;