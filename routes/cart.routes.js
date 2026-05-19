import express from 'express'
import userAuth from "../middlwares/userAuth.js";
import { addCart, removeCart, getCarts, updateQty, removeCartProductId, clearCart } from '../controller/cart.controller.js';
const cartRouter = express.Router()

cartRouter.post('/addCart/:id', userAuth, addCart)
cartRouter.delete('/removeCart/:id', userAuth, removeCart)
cartRouter.get('/', userAuth, getCarts)
cartRouter.put('/update/:id', userAuth, updateQty);
cartRouter.delete('/removeByProductId/:id', userAuth, removeCartProductId);
cartRouter.delete('/clearCart', userAuth, clearCart);

export default cartRouter;