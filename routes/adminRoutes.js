import express from 'express';
import {
  adminLoginPage,
  adminLogin,
  adminDashboard,
  userManagementPage,
  toggleUserStatus,
  adminLogout
} from '../controllers/adminController.js';

import isAdminAuth from '../middleware/isAdminAuth.js';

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

export default router;
