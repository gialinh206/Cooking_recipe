import { Router } from "express";
import { subscribe } from "../controllers/subscriber.controller.js";
import { handleValidation, subscribeRules } from "../middlewares/validate.js";

const router = Router();
router.post("/", subscribeRules, handleValidation, subscribe);
export default router;
