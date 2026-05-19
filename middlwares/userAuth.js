import jwt from "jsonwebtoken";
import User from "../models/user.schema.js";

const JWT_SECRET = process.env.JWT_SECRET || "kristina_vereya_secret_2024";

// =============================================
// USER AUTH MIDDLEWARE — protects user routes
// =============================================
const userAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please login to continue.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password -otp -otpExpires");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
};

export default userAuth;
