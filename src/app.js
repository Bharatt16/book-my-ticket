import express from "express";
import { dirname } from "path";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import { pool } from "./common/db/pg.js";
import bookingRoutes from "./modules/booking/booking.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";

const __dirname = dirname(fileURLToPath(import.meta.url));// Provides the directory name of the current module.

const app = new express();

// middlewares
app.use(cors()); 
app.use(express.json());
app.use(express.static("public"));

// serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

//get all seats
app.get("/seats", async (req, res) => {
  const showId = req.query.show;

  const result = await pool.query(
    "SELECT * FROM seats WHERE show_id = $1 ORDER BY id ASC",
    [showId]
  );

  res.json(result.rows);
});

// 🎬 GET ALL SHOWS
app.get("/shows", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM shows");
    res.json(result.rows);
  } catch (err) {
    console.log(err);
    res.sendStatus(500);
  }
});

//  plug booking routes
app.use("/", bookingRoutes);

app.use("/auth", authRoutes);

export default app;