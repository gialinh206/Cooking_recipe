import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendMail } from "../utils/mailer.js";

// Payload chỉ chứa id và role, không chứa email/mật khẩu
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "1d",
  });

const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  avatar: u.avatar,
});
const sha256 = (s) => crypto.createHash("sha256").update(s).digest("hex");

export const register = asyncHandler(async (req, res) => {
  const { name, password } = req.body;
  const email = String(req.body.email).toLowerCase().trim();
  if (await User.findOne({ email }))
    throw new ApiError(409, "Email đã được sử dụng");
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash }); // role luôn là member
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const email = String(req.body.email).toLowerCase().trim();
  const user = await User.findOne({ email }).select("+passwordHash");
  if (user && !user.passwordHash) {
    throw new ApiError(
      401,
      'Tài khoản này đăng nhập bằng Google. Hãy bấm "Tiếp tục với Google", hoặc dùng "Quên mật khẩu" để tạo mật khẩu.',
    );
  }
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new ApiError(401, "Email hoặc mật khẩu không đúng");
  res.json({ token: signToken(user), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new ApiError(401, "Tài khoản không còn tồn tại");
  res.json({ user: publicUser(user) });
});

// ---------- Đăng nhập bằng Google ----------
// Client gửi "credential" (ID token) lấy từ Google Identity Services. Server xác minh chữ ký và audience.
const googleClient = new OAuth2Client();

export const googleLogin = asyncHandler(async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID)
    throw new ApiError(500, "Server chưa cấu hình GOOGLE_CLIENT_ID");
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: req.body.credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new ApiError(401, "Token Google không hợp lệ hoặc đã hết hạn");
  }
  if (!payload?.email || !payload.email_verified)
    throw new ApiError(401, "Email Google chưa được xác minh");

  const email = payload.email.toLowerCase();
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      name: payload.name || email.split("@")[0],
      email,
      googleId: payload.sub,
      avatar: payload.picture || "",
    });
  } else if (!user.googleId) {
    // Email đã có tài khoản thường: liên kết thêm Google (email này đã được Google xác minh)
    user.googleId = payload.sub;
    if (!user.avatar && payload.picture) user.avatar = payload.picture;
    await user.save();
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

// ---------- Quên mật khẩu ----------
const GENERIC_MSG =
  "Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi. Liên kết có hiệu lực 30 phút.";

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = String(req.body.email).toLowerCase().trim();
  const user = await User.findOne({ email });
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = sha256(token); // DB chỉ lưu bản băm
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const link = `${process.env.CLIENT_ORIGIN || "http://localhost:5173"}/reset-password/${token}`;
    try {
      await sendMail({
        to: user.email,
        subject: "Đặt lại mật khẩu - Sổ tay nấu ăn",
        text: `Xin chào ${user.name},\n\nBấm vào liên kết sau để đặt lại mật khẩu (hết hạn sau 30 phút):\n${link}\n\nNếu bạn không yêu cầu, hãy bỏ qua email này.`,
        html: `<p>Xin chào ${user.name},</p><p>Bấm vào liên kết sau để đặt lại mật khẩu (hết hạn sau 30 phút):</p><p><a href="${link}">${link}</a></p><p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>`,
      });
    } catch (err) {
      console.error("Gửi email thất bại:", err.message);
    }
  }
  // Luôn trả cùng một thông báo để không lộ email nào đã đăng ký
  res.json({ message: GENERIC_MSG });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findOne({
    resetPasswordToken: sha256(token),
    resetPasswordExpires: { $gt: new Date() },
  });
  if (!user)
    throw new ApiError(
      400,
      "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn",
    );

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetPasswordToken = undefined; // dùng một lần
  user.resetPasswordExpires = undefined;
  await user.save();
  res.json({ message: "Đổi mật khẩu thành công. Hãy đăng nhập lại." });
});
