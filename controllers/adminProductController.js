// controllers/adminProductController.js

import Category from '../models/categoryModel.js';
import Product from '../models/productModel.js';
import Variant from '../models/variantModel.js';
import uploadRawToCloudinary from '../utils/cloudinaryRawUpload.js';


// controllers/adminProductController.j

export const getAddProduct = async (req, res) => {
  try {
    // fetch only active (not soft-deleted) categories
    const categories = await Category.find({ isDeleted: false })
      .sort({ createdAt: -1 });

    res.render('admin/add-product', {
      title: 'Add Product',
      categories,
      layout:'layouts/adminLayout'
    });
  } catch (error) {
    console.error('GET ADD PRODUCT ERROR:', error);
    res.status(500).render('admin/error', {
      message: 'Failed to load add product page'
    });
  }
};


export const getProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('categoryId')
      .sort({ createdAt: -1 });

    const productIds = products.map(p => p._id);

    const variants = await Variant.find({
      productId: { $in: productIds }
    });

    // group variants by product
    const variantMap = {};
    variants.forEach(v => {
      const pid = v.productId.toString();
      if (!variantMap[pid]) variantMap[pid] = [];
      variantMap[pid].push(v);
    });

    res.render('admin/products', {
      layout: 'layouts/adminLayout',
      products,
      variantMap
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to load products');
  }
};


export const addProduct = async (req, res) => {
  try {
    console.log('FILES:', req.files);
    console.log('VARIANTS RAW:', req.body.variants);

    const { name, description, categoryId } = req.body;

    const product = await Product.create({
      name,
      description,
      categoryId
    });

    const parsedVariants = req.body.variants
      ? JSON.parse(req.body.variants)
      : [];

    /* ===============================
       UPLOAD DIGITAL FILES ONCE
    =============================== */

    let ebookUrl = null;
    let audioUrl = null;

    if (req.files?.ebook?.length) {
      ebookUrl = await uploadRawToCloudinary(
        req.files.ebook[0].buffer,
        'ebooks',
        `${Date.now()}-ebook`
      );
    }

    if (req.files?.audio?.length) {
      audioUrl = await uploadRawToCloudinary(
        req.files.audio[0].buffer,
        'audio',
        `${Date.now()}-audio`
      );
    }

    console.log('EBOOK URL:', ebookUrl);
    console.log('AUDIO URL:', audioUrl);

    /* ===============================
       CREATE VARIANTS
    =============================== */

    for (const v of parsedVariants) {
      const isDigital = v.type === 'ebook' || v.type === 'audio';

      await Variant.create({
        productId: product._id,
        variant_type: v.type,
        variant_price: v.price,
        quantity: isDigital ? 0 : v.quantity || 0,
        images: isDigital ? [] : req.imageUrls || [],
        ebook: v.type === 'ebook' ? ebookUrl : null,
        audio: v.type === 'audio' ? audioUrl : null
      });
    }

    res.redirect('/admin/products');
  } catch (err) {
    console.error(err);
    res.status(500).send('Product creation failed');
  }
};


export const updateProduct = async (req, res) => {
  try {
    const { name, description, categoryId, variants } = req.body;

    /* ===== UPDATE PRODUCT ===== */
    await Product.findByIdAndUpdate(req.params.id, {
      name,
      description,
      categoryId,
      updatedAt: Date.now()
    });

    const parsedVariants = JSON.parse(variants);

    /* ===== UPDATE EACH VARIANT ===== */
    for (const v of parsedVariants) {
      const variant = await Variant.findById(v.id);
      if (!variant) continue;

      const isDigital = v.type === 'ebook' || v.type === 'audio';

      let ebookUrl = variant.ebook;
      let audioUrl = variant.audio;

      /* ===== REPLACE EBOOK ===== */
      if (v.type === 'ebook' && req.files?.ebook) {
        ebookUrl = await uploadRawToCloudinary(
          req.files.ebook[0].buffer,
          'ebooks',
          `${Date.now()}-ebook`
        );
      }

      /* ===== REPLACE AUDIO ===== */
      if (v.type === 'audio' && req.files?.audio) {
        audioUrl = await uploadRawToCloudinary(
          req.files.audio[0].buffer,
          'audio',
          `${Date.now()}-audio`
        );
      }

      /* ===== UPDATE IMAGES (REPLACE, NOT PUSH) ===== */
      let images = variant.images;

      if (!isDigital && req.imageUrls?.length) {
        images = req.imageUrls;
      }

      await Variant.findByIdAndUpdate(v.id, {
        variant_price: v.price,
        quantity: isDigital ? 0 : v.quantity || 0,
        images,
        ebook: v.type === 'ebook' ? ebookUrl : null,
        audio: v.type === 'audio' ? audioUrl : null,
        updatedAt: Date.now()
      });
    }
console.log('completlt  done');
    res.redirect('/admin/products');
  } catch (err) {
    console.error(err);
    res.status(500).send('Update failed');
  }
};

export const softDeleteProduct = async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, {
    status: 'INACTIVE'
  });

  res.redirect('/admin/products');
};


export const getEditProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).send('Product not found');

    const variants = await Variant.find({ productId: product._id });
    const categories = await Category.find({ isBlocked: false });

    res.render('admin/edit-product', {
      layout: 'layouts/adminLayout',
      product,
      variants,
      categories
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Edit load failed');
  }
};



