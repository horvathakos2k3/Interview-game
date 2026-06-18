import { Router } from "express";
import rateLimit from "express-rate-limit";
import { explain, chatMessage } from "../controllers/ai.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// AI calls go to Google Gemini, which costs money per request. We therefore
// rate-limit them more tightly than normal routes, and PER AUTHENTICATED USER
// (not per IP): users behind the same network/proxy must not share one budget,
// and a single account cannot dodge the limit by switching IPs.
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // max AI calls per user per window — tune for cost vs. UX
  standardHeaders: true,
  legacyHeaders: false,
  // Keyed on the user id. Safe because these routes run AFTER `authenticate`,
  // so req.user is always set; no IP is involved, so no IPv6 edge cases.
  keyGenerator: (req) => String(req.user.id),
  message: {
    success: false,
    message: "Too many AI requests, please slow down and try again later.",
  },
});

// Order matters: authenticate first (populates req.user), then the limiter
// (keys on req.user.id), then the controller.
router.post("/explain", authenticate, aiLimiter, explain);
router.post("/chat", authenticate, aiLimiter, chatMessage);

export default router;