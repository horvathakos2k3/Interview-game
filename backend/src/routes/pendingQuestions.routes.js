import { Router } from "express";
import {
  suggestQuestion,
  listPending,
  getPendingById,
  updatePending,
  approvePending,
  rejectPending,
  listMyPending,
  withdrawMyPending,
} from "../controllers/pendingQuestions.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.post("/", authenticate, suggestQuestion);

router.get("/my", authenticate, listMyPending);

router.delete("/:id/mine", authenticate, withdrawMyPending);


router.get("/", authenticate, requireAdmin, listPending);
router.get("/:id", authenticate, requireAdmin, getPendingById);
router.put("/:id", authenticate, requireAdmin, updatePending);
router.post("/:id/approve", authenticate, requireAdmin, approvePending);
router.post("/:id/reject", authenticate, requireAdmin, rejectPending);

export default router;