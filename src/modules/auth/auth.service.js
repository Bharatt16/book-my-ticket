import bcrypt from "bcrypt";
import { pool } from "../../common/db/pg.js";
import ApiError from "../../common/utils/api-error.js";
import { generateAccessToken } from "../../common/utils/jwt.utils.js";


// ===================== REGISTER =====================
export const registerUser = async ({ name, email, password }) => {
  // check if user exists
  const existingUser = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rowCount > 0) {
    throw ApiError.conflict("User already exists");
  }

  // hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // insert user
  const result = await pool.query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
    [name, email, hashedPassword]
  );

  return result.rows[0];
};


// ===================== LOGIN =====================
export const loginUser = async ({ email, password }) => {
  // find user
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  if (result.rowCount === 0) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const user = result.rows[0];

  // compare password
  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  // generate token
  const token = generateAccessToken({
    userId: user.id,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  };
};
