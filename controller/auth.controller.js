import User from "../models/user.schema.js";
import transporter from "../services/nodemailer.js";
import genrateOTP from "../utils/otpGenrator.js";
import jwt from "jsonwebtoken";

// ================= REGISTER =================
export const register = async (req, res) => {
  try {
    const { username, email, phone, password, cpassword } = req.body;

    if (!username || !email || !phone || !password || !cpassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password !== cpassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    // ✅ Generate OTP
    const otp = genrateOTP();

    // ✅ Create user with OTP + expiry
    const newUser = await User.create({
      username,
      email,
      phone,
      password,
      otp,
      otpExpires: Date.now() + 5 * 60 * 1000, // 5 minutes
      isVerified: false,
    });

    // ✅ Send Email
    const mailOptions = {
      from: `"Kristina Vereya" <${process.env.APP_EMAIL || "contact@kristinavereya.com"}>`,
      to: email,
      subject: "Verify Your Account - OTP",
      html: `
      <div style="font-family: Arial;">
        <h2>Email Verification</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
      </div>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);

      res.status(201).json({
        success: true,
        message: "OTP sent to your email. Please verify.",
        userId: newUser._id,
      });
    } catch (mailErr) {
      console.error("Failed to send OTP email:", mailErr);
      res.status(201).json({
        success: true,
        message:
          "User created but failed to send OTP email. Please contact support or try resending verification.",
        userId: newUser._id,
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ================= LOGIN =================
export const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Enter all details.",
      });
    }

    const userdata = await User.findOne({ email }).select("+password");

    if (!userdata) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }

    // ✅ Block if not verified
    if (!userdata.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first.",
      });
    }

    const isMatch = await userdata.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }

    const token = jwt.sign(
      { id: userdata._id, email: userdata.email, role: userdata.role },
      process.env.JWT_SECRET || "kristina_vereya_secret_2024",
      { expiresIn: "7d" },
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: userdata._id,
        username: userdata.username,
        email: userdata.email,
        phone: userdata.phone,
        role: userdata.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error.",
    });
  }
};

// ================= VERIFY OTP =================
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    console.log(req.body);

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // ❌ Wrong OTP
    if (user.otp.toString() !== otp.toString()) {
      return res.status(401).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    // ❌ Expired OTP
    if (user.otpExpires < Date.now()) {
      return res.status(401).json({
        success: false,
        message: "OTP expired.",
      });
    }

    // ✅ Success
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "kristina_vereya_secret_2024",
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully. You are now logged in.",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// forgot password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body?.formData;

    if (!email) {
      return res
        .status(401)
        .json({ success: false, message: "Email Required." });
    }

    const userExists = await User.findOne({ email });

    if (!userExists) {
      return res
        .status(401)
        .json({ success: false, message: "Email Not Found." });
    }

    //sent OTP to email (forgot password)
    const otp = genrateOTP();

    userExists.otp = otp;
    userExists.otpExpires = Date.now() + 5 * 60 * 1000;

    // ✅ Send Email
    const mailOptions = {
      from: `"Kristina Vereya" <${process.env.APP_EMAIL || "contact@kristinavereya.com"}>`,
      to: email,
      subject: "Reset Your Password - OTP",
      html: `
      <div style="font-family: Arial;">
        <h2>Password Reset</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP is valid for 5 minutes.</p>
      </div>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
    } catch (mailErr) {
      console.error("Failed to send password reset OTP email:", mailErr);
    }

    await userExists.save();

    res.status(200).json({
      success: true,
      message:
        "OTP set. If email delivery failed, please contact support or retry.",
      userExists,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
    console.log(error.message);
  }
};

//forgot passowrd verify otp
export const verifyPasswordOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    console.log(req.body);

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const user = await User.findOne({ email });

    console.log(user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // ❌ Wrong OTP
    if (user.otp.toString() !== otp.toString()) {
      return res.status(401).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    // ❌ Expired OTP
    if (user.otpExpires < Date.now()) {
      return res.status(401).json({
        success: false,
        message: "OTP expired.",
      });
    }

    // ✅ Success
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const email = req.body?.userEmail;
    const password = req.body?.password;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Something went wrong" });
    }

    user.password = password;
    user.otp = undefined;
    await user.save();

    res
      .status(201)
      .json({ success: true, message: "Password Reset Successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ================= GET ALL USERS (Admin only) =================
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password -otp -otpExpires")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ================= GET PROFILE (Session Restore) =================
export const getProfile = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "kristina_vereya_secret_2024",
    );

    const user = await User.findById(decoded.id).select(
      "-password -otp -otpExpires",
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token." });
  }
};
