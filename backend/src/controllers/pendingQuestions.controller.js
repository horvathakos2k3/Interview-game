import * as pendingRepo from "../repositories/pendingQuestions.repo.js";
import { pool } from "../config/db.js";

const MAX_PENDING_PER_USER = 10;

// ─────────────────────────────────────────────────────────────────────
// Közös validáció — a kérdés mezői + a 4 válasz
// Visszatérési érték: { error: string } vagy { data: normalizedPayload }
// ─────────────────────────────────────────────────────────────────────
const validateQuestionPayload = (body) => {
  const { questionText, difficultyLevel, explanation, answers } = body;

  if (
    !questionText ||
    difficultyLevel === undefined ||
    !explanation ||
    !Array.isArray(answers)
  ) {
    return { error: "Minden mező kötelező" };
  }

  const trimmedQuestion = String(questionText).trim();
  const trimmedExplanation = String(explanation).trim();
  const difficulty = Number(difficultyLevel);

  if (!trimmedQuestion) return { error: "A kérdés szövege nem lehet üres" };
  if (!trimmedExplanation) return { error: "A magyarázat nem lehet üres" };

  if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
    return { error: "A nehézségi szint 1 és 5 között kell legyen" };
  }

  if (answers.length !== 4) {
    return { error: "Pontosan 4 válaszlehetőség szükséges" };
  }

  const correctCount = answers.filter((a) => a.isCorrect === true).length;
  if (correctCount !== 1) {
    return { error: "Pontosan egy helyes választ kell megjelölni" };
  }

  const orders = answers.map((a) => Number(a.optionOrder)).sort();
  if (
    orders.length !== 4 ||
    orders[0] !== 1 ||
    orders[1] !== 2 ||
    orders[2] !== 3 ||
    orders[3] !== 4
  ) {
    return { error: "A válaszok sorszámai 1, 2, 3, 4 kell legyenek" };
  }

  for (const a of answers) {
    if (!a.optionText || !String(a.optionText).trim()) {
      return { error: "Egyetlen válasz sem lehet üres" };
    }
  }

  const normalizedAnswers = answers.map((a) => ({
    optionText: String(a.optionText).trim(),
    isCorrect: Boolean(a.isCorrect),
    optionOrder: Number(a.optionOrder),
  }));

  return {
    data: {
      questionText: trimmedQuestion,
      difficultyLevel: difficulty,
      explanation: trimmedExplanation,
      answers: normalizedAnswers,
    },
  };
};

// ─────────────────────────────────────────────────────────────────────
// POST /api/pending-questions
// User által beküldött kérdés javaslat
// ─────────────────────────────────────────────────────────────────────
export const suggestQuestion = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { categoryId } = req.body;

    // Kategória mező megléte
    if (!categoryId) {
      return res
        .status(400)
        .json({ success: false, message: "A kategória kötelező" });
    }

    // A többi mező validációja
    const validation = validateQuestionPayload(req.body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    // Kategória létezésének ellenőrzése
    const categoryCheck = await pool.query(
      "SELECT id FROM categories WHERE id = $1 AND is_active = true LIMIT 1",
      [categoryId]
    );
    if (categoryCheck.rowCount === 0) {
      return res
        .status(404)
        .json({ success: false, message: "A megadott kategória nem létezik" });
    }

    // Limit check
    const pendingCount = await pendingRepo.countPendingByUser(userId);
    if (pendingCount >= MAX_PENDING_PER_USER) {
      return res.status(429).json({
        success: false,
        message: `Túl sok függőben lévő javaslatod van (maximum ${MAX_PENDING_PER_USER}). Várd meg az admin döntését a korábbiakról.`,
      });
    }

    const created = await pendingRepo.createPendingQuestion({
      categoryId,
      submittedBy: userId,
      ...validation.data,
    });

    return res.status(201).json({
      success: true,
      message: "Köszönjük a javaslatod! Az admin meg fogja nézni.",
      data: { id: created.id, submittedAt: created.submitted_at },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────
// GET /api/pending-questions
// Admin: pending kérdések listája
// ─────────────────────────────────────────────────────────────────────
export const listPending = async (req, res, next) => {
  try {
    const items = await pendingRepo.listPendingQuestions();
    return res.json({
      success: true,
      data: { items, count: items.length },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────
// GET /api/pending-questions/:id
// Admin: egy konkrét pending kérdés a válaszokkal
// ─────────────────────────────────────────────────────────────────────
export const getPendingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const pending = await pendingRepo.findPendingByIdWithOptions(id);
    if (!pending) {
      return res.status(404).json({
        success: false,
        message: "A kérdés nem található",
      });
    }

    return res.json({ success: true, data: pending });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────
// PUT /api/pending-questions/:id
// Admin: pending kérdés szerkesztése
// ─────────────────────────────────────────────────────────────────────
export const updatePending = async (req, res, next) => {
  try {
    const { id } = req.params;

    const validation = validateQuestionPayload(req.body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const updated = await pendingRepo.updatePendingQuestion(id, validation.data);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "A kérdés nem található",
      });
    }

    return res.json({
      success: true,
      message: "A kérdés frissítve",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────
// POST /api/pending-questions/:id/approve
// Admin: pending kérdés elfogadása (átkerül questions-be)
// ─────────────────────────────────────────────────────────────────────
export const approvePending = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pendingRepo.approvePendingQuestion(id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "A kérdés nem található",
      });
    }

    return res.json({
      success: true,
      message: "A kérdés elfogadva és bekerült a kérdések közé",
      data: {
        newQuestionId: result.newQuestion.id,
        submitter: result.submitter,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────────────────────────────
// POST /api/pending-questions/:id/reject
// Admin: pending kérdés elutasítása (törlés indoklással)
// ─────────────────────────────────────────────────────────────────────
export const rejectPending = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const trimmedReason = reason ? String(reason).trim() : "";
    if (!trimmedReason) {
      return res.status(400).json({
        success: false,
        message: "Az elutasítás okát meg kell adni",
      });
    }

    const deleted = await pendingRepo.rejectPendingQuestion(id, trimmedReason);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "A kérdés nem található",
      });
    }

    // A reason most még nem kerül tárolásra (a sor törlődött),
    // de a Fázis 5 notification-höz át lehet majd adni.
    return res.json({
      success: true,
      message: "A kérdés elutasítva",
      data: {
        rejectedId: deleted.id,
        submittedBy: deleted.submitted_by,
        reason: trimmedReason,
      },
    });
  } catch (err) {
    next(err);
  }
};


export const listMyPending = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const items = await pendingRepo.listMyPendingQuestions(userId);

    return res.json({
      success: true,
      data: { items, count: items.length },
    });
  } catch (err) {
    next(err);
  }
};


export const withdrawMyPending = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const withdrawn = await pendingRepo.withdrawPendingQuestion(id, userId);

    if (!withdrawn) {
      return res.status(404).json({
        success: false,
        message:
          "A javaslat nem található, vagy már nem visszavonható (az admin döntött róla)",
      });
    }

    return res.json({
      success: true,
      message: "A javaslat visszavonva",
      data: { id: withdrawn.id },
    });
  } catch (err) {
    next(err);
  }
};