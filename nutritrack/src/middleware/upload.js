const multer = require('multer');
const path = require('path');
const config = require('../config/index');
const { ValidationError } = require('../utils/errors');

/** Allowed file extensions (must match allowedMimeTypes) */
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `upload-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Check MIME type
  if (!config.upload.allowedMimeTypes.includes(file.mimetype)) {
    return cb(new ValidationError('Invalid file type. Only JPG, PNG, and WEBP are allowed.'), false);
  }

  // Check file extension (defense-in-depth)
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new ValidationError('Invalid file extension. Only .jpg, .jpeg, .png, and .webp are allowed.'), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
});

module.exports = upload;
