import { Router } from "express";
import adminAuth from "../middlwares/adminAuth.js";
import { register, userLogin, verifyOtp, forgotPassword, verifyPasswordOtp, resetPassword, getProfile, getAllUsers } from "../controller/auth.controller.js";

const authRoutes = Router();

authRoutes.post('/userRegister', register)
authRoutes.post('/userLogin', userLogin)
authRoutes.post('/verifyOtp', verifyOtp)
authRoutes.post('/forgotPassword', forgotPassword)
authRoutes.post('/verifyPasswordOTP', verifyPasswordOtp)
authRoutes.post('/resetPassword', resetPassword)
authRoutes.get('/profile', getProfile)
authRoutes.get('/all-users', adminAuth, getAllUsers)


export default authRoutes;