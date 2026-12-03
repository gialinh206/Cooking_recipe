import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }, // cho phép client load ảnh
    // Tắt CSP mặc định vì nó chặn ảnh Cloudinary, font Google và nút Đăng nhập Google
    contentSecurityPolicy: false,
    // Nút đăng nhập Google cần cửa sổ popup liên lạc được với trang
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.resolve('uploads')));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', routes);
app.use('/api', notFound);

// --- Production: phục vụ luôn bản build của client (client/dist) ---
// Khi dev (chưa build) thư mục này không tồn tại nên đoạn này tự bỏ qua,
// bạn vẫn chạy client bằng `npm run dev` (Vite proxy) như cũ.
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist));
  // BrowserRouter: mọi đường dẫn không phải API/uploads đều trả về index.html
  // để F5 hoặc mở thẳng link như /recipes/123 không bị 404.
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(errorHandler);

export default app;