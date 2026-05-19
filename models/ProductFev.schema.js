import mongoose from 'mongoose';

const ProductFevSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },

    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "product"
    },

    like: {
        type: Boolean,
        default: false
    }


})

const fevProductModel = mongoose.model("productFev", ProductFevSchema);

export default fevProductModel;

