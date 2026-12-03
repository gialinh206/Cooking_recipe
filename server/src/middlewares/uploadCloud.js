import cloudinary from '../config/cloudinary.js';

export const uploadToCloudinary = (req, res, next) => {
  if (!req.file) return next();
  const stream = cloudinary.uploader.upload_stream(
    { folder: 'recipe-book', resource_type: 'image' },
    (err, result) => {
      if (err) return next(err);
      req.file.url = result.secure_url;
      next();
    }
  );
  stream.end(req.file.buffer);
};