import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const authMiddleware = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    req.flash('error', 'Please login first');
    return res.redirect('/login');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      req.flash('error', 'User not found');
      return res.redirect('/login');
    }

    if (user.status === 'BLOCKED') {
      req.flash('error', 'Your account is blocked');
      return res.redirect('/login');
    }

    req.user = user;
    next();
  } catch (err) {
    res.clearCookie('token');
    req.flash('error', 'Session expired');
    res.redirect('/login');
  }
};

export default authMiddleware;
