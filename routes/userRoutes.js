import express from 'express';
import isAuth from '../middleware/isAuth.js';
import 
 {profilePage,
editProfilePage,
  updateProfile,
  passwordPage,
  changePassword,
  sendEmailChangeOTP,emailEditPage,verifyEmailOTP,verifyEmailPage
}  from '../controllers/userController.js';

const router = express.Router();
router.get('/profile/edit', isAuth, editProfilePage);
router.post('/profile/edit', isAuth, updateProfile);
router.get('/profile', isAuth,profilePage);
router.get('/profile/password',isAuth,passwordPage);
router.post('/profile/password',isAuth,changePassword);
router.get('/profile/email', isAuth, emailEditPage);
router.post('/profile/email', isAuth, sendEmailChangeOTP);

router.get('/profile/email/verify', isAuth, verifyEmailPage);
router.post('/profile/email/verify', isAuth, verifyEmailOTP);



export default router;


