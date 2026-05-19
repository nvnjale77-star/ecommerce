import jwt from "jsonwebtoken";
import Admin from "../models/admin.schema.js";

// Admin authentication middleware
const adminAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Admin authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "kristina_vereya_secret_2024"
    );

    // Verify it's an admin token (case-insensitive)
    const role = decoded.role?.toLowerCase();
    if (role !== "admin" && role !== "superadmin") {
      return res.status(403).json({
        success: false,
        message: "Access forbidden. Admin privileges required.",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired admin token.",
    });
  }
};

export default adminAuth;
