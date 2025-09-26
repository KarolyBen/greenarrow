import multer from 'multer';

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image uploads are allowed'), false);
  }
};

export const upload = multer({
  storage: multer.diskStorage({}),       // Cloudinary-hoz jó az üres diskStorage
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
})