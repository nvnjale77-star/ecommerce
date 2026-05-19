import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    item_user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },

    item_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "product",
        unique: true
    },

    item_name: {
        type: String,
        required: true
    },
    item_description: {
        type: String,
    },
    item_category: {
        type: String,
        required: true
    },
    item_price: {
        type: String,
        required: true
    },
    item_stock: {
        type: Number,
        required: true
    },
    item_image: {
        type: String,
    },

    item_status: {
        type: String,
    },
    item_token: {
        type: String,
        default: "SAVE20"
    },
    item_qty: {
        type: Number,
        default: 1
    }
}, {
    timestamps: true
})


//collection(model)
const cartModel = mongoose.model('cart', cartSchema)
export default cartModel;

