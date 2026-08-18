import bcrypt from "bcrypt";
import { pool } from "../../common/db/pg.js";
import ApiError from "../../common/utils/api-error.js";
import ApiResponse from "../../common/utils/api-response.js";
import { generateAccessToken } from "../../common/utils/jwt.utils.js";

import RegisterDto from "./dto/register.dto.js";
import LoginDto from "./dto/login.dto.js";


// ===================== REGISTER =====================
 const register = async (req, res, next) => {
  try {
    // ✅ validate input
    const { errors, value } = RegisterDto.validate(req.body);
    if (errors) throw ApiError.badRequest(errors.join(", "));

    const { name, email, password } = value;

    // ✅ check if user exists
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (existingUser.rowCount > 0) {
      throw ApiError.conflict("User already exists");
    }

    // 🔐 hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // ✅ insert user
    const result = await pool.query(
      "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email, hashedPassword]
    );

    const user = result.rows[0];

    return ApiResponse.created(res, "User registered successfully", user);
  } catch (err) {
    next(err);
  }
};


// ===================== LOGIN =====================
 const login = async (req, res, next) => {
  try {
    // ✅ validate input
    const { errors, value } = LoginDto.validate(req.body);
    if (errors) throw ApiError.badRequest(errors.join(", "));

    const { email, password } = value;

    // ✅ find user
    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (result.rowCount === 0) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const user = result.rows[0];

    // 🔐 compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    // 🔑 generate token
    const token = generateAccessToken({
      userId: user.id,
    });

    return ApiResponse.ok(res, "Login successful", {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    next(err);
  }
};

export { register, login };

