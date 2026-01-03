import express from 'express';
import passport from 'passport';
// 1. Initialize the router (The missing piece!)
const router = express.Router();
import {
  signupPage,
  signup,
  verifyOtpPage,
  verifyOtp,
  resendOtp,
  loginPage,
  login,
  logout,
  forgotPasswordPage,
  forgotPassword,
  resetPasswordPage,
  resetPassword,
  googleToken
} from '../controllers/authController.js';
import { isGuest } from '../middleware/isGuest.js';



router.get('/signup', isGuest,signupPage);
router.post('/signup', signup);
router.get('/login',isGuest, loginPage);
router.post('/login', login);

router.get('/logout', logout);
router.get('/forgot-password', forgotPasswordPage);
router.post('/forgot-password', forgotPassword);

router.get('/reset-password/:token', resetPasswordPage);
router.post('/reset-password/:token', resetPassword);

router.get('/verify-otp', verifyOtpPage);
router.post('/verify-otp', verifyOtp);
router.post('/resend-otp', resendOtp);
// Step 1: Redirect to Google
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email']
  })
);

// Step 2: Google callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/login',
    session: false   // because you use JWT
  }),googleToken
   
);




export  default  router;
