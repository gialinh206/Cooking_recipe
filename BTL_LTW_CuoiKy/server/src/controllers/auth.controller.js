import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

const googleClient = new OAuth2Client();

// Payload chỉ chứa id và role, không chứa email/mật khẩu
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || '1d',
  });

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, avatar: u.avatar });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Email đã được sử dụng');
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash }); // role luôn là member
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (user && !user.passwordHash) {
    throw new ApiError(401, 'Tài khoản này đăng nhập bằng Google');
  }
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new ApiError(401, 'Email hoặc mật khẩu không đúng');
  res.json({ token: signToken(user), user: publicUser(user) });
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body ?? {};
  if (!credential) throw new ApiError(400, 'Thiếu mã xác thực Google');
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new ApiError(503, 'Đăng nhập Google chưa được cấu hình');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, 'Mã xác thực Google không hợp lệ');
  }

  if (!payload?.sub || !payload.email || !payload.email_verified) {
    throw new ApiError(401, 'Email Google chưa được xác minh');
  }

  let user = await User.findOne({ googleId: payload.sub });
  if (!user) {
    user = await User.findOne({ email: payload.email });
    if (user) {
      user.googleId = payload.sub;
      user.avatar = user.avatar || payload.picture || '';
      await user.save();
    } else {
      user = await User.create({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name || payload.email,
        avatar: payload.picture || '',
      });
    }
  }

  res.json({ token: signToken(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(401, 'Tài khoản không còn tồn tại');
  res.json({ user: publicUser(user) });
});
