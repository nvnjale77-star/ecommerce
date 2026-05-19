import express from "express";

const productRouter = express.Router();
import {
  addProduct,
  deleteProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct
} from "../controller/product.controller.js";

import upload from "../middlwares/multer.js";
import adminAuth from "../middlwares/adminAuth.js";

// Public - customers can browse
productRouter.get("/", getAllProducts);
productRouter.get("/:id", getSingleProduct);

// Protected - only admin can mutate
productRouter.post("/addproduct", adminAuth, upload.array("images", 5), addProduct);
productRouter.put("/:id", adminAuth, updateProduct);
productRouter.delete("/:id", adminAuth, deleteProduct);

export default productRouter;
