import express from "express";
import {
  register,
  login
} from "./auth.controller.js";

const router = express.Router();

// ===================== AUTH ROUTES =====================

// 🔐 Register
router.post("/register", register);

// 🔑 Login
router.post("/login", login);


export default router;