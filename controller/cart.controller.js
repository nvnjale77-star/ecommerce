import cartModel from "../models/cart.schema.js";
import productModel from "../models/products.schema.js";

// add Cart function
export const addCart = async (req, res) => {
  try {
    const { id } = req.params;
    const findProduct = await productModel.findById(id).populate("category");

    if (!findProduct) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }

    // ✅ Stock check
    if (findProduct.stock <= 0 || findProduct.status === "Out of Stock") {
      return res.status(400).json({ success: false, message: "This product is currently out of stock." });
    }

    // ✅ Check if product exists in THIS user's cart
    const productExistInCart = await cartModel.findOne({ item_id: id, item_user: req.user._id });
    if (productExistInCart) {
      return res.status(409).json({ success: false, message: "Product already exists in the cart." });
    }

    const { name, image, price, category, status, stock } = findProduct;
    const { qty = 1 } = req.body;
    const requestedQty = Math.max(1, Number(qty) || 1);

    // ✅ Qty can't exceed available stock
    if (requestedQty > stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${stock} item${stock > 1 ? "s" : ""} available in stock.`,
        availableStock: stock,
      });
    }

    if (!name || !image || !price || !category || !status || stock === undefined) {
      return res.status(400).json({ success: false, message: "Something went wrong." });
    }

    const newCart = await cartModel.create({
      item_user: req.user._id, // ✅ Associate with user
      item_id: id,
      item_name: name,
      item_image: image[0],
      item_price: price,
      item_category: category,
      item_status: status,
      item_stock: stock,
      item_qty: requestedQty,
    });

    res.status(201).json({ success: true, message: "Product added in Cart.", newCart });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

//remove cart function
export const removeCart = async (req, res) => {
  try {
    const { id } = req.params;
    const deleteCartItem = await cartModel.findOneAndDelete({ _id: id, item_user: req.user._id });
    if (!deleteCartItem) {
      return res.status(404).json({ success: false, message: "Cart item not found." });
    }
    res.status(201).json({ success: true, message: "Remove item from cart." });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

//remove Cart from ProductId
export const removeCartProductId = async (req, res) => {
  try {
    const { id } = req.params;
    const productById = await cartModel.findOneAndDelete({ item_id: id, item_user: req.user._id });
    if (!productById) {
      return res.status(404).json({ success: false, message: "Cart item not found." });
    }
    res.status(201).json({ success: true, message: "Remove item from cart." });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

//get all cart
export const getCarts = async (req, res) => {
  try {
    const getCartsProducts = await cartModel.find({ item_user: req.user._id }).populate({
      path: "item_id",
      populate: {
        path: "category",
      },
    });

    if (!getCartsProducts) {
      return res
        .status(401)
        .json({ success: false, message: "Your cart is empty." });
    }

    res.status(201).json({ success: true, getCartsProducts });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

//update quantity of cart's item
export const updateQty = async (req, res) => {
  try {
    const { id } = req.params;
    const { qty } = req.body;

    // Get cart item with product stock, matching user
    const cartItem = await cartModel.findOne({ _id: id, item_user: req.user._id });
    if (!cartItem) {
      return res.status(404).json({ success: false, message: "Cart item not found." });
    }

    // ✅ Validate against real-time product stock
    const product = await productModel.findById(cartItem.item_id);
    const maxStock = product?.stock ?? cartItem.item_stock ?? 99;

    if (Number(qty) > maxStock) {
      return res.status(400).json({
        success: false,
        message: `Only ${maxStock} item${maxStock > 1 ? "s" : ""} available in stock.`,
        availableStock: maxStock,
      });
    }

    if (Number(qty) < 1) {
      return res.status(400).json({ success: false, message: "Quantity must be at least 1." });
    }

    const updateCartItem = await cartModel.findByIdAndUpdate(
      id,
      { item_qty: qty },
      { new: true },
    );

    res.status(201).json({ success: true, updateCartItem });
  } catch (error) {
    res.status(500).json({ success: false, error });
  }
};

// clear all cart
export const clearCart = async (req, res) => {
  try {
    // Only clear cart for this specific user
    await cartModel.deleteMany({ item_user: req.user._id });
    res.status(201).json({ success: true, message: "Cart cleared successfully." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
