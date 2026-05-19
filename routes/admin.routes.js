import { Router } from "express";
import adminAuth from "../middlwares/adminAuth.js";
import {
  getAdminProfile,
  register,
  userLogin,
  updateAdminProfile,
} from "../controller/admin.controller.js";
import upload from "../middlwares/multer.js";

const adminRoutes = Router();

adminRoutes.post("/adminRegister", register);
adminRoutes.post("/adminLogin", userLogin);
adminRoutes.get("/profile", adminAuth, getAdminProfile);
adminRoutes.patch("/adminUpdate", adminAuth, upload.single("image"), updateAdminProfile);

export default adminRoutes;
