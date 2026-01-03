import User from '../models/userModel.js';

import jwt from 'jsonwebtoken';

const isAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      req.flash('error', 'Please login first');
      console.log('token...')
      return res.redirect('/auth/login');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      res.clearCookie('token');
      console.log('auth1')
      return res.redirect('/auth/login');
    }

    if (user.status === 'BLOCKED') {
      res.clearCookie('token');
      console.log('auth1')
      return res.redirect('/auth/login');
    }

    req.user = user;
    res.locals.user = user; // 👈 sidebar fix

    next();
  } catch (err) {
    console.error(err);
    res.clearCookie('token');
  
    res.redirect('/auth/login');
  }
};
 export default isAuth;