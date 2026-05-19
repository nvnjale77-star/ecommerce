import { Router } from "express";
import {
  createTestimonial,
  getTestimonials,
  deleteTestimonial,
} from "../controller/testimonial.controller.js";
import userAuth from "../middlwares/userAuth.js";
import adminAuth from "../middlwares/adminAuth.js";

const testimonialRouter = Router();

testimonialRouter.post("/", userAuth, createTestimonial);
testimonialRouter.get("/", getTestimonials);
testimonialRouter.delete("/:id", adminAuth, deleteTestimonial);

export default testimonialRouter;
