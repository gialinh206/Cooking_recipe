import Subscriber from "../models/Subscriber.js";
import asyncHandler from "../utils/asyncHandler.js";

export const subscribe = asyncHandler(async (req, res) => {
  const email = String(req.body.email).toLowerCase().trim();
  if (await Subscriber.findOne({ email })) {
    return res.json({ message: "Email này đã đăng ký rồi, cảm ơn bạn!" });
  }
  try {
    await Subscriber.create({ email });
  } catch (e) {
    if (e.code !== 11000) throw e; // hai yêu cầu cùng lúc: bỏ qua lỗi trùng
  }
  return res.status(201).json({
    message: "Đăng ký thành công! Mỗi tuần bạn sẽ nhận một thực đơn gợi ý.",
  });
});
