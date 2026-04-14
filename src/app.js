//  CREATE TABLE seats (
//      id SERIAL PRIMARY KEY,
//      name VARCHAR(255),
//      isbooked INT DEFAULT 0
//  );
// INSERT INTO seats (isbooked)
// SELECT 0 FROM generate_series(1, 20);

import express from "express";
import { dirname } from "path";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import { pool } from "./common/db/pg.js"; 

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = new express();

// middlewares
app.use(cors());
app.use(express.json());  //It allows your server to read JSON data from request body

// serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html")); 
});

//get all seats
app.get("/seats", async (req, res) => {
  const result = await pool.query("select * from seats"); // equivalent to Seats.find() in mongoose
  res.send(result.rows);
});

//book a seat give the seatId and your name
app.put("/:id/:name", async (req, res) => {
  try {
    const id = req.params.id;
    const name = req.params.name;

    // payment integration should be here
    // verify payment

    const conn = await pool.connect(); // pick a connection from the pool

    //begin transaction
    // KEEP THE TRANSACTION AS SMALL AS POSSIBLE
    await conn.query("BEGIN");

    //getting the row to make sure it is not booked
    /// $1 is a variable which we are passing in the array as the second parameter of query function,
    // Why do we use $1? -> this is to avoid SQL INJECTION
    // (If you do ${id} directly in the query string,
    // then it can be manipulated by the user to execute malicious SQL code)
    const sql = "SELECT * FROM seats where id = $1 and isbooked = 0 FOR UPDATE";
    const result = await conn.query(sql, [id]);

    //if no rows found then the operation should fail can't book
    // This shows we Do not have the current seat available for booking
    if (result.rowCount === 0) {
      await conn.query("ROLLBACK"); // ✅ added
      res.send({ error: "Seat already booked" });
      return;
    }

    //if we get the row, we are safe to update
    const sqlU = "update seats set isbooked = 1, name = $2 where id = $1";
    const updateResult = await conn.query(sqlU, [id, name]); // Again to avoid SQL INJECTION we are using $1 and $2 as placeholders

    //end transaction by committing
    await conn.query("COMMIT");

    conn.release(); // release the connection back to the pool (so we do not keep the connection open unnecessarily)

    res.send(updateResult);
  } catch (ex) {
    console.log(ex);
    res.sendStatus(500); 
  }
});

export default app;