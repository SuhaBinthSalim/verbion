import express from 'express';
import {
  addressPage,
  editAddressPage,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  addAddress
} from '../controllers/addressController.js';
import isAuth from '../middleware/isAuth.js';

const router = express.Router();
router.post('/addresses',isAuth,addAddress)
router.get('/addresses', isAuth, addressPage);
router.get('/addresses/edit/:id', isAuth, editAddressPage);
router.post('/addresses/edit/:id', isAuth, updateAddress);
router.post('/addresses/delete/:id', isAuth, deleteAddress);
router.post('/addresses/default/:id', isAuth, setDefaultAddress);


export default router;
