import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    title: {
      type: String,
      trim: true,
    },
    quote: {
      type: String,
      required: [true, "Testimonial text is required"],
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User information is required"],
    },
    userEmail: {
      type: String,
      required: [true, "User email is required"],
      trim: true,
    },
    image: {
      type: String,
      trim: true,
      default:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5,
    },
  },
  { timestamps: true },
);

const Testimonial = mongoose.model("testimonial", testimonialSchema);
export default Testimonial;
