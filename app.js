import "dotenv/config";

import express from "express";
const app = express();

import helmet from "helmet";
import chalk from "chalk";

import cors from "cors";
import connectDb from "./db/db.confing.js";
//  import routers

import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import productRouter from "./routes/product.routes.js";
import CategoryRouter from "./routes/Category.routes.js";
import cartRouter from "./routes/cart.routes.js";
import productFevRouter from "./routes/productFev.routes.js";
import orderRouter from "./routes/order.routes.js";
import testimonialRouter from "./routes/testimonial.routes.js";

const port = process.env.PORT || 5500;
connectDb();

app.use(helmet());

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// settings all routrs
app.use("/api/user", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/product", productRouter);
app.use("/api/category", CategoryRouter);
app.use("/api/cart", cartRouter);
app.use("/api/wishlist", productFevRouter);
app.use("/api/order", orderRouter);
app.use("/api/testimonial", testimonialRouter);

app.listen(port, () => {
  console.log(chalk.bgBlue(`server is listening on port ${port}`));
});
