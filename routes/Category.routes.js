import express from "express";

import {
  createCategory,
  getCategory,
  delCat,
  getSingleCat,
  updateCategory,
} from "../controller/category.controller.js";

import upload from "../middlwares/multer.js";
import adminAuth from "../middlwares/adminAuth.js";

const CategoryRouter = express.Router();

// Public - navbar loads categories
CategoryRouter.get("/", getCategory);
CategoryRouter.get("/:id", getSingleCat);

// Protected - only admin
CategoryRouter.post("/createCategory", adminAuth, upload.single("image"), createCategory);
CategoryRouter.put("/:id", adminAuth, upload.single("image"), updateCategory);
CategoryRouter.delete("/:id", adminAuth, delCat);

export default CategoryRouter;
