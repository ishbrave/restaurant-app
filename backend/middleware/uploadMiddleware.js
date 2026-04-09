const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Check if Cloudinary credentials are valid (not placeholder values)
const hasValidCloudinaryCredentials = 
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_CLOUD_NAME !== 'dummycloud' &&
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_KEY !== '123456789' &&
  process.env.CLOUDINARY_API_SECRET && 
  process.env.CLOUDINARY_API_SECRET !== 'abc123xyz';

let storage;

if (hasValidCloudinaryCredentials) {
  // Use Cloudinary storage for valid credentials
  storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'foodie-products',
      resource_type: 'auto',
    },
  });
} else {
  // Use local disk storage as fallback
  const uploadDir = path.join(__dirname, '../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueName = `${Date.now()}-${file.originalname}`;
      cb(null, uniqueName);
    },
  });
}

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images are allowed.'));
    }
  },
});

// Middleware to convert local file paths to HTTP URLs
const processUploadedFile = (req, res, next) => {
  if (req.file && !hasValidCloudinaryCredentials) {
    // Convert local file path to HTTP URL
    const filename = req.file.filename;
    req.file.path = `http://localhost:${process.env.PORT || 5000}/uploads/${filename}`;
  }
  next();
};

module.exports = { upload, processUploadedFile };
