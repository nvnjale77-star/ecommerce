import express from 'express'

import { productLike, productDisLike } from '../controller/productFev.controller.js';

const productFevRouter = express.Router();

productFevRouter.post("/like", productLike)
productFevRouter.delete("/dislike/:id", productDisLike)

export default productFevRouter;