import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const isAdminAuth = async (req, res, next) => {
  try {
    const token = req.cookies.adminToken;

    if (!token) {
      req.flash('login is required');
      return res.redirect('/admin/login');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const admin = await User.findById(decoded.adminId).select('-password');

    if (!admin || admin.role !== 'ADMIN') {
      res.clearCookie('adminToken');
req.flash('invalid  credetials ');
      return res.redirect('/admin/login');
    }

    req.admin = admin;
    res.locals.admin = admin; // sidebar / header use

    next();
  } catch (error) {
    console.error(error);
    req.flash('login is  required');
    res.clearCookie('adminToken');
    res.redirect('/admin/login');
  }
};

export default isAdminAuth;