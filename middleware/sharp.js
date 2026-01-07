import sharp from 'sharp';
import uploadToCloudinary from '../utils/cloudinaryUpload.js';

export const resizeImages = async (req, res, next) => {
  if (!req.files?.images || req.files.images.length < 3) {
    return res.status(400).send('Minimum 3 images required');
  }

  req.imageUrls = [];

  for (const file of req.files.images) {
    const resizedBuffer = await sharp(file.buffer)
      .resize(600, 800)
      .jpeg({ quality: 80 })
      .toBuffer();

    const imageUrl = await uploadToCloudinary(resizedBuffer);
    req.imageUrls.push(imageUrl);
  }

  next();
}

