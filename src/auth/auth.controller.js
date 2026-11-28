import { Router } from "express";

const router = Router();
export default router;
import * as AuthService from "./auth.service.js";

router.post("/signup", AuthService.Signup);
router.post("/confirmOTP", AuthService.confirmOTP);
router.post("/login", AuthService.login);
