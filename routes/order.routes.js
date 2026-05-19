import express from "express";
import adminAuth from "../middlwares/adminAuth.js";
import {
  createOrder,
  getAllOrder,
  deleteOrder,
  getSingleOrder,
  updateOrder,
  verifyPayment, // 🔹 Import new function
} from "../controller/order.controller.js";

const orderRouter = express.Router();

orderRouter.post("/create-order", createOrder);
orderRouter.post("/verify-order", verifyPayment); // 🔹 Payment verify karne ka naya route
orderRouter.get("/", adminAuth, getAllOrder);
orderRouter.delete("/delete/:id", adminAuth, deleteOrder);
orderRouter.get("/:id", getSingleOrder); // Usually userAuth, but let's leave it as is if users view their own order
orderRouter.put("/update/:id", adminAuth, updateOrder);

export default orderRouter;
