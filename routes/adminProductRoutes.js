// routes/adminProductRoutes.js
// routes/adminProductRoutes.js
import express from 'express';
import {
  getAddProduct,
  addProduct,
  getEditProduct,
  updateProduct,
  softDeleteProduct,
  getProducts
} from '../controllers/adminProductController.js';

import { productUpload } from '../middleware/digitalUpload.js';
import { resizeImages } from '../middleware/sharp.js';


const router = express.Router();
router.get ('/products',getProducts);

router.get('/products/add', getAddProduct);

router.post(
  '/products/add',
  productUpload,
  resizeImages,
  addProduct
);

router.get('/products/edit/:id', getEditProduct);

router.post(
  '/products/edit/:id',
  productUpload,
  resizeImages,
  updateProduct
);


router.post('/products/delete/:id', softDeleteProduct);

export default router;
