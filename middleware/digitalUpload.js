import multer from 'multer';

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Images
  if (file.fieldname === 'images' && file.mimetype.startsWith('image')) {
    return cb(null, true);
  }

  // Ebook
  if (
    file.fieldname === 'ebook' &&
    (file.mimetype === 'application/pdf' ||
     file.mimetype === 'application/epub+zip')
  ) {
    return cb(null, true);
  }

  // Audio
  if (file.fieldname === 'audio' && file.mimetype.startsWith('audio')) {
    return cb(null, true);
  }

  cb(new Error('Invalid file type'), false);
};

export const productUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 30 * 1024 * 1024
  }
}).fields([
  { name: 'images', maxCount: 5 },
  { name: 'ebook', maxCount: 1 },
  { name: 'audio', maxCount: 1 }
]);

