import bcrypt from 'bcrypt';
import User from '../models/userModel.js';
import Otp from '../models/otpModel.js';
import { sendOtpMail } from '../config/nodemailer.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

/* ===========================
   SIGNUP
=========================== */

// GET signup
export const signupPage = (req, res) => {
  res.render('auth/signup' , {layout: 'layouts/authLayout'}
)};

// POST signup
export const signup = async (req, res) => {
  try {
    const { name, username, email, mobile, password, referral_code } = req.body;

    if (!name || !username || !email || !mobile || !password) {
      req.flash('error', 'All fields required');
      return res.redirect('/auth/signup');
    }

    if (await User.findOne({ username })) {
      req.flash('error', 'Username already taken');
      return res.redirect('/auth/signup');
    }

    if (await User.findOne({ email })) {
      req.flash('error', 'Email already registered');
      return res.redirect('/auth/signup');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      username,
      email,
      mobile,
      password: hashedPassword,
      isVerified: false,
      status: 'ACTIVE',
      referral_code
    });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await Otp.create({
      userId: user._id,
      otp,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000)
    });

    await sendOtpMail(email, otp);

    req.flash('success', 'OTP sent to your email');
    res.redirect(`/auth/verify-otp?userId=${user._id}`);

  } catch (err) {
    console.error('Signup error:', err);
    req.flash('error', 'Signup failed');
    res.redirect('/auth/signup');
  }
};

/* ===========================
   OTP VERIFICATION
=========================== */

export const verifyOtpPage = async (req, res) => {
  const otpRecord = await Otp.findOne({ userId: req.query.userId });

  res.render('auth/verifyOtp', {
    userId: req.query.userId,
    devOtp: otpRecord?.otp ,
    layout:'layouts/authLayout'// ❌ REMOVE IN PRODUCTION
  });
};

export const verifyOtp = async (req, res) => {
  try {
    const { userId, otp } = req.body;

    const record = await Otp.findOne({ userId, otp });

    if (!record || record.expiresAt < new Date()) {
      req.flash('error', 'Invalid or expired OTP');
      return res.redirect(`/auth/verify-otp?userId=${userId}`);
    }

    await User.findByIdAndUpdate(userId, { isVerified: true });
    await Otp.deleteMany({ userId });

    req.flash('success', 'Account verified. Please login.');
    res.redirect('/auth/login');

  } catch (err) {
    console.error('OTP verify error:', err);
    req.flash('error', 'OTP verification failed');
    res.redirect('/auth/login');
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/auth/signup');
    }

    await Otp.deleteMany({ userId });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await Otp.create({
      userId,
      otp,
      expiresAt: new Date(Date.now() + 2 * 60 * 1000)
    });

    await sendOtpMail(user.email, otp);

    req.flash('success', 'OTP resent');
    res.redirect(`/auth/verify-otp?userId=${userId}`);

  } catch (err) {
    console.error('Resend OTP error:', err);
    req.flash('error', 'Failed to resend OTP');
    res.redirect('/auth/login');
  }
};

/* ===========================
   LOGIN
=========================== */

// GET login page
export const loginPage = (req, res) => {
  
  res.render('auth/login',{ layout:'layouts/authLayout'});
};

// POST login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      req.flash('error', 'All fields required');
      return res.redirect('/auth/login');
    }

    const user = await User.findOne({ email });

    if (!user) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }

    if (!user.isVerified) {
      req.flash('error', 'Please verify your email');
      return res.redirect('/auth/login');
    }

    if (user.status === 'BLOCKED') {
      req.flash('error', 'Your account is blocked');
      return res.redirect('/auth/login');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      req.flash('error', 'Invalid email or password');
      return res.redirect('/auth/login');
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    });

    res.render('user/home',{ layout:'layouts/userLayout'});

  } catch (err) {
    console.error('Login error:', err);
    req.flash('error', 'Login failed');
    res.redirect('/auth/login');
  }
};

/* ===========================
   FORGOT / RESET PASSWORD
=========================== */

export const forgotPasswordPage = (req, res) => {
  res.render('auth/forgotPassword',{ layout:'layouts/authLayout'});
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error', 'Email not found');
      return res.redirect('/auth/forgot-password');
    }

    const token = crypto.randomBytes(32).toString('hex');

    user.resetToken = token;
    user.resetTokenExpiry = Date.now() + 15 * 60 * 1000;
    await user.save();

    const resetLink = `http://localhost:4000/auth/reset-password/${token}`;

    await sendOtpMail(email, resetLink);
console.log(resetLink)
    req.flash('success', 'Password reset link sent');
    
    res.redirect('/auth/login');

  } catch (err) {
    console.error('Forgot password error:', err);
    req.flash('error', 'Failed to send reset link');
    res.redirect('/auth/login');
  }
};

export const resetPasswordPage = async (req, res) => {
  console.log('inside the  fn')
  const user = await User.findOne({
    resetToken: req.params.token,
    resetTokenExpiry: { $gt: Date.now() }
  });

  if (!user) {
    console.log('cant  find  user')
    req.flash('error', 'Invalid or expired token');
    return res.redirect('/auth/login');
  }

  res.render('auth/resetPassword', { token: req.params.token , layout:'layouts/authLayout'});
};

export const resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.render('auth/resetPassword', {
        token: req.params.token,
        
        error: 'Passwords do not match',
        layout:'layouts/authLayout'
      });
    }

    const user = await User.findOne({
      resetToken: req.params.token,
      resetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
      req.flash('error', 'Token expired');
      return res.redirect('/auth/login');
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    req.flash('success', 'Password updated successfully');
    res.redirect('/auth/login');

  } catch (err) {
    console.error('Reset password error:', err);
    req.flash('error', 'Password reset failed');
    res.redirect('/auth/login');
  }
};

/*LOGOUT*/

export const logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');

};

  export const  googleToken  = (req,res)=>{
    const  user= req.user ;
    const  token =jwt.sign(
  { userId: user._id },
  process.env.JWT_SECRET,
  { expiresIn: '1d' }
);

res.cookie('token', token, {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production'
});

res.render('user/home', { layout: 'layouts/userLayout' });

 }
