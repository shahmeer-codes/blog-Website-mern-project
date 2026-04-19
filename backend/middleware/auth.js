import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const auth_check = (req, res, next) => {
  try {
    const bearerHeader = req.headers["authorization"];

    if (!bearerHeader) {
      return res.status(401).json({
        success: false,
        message: "Token missing"
      });
    }

    // Split "Bearer TOKEN"
    const token = bearerHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid token format"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    req.user = decoded; // optional (useful later)

    next(); // ✅ VERY IMPORTANT

  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
};

export default auth_check;