import Admin from "../models/admin.schema.js";
import jwt from "jsonwebtoken";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

export const register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !role || !password) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required." });
    }
    const userExists = await Admin.findOne({ email });
    if (userExists) {
      return res
        .status(409)
        .json({ success: false, message: "This username is already taken." });
    }
    const newUser = await Admin.create({ username, email, role, password });
    res.status(201).json({
      status: true,
      message: "Your account was created successfully.",
      newUser,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error.", error: error.message });
  }
};

// Admin Login - returns JWT token
export const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(401).json({
        success: false,
        message: "Make sure all details entered are valid.",
      });
    }
    const userdata = await Admin.findOne({ email }).select("+password");
    if (!userdata) {
      return res
        .status(401)
        .json({ success: false, message: "Incorrect username or password." });
    }
    const isMatch = await userdata.comparePassword(password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Incorrect username or password." });
    }

    const token = jwt.sign(
      {
        id: userdata._id,
        email: userdata.email,
        role: userdata.role || "Admin",
      },
      process.env.JWT_SECRET || "kristina_vereya_secret_2024",
      { expiresIn: "1d" },
    );

    return res.status(201).json({
      success: true,
      message: "You have logged in successfully.",
      token,
      user: {
        id: userdata._id,
        username: userdata.username,
        email: userdata.email,
        role: userdata.role || "Admin",
        image: userdata.image || [],
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

export const getAdminProfile = async (req, res) => {
  try {
    const user = await Admin.find();
    if (!user || user.length === 0) {
      return res.status(401).json({ message: "Admin not found." });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error." });
  }
};

// Upload avatar to Cloudinary & update admin profile
export const updateAdminProfile = async (req, res) => {
  try {
    const { username, email, id } = req.body;
    const updateData = {};

    if (username) updateData.username = username;
    if (email) updateData.email = email;

    // Upload image to Cloudinary if file provided
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "kristina_admin_avatars",
          transformation: [
            { width: 300, height: 300, crop: "fill", gravity: "face" },
          ],
        });
        updateData.image = [result.secure_url];
        // Clean up local temp file
        if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
      } catch (uploadError) {
        console.error("Cloudinary upload error:", uploadError);
        // Still update profile even if image upload fails
      }
    }

    const adminId = req.params?.id || id;

    let updated;
    if (adminId) {
      updated = await Admin.findByIdAndUpdate(adminId, updateData, {
        new: true,
      });
    } else {
      // Update the first admin if no ID provided
      updated = await Admin.findOneAndUpdate({}, updateData, { new: true });
    }

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Admin not found." });
    }

    res
      .status(200)
      .json({ success: true, message: "Profile updated.", user: updated });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error.", error: error.message });
  }
};
