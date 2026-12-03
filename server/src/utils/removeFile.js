import fs from 'fs/promises';
import path from 'path';
import cloudinary from '../config/cloudinary.js';

const dir = path.resolve('uploads');

export const removeUploadedFile = async (url) => {
  if (!url) return;
  const u = String(url);
  try {
    if (u.startsWith('/uploads/')) {
      await fs.unlink(path.join(dir, path.basename(u)));
    } else if (u.includes('res.cloudinary.com')) {
      const m = u.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z0-9]+$/i);
      if (m) await cloudinary.uploader.destroy(m[1]);
    }
  } catch {
  
  }
};