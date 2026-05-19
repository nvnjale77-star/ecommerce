import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
    },

    description: {
      type: String,
    },

    visibility: {
      type: Boolean,
      default: true,
    },

    // =========================================
    // CATEGORY IMAGE
    // =========================================

    image: {
      url: {
        type: String,
        default: "",
      },

      public_id: {
        type: String,
        default: "",
      },
    },
  },
  { timestamps: true },
);

const categoryModel = mongoose.model("category", categorySchema);

export default categoryModel;
