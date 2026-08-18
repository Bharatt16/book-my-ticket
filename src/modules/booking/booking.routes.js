import express from "express";
import { bookSeat } from "./booking.controller.js";
import { authenticate } from "../auth/auth.middleware.js";

const router = express.Router();

router.put("/:id", authenticate, bookSeat);

export default router;