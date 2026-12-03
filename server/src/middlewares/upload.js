import multer from 'multer';
import ApiError from '../utils/ApiError.js';

// Giữ file trong RAM; việc lưu thật do uploadToCloudinary đảm nhiệm
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) =>
    /^image\/(jpeg|png|webp)$/.test(file.mimetype)
      ? cb(null, true)
      : cb(new ApiError(400, 'Chỉ nhận ảnh jpg, png hoặc webp')),
});
export default upload;