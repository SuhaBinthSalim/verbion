import express from 'express';
import {
  adminLoginPage,
  adminLogin,
  adminDashboard,
  userManagementPage,
  toggleUserStatus,
  adminLogout
} from '../controllers/adminController.js';
import {getCategories,addCategory,editCategory,toggleCategoryStatus,getEditCategoryPage} from  '../controllers/categoryController.js';

import isAdminAuth from '../middleware/isAdminAuth.js';
import adminProductRoutes from './adminProductRoutes.js';

const router = express.Router();

router.get('/login',adminLoginPage);
router.post('/login', adminLogin);
router.get('/dashboard',isAdminAuth, adminDashboard);
router.get(
  '/users',
  isAdminAuth,
  userManagementPage
);
router.post('/users/block/:id',isAdminAuth,toggleUserStatus);
router.get('/logout',isAdminAuth,adminLogout)
// category  routes 
router.get('/categories',isAdminAuth,getCategories);
router.post('/categories',isAdminAuth,addCategory);
router.get('/categories/edit/:id',isAdminAuth,getEditCategoryPage)
router.post('/categories/edit/:id',isAdminAuth,editCategory);
router.patch('/categories/toggle/:id',isAdminAuth,toggleCategoryStatus);
router.use('/', isAdminAuth,adminProductRoutes);


export default router;
