import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, select: false }, // tài khoản Google có thể chưa có mật khẩu
    googleId: { type: String, unique: true, sparse: true },
    resetPasswordToken: { type: String, select: false }, // lưu bản băm SHA-256 của token, không lưu token gốc
    resetPasswordExpires: { type: Date, select: false },
    role: { type: String, enum: ["member", "admin"], default: "member" },
    avatar: { type: String, default: "" },
  },
  { timestamps: true },
);
// Tài khoản mới phải có mật khẩu hoặc liên kết Google
userSchema.pre("validate", function (next) {
  if (this.isNew && !this.passwordHash && !this.googleId) {
    this.invalidate("passwordHash", "Thiếu mật khẩu hoặc tài khoản Google");
  }
  next();
});

export default mongoose.model("User", userSchema);
