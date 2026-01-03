import  Category from '../models/categoryModel.js';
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

    await Category.findByIdAndUpdate(id, {
      name: name.trim(),
      description,
      offer
    });

    res.redirect("/admin/categories");
  } catch (error) {
    console.error("Edit category error:", error);
    res.redirect("/admin/categories");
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
