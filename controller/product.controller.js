import productModel from "../models/products.schema.js";



export const addProduct = async (req, res) => {
  try {
    const { name, description, category, tags, price, stock, status } = req.body;


    // Validation
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "Upload at least one image" });
    }

    // Extract paths from Multer
    const imageUrls = req.files.map((file) => file.path);

    // Normalize Tags
    let tagsArray = [];
    if (tags) {
      tagsArray = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    }

    const newProduct = await productModel.create({
      name,
      description,
      category,
      price: Number(price),
      stock: Number(stock),
      image: imageUrls, // <-- CHECK YOUR SCHEMA: Is it 'image' or 'images'?
      tags: tagsArray,
      status: status || "In Stock",
    });

    res.status(201).json({ success: true, newProduct });
  } catch (error) {
    // THIS LOG IS CRITICAL: Check your terminal/node console for this output!
    console.error("FULL ERROR:", error);

    res.status(500).json({
      message: error.message || "Internal Server Error"
    });
  }

};


export const getAllProducts = async (req, res) => {
  try {
    const products = await productModel.find().populate('category');



    if (!products) {
      return res
        .status(401)
        .json({ success: false, message: "Products not found." });
    }

    res.status(201).json({ success: true, products });
  } catch (error) {
    console.log(error.message);

    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    const findProduct = await productModel.findById(productId).populate("category");

    res.status(200).json({ findProduct });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

// update single products

//update the single product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const _update = await productModel.findByIdAndUpdate(id, req.body, { new: true })

    if (!_update) {
      return res.status(404).json({ success: false, message: "Product Not Found!" })
    }


    res.status(201).json({
      success: true,
      _update
    })


  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
}

// delect product

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params

    const deleteProduct = await productModel.findByIdAndDelete(id)

    if (!deleteProduct) {
      return res.status(404).json({ success: false, message: "deleteProduct Not Found!" })
    }
    res.status(201).json({
      success: true,
      deleteProduct
    })

  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }

}