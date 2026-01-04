import User from '../models/userModel.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';


//ADMIN LOGIN

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await User.findOne({ email, role: 'ADMIN' });
    if (!admin) {
      req.flash('error', 'Invalid admin credentials');
      return res.redirect('/admin/login');
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      req.flash('error', 'Invalid admin credentials');
      return res.redirect('/admin/login');
    }

    const adminToken = jwt.sign(
      { adminId: admin._id, role: 'ADMIN' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.cookie('adminToken', adminToken, {
      httpOnly: true,
      sameSite: 'strict'
    });

    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error(error);
    res.redirect('/admin/login');
  }
};

//admin login page 
export const adminLoginPage = (req, res) => {
  res.render('admin/login', {
    layout: 'layouts/authLayout'
  });
};

//admin  dash board
export const adminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'USER' });

    const activeUsers = await User.countDocuments({
      role: 'USER',
      status: 'ACTIVE'
    });

    const blockedUsers = await User.countDocuments({
      role: 'USER',
      status: 'BLOCKED'
    });

    const recentUsers = await User.find({ role: 'USER' })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email status createdAt');

    res.render('admin/dashboard', {
      totalUsers,
      activeUsers,
      blockedUsers,
      recentUsers,
      layout: 'layouts/adminLayout'
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Admin dashboard error');
  }
};

//user management
export const userManagementPage = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (page - 1) * limit;

    const query = {
      role: 'USER',
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ]
    };

    const totalUsers = await User.countDocuments(query);

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalUsers / limit);

    console.log({
      totalUsers,
      page,
      skip,
      usersReturned: users.length
    });

    res.render('admin/users', {
      users,
      search,
      currentPage: page,
      totalPages,
      layout: 'layouts/adminLayout'
    });
  } catch (err) {
    console.error(err);
    res.redirect('/admin/dashboard');
  }
};

//block  and  unblock user 
export const toggleUserStatus = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) return res.redirect('/admin/users');

    user.status = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    await user.save();

    res.redirect('/admin/users');
  } catch (error) {
    console.error(error);
    res.redirect('/admin/users');
  }
};

/* ===========================
   ADMIN LOGOUT
=========================== */
export const adminLogout = (req, res) => {
  res.clearCookie('adminToken', {
    httpOnly: true,
    sameSite: 'strict'
  });

  res.redirect('/admin/login');
};

import Category from "../models/categoryModel.js";

/**
 * GET – List categories (search + pagination + sort)
 * URL: /admin/categories
 */
export const getCategories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const search = req.query.search || "";

    const query = {
      name: { $regex: search, $options: "i" }
    };

    const totalCategories = await Category.countDocuments(query);

    const categories = await Category.find(query)
      .sort({ createdAt: -1 }) // descending
      .skip((page - 1) * limit)
      .limit(limit);

    res.render("admin/categories", {
      categories,
      currentPage: page,
      totalPages: Math.ceil(totalCategories / limit),
      search,
      layout:'layouts/adminLayout'
    });
  } catch (error) {
    console.error("Get categories error:", error);
    res.redirect("/admin/dashboard");
  }
};
