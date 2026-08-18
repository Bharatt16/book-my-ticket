import { pool } from "../../common/db/pg.js";

export const bookSeat = async (req, res) => {
  // 🔌 Always get connection outside try (so we can release in finally)
  const conn = await pool.connect();

  try {
    // 📥 Get seat id from params
    const id = req.params.id;

    // 👤 Get logged-in user name from JWT (set in auth middleware)
    const userName = req.user.name;

    // 🎬 Get show id from query (VERY IMPORTANT for multi-show support)
    const showId = req.query.show;

    // ❌ If showId not provided → bad request
    if (!showId) {
      return res.status(400).json({ error: "Show ID is required" });
    }

    // 💳 payment integration should be here
    // verify payment before booking

    // 🔐 BEGIN TRANSACTION
    // KEEP THE TRANSACTION AS SMALL AS POSSIBLE
    await conn.query("BEGIN");

    // 🔍 Check if seat is available for this specific show
    // $1, $2 are placeholders to avoid SQL Injection
    // FOR UPDATE → locks this row so no one else can book it at the same time
    const sql = `
      SELECT * FROM seats 
      WHERE id = $1 AND show_id = $2 AND isbooked = 0 
      FOR UPDATE
    `;

    const result = await conn.query(sql, [id, showId]);

    // ❌ If no rows → seat already booked OR invalid
    if (result.rowCount === 0) {
      // rollback transaction
      await conn.query("ROLLBACK");

      return res.status(400).json({
        error: "Seat already booked",
      });
    }

    // ✅ Seat is available → update it
    // store user name who booked the seat
    const sqlU = `
      UPDATE seats 
      SET isbooked = 1, name = $3 
      WHERE id = $1 AND show_id = $2
      RETURNING *
    `;

    const updateResult = await conn.query(sqlU, [
      id,
      showId,
      userName,
    ]);

    // ✅ COMMIT transaction
    await conn.query("COMMIT");

    // 📤 Send success response
    return res.status(200).json({
      success: true,
      message: "Seat booked successfully",
      data: updateResult.rows[0],
    });

  } catch (ex) {
    // ❌ If any error occurs → rollback changes
    await conn.query("ROLLBACK");

    console.log(ex);

    return res.status(500).json({
      error: "Internal server error",
    });

  } finally {
    // 🔓 Always release connection back to pool
    conn.release();
  }
};