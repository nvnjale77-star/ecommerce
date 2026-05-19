import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  products: [
    {
      productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "product",
        required: true
      },
      quantity: {
        type: Number,
        required: true
      },
      price: {
        type: Number,
        required: true
      }
    }
  ],

  subtotal: Number,
  discountAmount: Number,
  tax: Number,
  totalAmount: Number,
  couponApplied: String,

  razorpayOrderId: String,
  razorpayPaymentId: String,

  status: {
    type: String,
    enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
    default: "pending"
  }

}, { timestamps: true });

export default mongoose.model("Order", orderSchema);