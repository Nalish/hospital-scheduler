
import { Router } from "express";
import { register, login } from "../controllers/auth.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authenticated successfully",
    user: (req as import("../middleware/auth.middleware.js").AuthRequest).user
  });
});

export default router;
