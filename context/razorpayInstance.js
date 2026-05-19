import Razorpay from "razorpay";

const pay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_SjZJRed9qPL8sc",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "O4u2CJ033sFm3bQNh50RZQH2",
});

export default pay;
