import ApiError from "../../common/utils/api-error.js";
import { verifyAccessToken } from "../../common/utils/jwt.utils.js";
import { pool } from "../../common/db/pg.js";

const authenticate = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) throw ApiError.unauthorized("Not authenticated");

    const decoded = verifyAccessToken(token);

    const result = await pool.query(
      "SELECT * FROM users WHERE id = $1",
      [decoded.userId]
    );

    if (result.rowCount === 0) {
      throw ApiError.unauthorized("User no longer exists");
    }

    const user = result.rows[0];

    req.user = {
      userId: user.id,
      name: user.name,
      email: user.email,
    };

    next();
  } catch (err) {
    next(err);
  }
};

export { authenticate };