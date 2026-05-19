import fevProductModel from "../models/ProductFev.schema.js";
export const productLike = async (req, res) => {
    try {

        const { productId } = req.body;

        if (!productId) {
            return res.status(401).json({ success: false, message: "Something went wrong." })
        }

        const fevnewProduct = await fevProductModel.create({ product: productId, like: true })

        res.status(201).json({ success: true, fevnewProduct, message: "Product added in wishlist." })

    } catch (error) {
        res.status(500).json({ success: false, error })
    }
}

export const productDisLike = async (req, res) => {
    try {
        const { id } = req.params;
        await fevProductModel.findOneAndDelete({ product: id });
        res.status(201).json({ success: true, message: "Removed product from wishlist." })
    } catch (error) {
        res.status(500).json({ success: false, error })
    }
}