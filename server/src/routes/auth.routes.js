import { Router } from "express";
import {
  register,
  login,
  me,
  googleLogin,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";
import { verifyToken } from "../middlewares/auth.js";
import {
  handleValidation,
  registerRules,
  loginRules,
  forgotRules,
  resetRules,
  googleRules,
} from "../middlewares/validate.js";

const router = Router();
router.post("/register", registerRules, handleValidation, register);
router.post("/login", loginRules, handleValidation, login);
router.post("/google", googleRules, handleValidation, googleLogin);
router.post("/forgot-password", forgotRules, handleValidation, forgotPassword);
router.post("/reset-password", resetRules, handleValidation, resetPassword);
router.get("/me", verifyToken, me);
export default router;
