import categoryModel from "../models/Category.schema.js";
import cloudinary from "../config/cloudinary.js";

// =========================================
// CREATE CATEGORY
// =========================================

export const createCategory = async (req, res) => {
  try {
    const { name, slug, visibility, description } = req.body;

    // =========================================
    // VALIDATION
    // =========================================

    if (!name || !slug || !description) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields",
      });
    }

    // =========================================
    // CHECK EXISTING CATEGORY
    // =========================================

    const categoryExists = await categoryModel.findOne({
      name,
    });

    if (categoryExists) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    // =========================================
    // IMAGE DATA
    // =========================================

    let imageData = {
      url: "",
      public_id: "",
    };

    if (req.file) {
      imageData = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    // =========================================
    // CREATE CATEGORY
    // =========================================

    const newCat = await categoryModel.create({
      name,
      slug,
      visibility,
      description,

      image: imageData,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: newCat,
    });
  } catch (error) {
    console.log("CREATE CATEGORY ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// =========================================
// GET ALL CATEGORY
// =========================================

export const getCategory = async (req, res) => {
  try {
    const categories = await categoryModel.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.log("GET CATEGORY ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// =========================================
// GET SINGLE CATEGORY
// =========================================

export const getSingleCat = async (req, res) => {
  try {
    const category = await categoryModel.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    console.log("GET SINGLE CATEGORY ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// =========================================
// UPDATE CATEGORY
// =========================================

export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // =========================================
    // FIND CATEGORY
    // =========================================

    const category = await categoryModel.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // =========================================
    // OLD IMAGE
    // =========================================

    let imageData = category.image;

    // =========================================
    // NEW IMAGE
    // =========================================

    if (req.file) {
      // DELETE OLD IMAGE

      if (category?.image?.public_id) {
        await cloudinary.uploader.destroy(category.image.public_id);
      }

      // SAVE NEW IMAGE

      imageData = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }

    // =========================================
    // UPDATE CATEGORY
    // =========================================

    const updatedCategory = await categoryModel.findByIdAndUpdate(
      id,
      {
        name: req.body.name,
        slug: req.body.slug,
        visibility: req.body.visibility,
        description: req.body.description,
        image: imageData,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
    });
  } catch (error) {
    console.log("UPDATE CATEGORY ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// =========================================
// DELETE CATEGORY
// =========================================

export const delCat = async (req, res) => {
  try {
    const { id } = req.params;

    // =========================================
    // FIND CATEGORY
    // =========================================

    const category = await categoryModel.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // =========================================
    // DELETE CLOUDINARY IMAGE
    // =========================================

    if (category?.image?.public_id) {
      await cloudinary.uploader.destroy(category.image.public_id);
    }

    // =========================================
    // DELETE CATEGORY
    // =========================================

    await categoryModel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.log("DELETE CATEGORY ERROR:", error);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
