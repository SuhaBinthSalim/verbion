import  Category from '../models/categoryModel.js';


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
/**
 * POST – Add category
 * URL: /admin/categories
 */
export const addCategory = async (req, res) => {
  try {
    const { name, description, offer } = req.body;

    if (!name || !name.trim()) {
      return res.redirect("/admin/categories");
    }

    const exists = await Category.findOne({
      name: { $regex: `^${name}$`, $options: "i" }
    });

    if (exists) {
      return res.redirect("/admin/categories");
    }

    await Category.create({
      name: name.trim(),
      description,
      offer
    });

    res.redirect("/admin/categories");
  } catch (error) {
    console.error("Add category error:", error);
    res.redirect("/admin/categories");
  }
};

/**
 * POST – Edit category
 * URL: /admin/categories/edit/:id
 */
export const editCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, offer } = req.body;

    if (!name || !name.trim()) {
      return res.redirect('/admin/categories');
    }

    const exists = await Category.findOne({
      _id: { $ne: id },
      name: { $regex: `^${name.trim()}$`, $options: 'i' }
    });

    if (exists) {
      console.log('Category already exists');
      return res.redirect('/admin/categories');
    }

    await Category.findByIdAndUpdate(id, {
      name: name.trim(),
      description,
      offer
    });

    res.redirect('/admin/categories');
  } catch (error) {
    console.error("Edit category error:", error);
    res.redirect('/admin/categories');
  }
};


/**
 * PATCH – Soft delete (block/unblock)
 * URL: /admin/categories/toggle/:id
 */
export const toggleCategoryStatus = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.redirect("/admin/categories");

    category.isBlocked = !category.isBlocked;
    await category.save();

    res.redirect("/admin/categories");
  } catch (error) {
    console.error("Toggle category error:", error);
    res.redirect("/admin/categories");
  }
};

export const getEditCategoryPage = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      console.log('cant find  cstegory');
      return res.redirect('/admin/categories');}

    res.render('admin/edit-category', {
      category,
      layout:'layouts/adminLayout'
    });
  } catch (error) {
    console.error(error);
    res.redirect('/admin/categories');
  }
};

