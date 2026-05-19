import orderSchema from "../models/order.schema.js";
import productModel from "../models/products.schema.js";
import pay from "../context/razorpayInstance.js";
import crypto from "crypto"; // 🔹 In-built Node.js module for security/signature

// 1. CREATE ORDER
export const createOrder = async (req, res) => {
  try {
    const { products, couponApplied, userId } = req.body;
    console.log(req.body);

    let subtotal = 0;

    // Verify stock for all items
    for (const item of products) {
      const product = await productModel.findById(item.productId);
      if (!product) {
        return res.status(404).json({ success: false, message: "Product not found." });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ 
          success: false, 
          message: `Only ${product.stock} items left for ${product.name}. Cannot place order.` 
        });
      }
      subtotal += item.price * item.quantity;
    }

    let discountAmount = 0;
    if (couponApplied === "SAVE20") {
      discountAmount = subtotal * 0.2;
    }

    const tax = (subtotal - discountAmount) * 0.06;
    const totalAmount = subtotal - discountAmount + tax;

    // 🔹 Razorpay order creation
    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: "order_" + Date.now(),
    };

    const razorpayOrder = await pay.orders.create(options);

    // 🔹 Save in DB with pending status
    let order = await orderSchema.findOne({ userId, status: "pending" });

    if (order) {
      // Update existing pending order
      order.products = products;
      order.subtotal = subtotal;
      order.discountAmount = discountAmount;
      order.tax = tax;
      order.totalAmount = totalAmount;
      order.couponApplied = couponApplied;
      order.razorpayOrderId = razorpayOrder.id;
      await order.save();
    } else {
      // Create new pending order
      order = new orderSchema({
        userId,
        products,
        subtotal,
        discountAmount,
        tax,
        totalAmount,
        couponApplied,
        razorpayOrderId: razorpayOrder.id,
      });
      await order.save();
    }

    res.status(201).json({
      success: true,
      order,
      razorpayOrder,
    });
  } catch (error) {
    console.error("CREATE_ORDER_ERROR", error);
    res.status(500).json({
      error:
        error?.message ||
        (typeof error === "string" ? error : JSON.stringify(error)),
    });
  }
};

// 🔹 2. VERIFY PAYMENT (NAYA FUNCTION)
export const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    // Signature match karne ka formula
    const sign = razorpay_order_id + "|" + razorpay_payment_id;

    // Apni .env file me RAZORPAY_KEY_SECRET zarur rakhein
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");

    if (razorpay_signature === expectedSign) {
      // Signature match ho gaya, matlab payment valid h
      const updatedOrder = await orderSchema.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        {
          razorpayPaymentId: razorpay_payment_id,
          status: "processing", // Update status to processing
        },
        { new: true },
      );

      if (!updatedOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found or already processed.",
        });
      }

      // Decrement stock for all products in the order
      for (const item of updatedOrder.products) {
        await productModel.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: -item.quantity } }
        );
      }

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        order: updatedOrder,
      });
    } else {
      // Koi hack karne ki koshish kar raha h
      return res.status(400).json({
        success: false,
        message: "Invalid signature sent! Payment verification failed.",
      });
    }
  } catch (error) {
    console.error("Verification Error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 3. GET ALL ORDERS
export const getAllOrder = async (req, res) => {
  try {
    const orders = await orderSchema
      .find()
      .populate("userId", "username email phone")
      .populate({
        path: "products.productId",
        select: "name image price category",
        populate: { path: "category", select: "name" },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. DELETE ORDER
export const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id);

    const deletedOrder = await orderSchema.findByIdAndDelete(id);

    if (!deletedOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 5. GET SINGLE ORDER
export const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const findOrder = await orderSchema
      .findById(id)
      .populate("userId", "username email phone")
      .populate({
        path: "products.productId",
        select: "name image price category",
        populate: { path: "category", select: "name" },
      });
    if (!findOrder) {
      return res
        .status(404)
        .json({ success: false, message: "Order Not Found." });
    }
    res.status(200).json({ success: true, findOrder });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 6. UPDATE EXISTING ORDER STATUS
export const updateOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const findOrder = await orderSchema.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );

    if (!findOrder) {
      return res
        .status(401)
        .json({ success: false, message: "Something went wrong." });
    }

    res
      .status(201)
      .json({ success: true, message: "Order Updated.", findOrder });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
