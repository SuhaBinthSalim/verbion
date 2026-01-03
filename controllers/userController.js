import bcrypt from 'bcrypt';
import  crypto  from 'crypto';

import User from '../models/userModel.js';

// GET edit profile page
export const editProfilePage = (req, res) => {
 res.render('user/editProfile', {
  layout: 'layouts/userLayout',
  user: req.user
});

};

// POST update profile
export const updateProfile = async (req, res) => {
  try {
    const { name, username, mobile } = req.body;

    if (!name || !username || !mobile) {
      req.flash('error', 'All fields required');
      return res.redirect('/profile/edit');
    }

    // Check username uniqueness
    const existing = await User.findOne({
      username,
      _id: { $ne: req.user._id }
    });

    if (existing) {
      req.flash('error', 'Username already taken');
      return res.redirect('/profile/edit');
    }

    await User.findByIdAndUpdate(req.user._id, {
      name,
      username,
      mobile
    });

    req.flash('success', 'Profile updated successfully');
    res.redirect('/profile');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Profile update failed');
    res.redirect('/profile/edit');
  }
};

export const profilePage = async (req, res) => {
  
  res.render('user/profile', {
    layout:'layouts/userLayout',
    user: req.user
  });
};
export const passwordPage = (req, res) => {
  res.render('user/change-password',{
    layout:'layouts/authLayout'
  })
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/profile/password');
    }

    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) {
      req.flash('error', 'Current password is incorrect');
      return res.redirect('/profile/password');
    }

    if (newPassword.length < 6) {
      req.flash('error', 'Password must be at least 6 characters');
      return res.redirect('/profile/password');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    req.flash('success', 'Password changed successfully');
    res.redirect('/profile');

  } catch (error) {
    console.error(error);
    req.flash('error', 'Something went wrong');
    res.redirect('/profile/password');
  }
};

export const emailEditPage = (req, res) => {
  res.render('user/edit-email', {
    user: req.user,
    layout:'layouts/userLayout'
  });
};

export const sendEmailChangeOTP = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    req.flash('error', 'Email required');
    return res.redirect('/profile/email');
  }

  // check email already exists
  const exists = await User.findOne({ email });
  if (exists) {
    req.flash('error', 'Email already in use');
    return res.redirect('/profile/email');
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  req.user.tempEmail = email;
  req.user.emailChangeOTP = crypto
    .createHash('sha256')
    .update(otp)
    .digest('hex');

  req.user.emailChangeOTPExpires = Date.now() + 10 * 60 * 1000; // 10 mins
  await req.user.save();

  console.log('EMAIL CHANGE OTP:', otp); // TEMP

  req.flash('success', 'OTP sent to new email');
  res.redirect('/profile/email/verify');
};
export const verifyEmailPage = (req, res) => {
  res.render('user/verify-email',{layout:'layouts/authLayout'});
};
export const verifyEmailOTP = async (req, res) => {
  const { otp } = req.body;

  const hashedOTP = crypto
    .createHash('sha256')
    .update(otp)
    .digest('hex');

  const user = await User.findOne({
    _id: req.user._id,
    emailChangeOTP: hashedOTP,
    emailChangeOTPExpires: { $gt: Date.now() }
  });

  if (!user) {
    req.flash('error', 'Invalid or expired OTP');
    console.log('not  user for  verify email')
    return res.redirect('/profile/email/verify');
  }

  // FINAL UPDATE
  user.email = user.tempEmail;
  user.tempEmail = undefined;
  user.emailChangeOTP = undefined;
  user.emailChangeOTPExpires = undefined;

  await user.save();

  req.flash('success', 'Email updated successfully');
  res.redirect('/profile');
};


