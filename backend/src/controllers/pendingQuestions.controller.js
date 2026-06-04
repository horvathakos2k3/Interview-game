import * as pendingRepo from "../repositories/pendingQuestions.repo.js";
import { pool } from "../config/db.js";

const MAX_PENDING_PER_USER = 10;

// POST /api/questions/suggest
export const suggestQuestion = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      categoryId,
      questionText,
      difficultyLevel,
      explanation,
      answers,
    } = req.body;

    // 1. Alap mezők megléte
    if (
      !categoryId ||
      !questionText ||
      difficultyLevel === undefined ||
      !explanation ||
      !Array.isArray(answers)
    ) {
      return res.status(400).json({
        success: false,
        message: "Minden mező kötelező",
      });
    }

    // 2. Mezők tisztítása + alaptípus check
    const trimmedQuestion = String(questionText).trim();
    const trimmedExplanation = String(explanation).trim();
    const difficulty = Number(difficultyLevel);

    if (!trimmedQuestion) {
      return res.status(400).json({
        success: false,
        message: "A kérdés szövege nem lehet üres",
      });
    }
    if (!trimmedExplanation) {
      return res.status(400).json({
        success: false,
        message: "A magyarázat nem lehet üres",
      });
    }
    if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
      return res.status(400).json({
        success: false,
        message: "A nehézségi szint 1 és 5 között kell legyen",
      });
    }

    // 3. Válaszok validálása
    if (answers.length !== 4) {
      return res.status(400).json({
        success: false,
        message: "Pontosan 4 válaszlehetőség szükséges",
      });
    }

    const correctCount = answers.filter((a) => a.isCorrect === true).length;
    if (correctCount !== 1) {
      return res.status(400).json({
        success: false,
        message: "Pontosan egy helyes választ kell megjelölni",
      });
    }

    // optionOrder: pontosan {1, 2, 3, 4} legyen
    const orders = answers.map((a) => Number(a.optionOrder)).sort();
    if (
      orders.length !== 4 ||
      orders[0] !== 1 ||
      orders[1] !== 2 ||
      orders[2] !== 3 ||
      orders[3] !== 4
    ) {
      return res.status(400).json({
        success: false,
        message: "A válaszok sorszámai 1, 2, 3, 4 kell legyenek",
      });
    }

    // Minden válasz szövege nem lehet üres
    for (const a of answers) {
      if (!a.optionText || !String(a.optionText).trim()) {
        return res.status(400).json({
          success: false,
          message: "Egyetlen válasz sem lehet üres",
        });
      }
    }

    // 4. Kategória létezésének ellenőrzése
    const categoryCheck = await pool.query(
      "SELECT id FROM categories WHERE id = $1 AND is_active = true LIMIT 1",
      [categoryId]
    );
    if (categoryCheck.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "A megadott kategória nem létezik",
      });
    }

    // 5. Limit check — max 10 pending per user
    const pendingCount = await pendingRepo.countPendingByUser(userId);
    if (pendingCount >= MAX_PENDING_PER_USER) {
      return res.status(429).json({
        success: false,
        message: `Túl sok függőben lévő javaslatod van (maximum ${MAX_PENDING_PER_USER}). Várd meg az admin döntését a korábbiakról.`,
      });
    }

    // 6. Beszúrás (tranzakcióban a repo-ban)
    const normalizedAnswers = answers.map((a) => ({
      optionText: String(a.optionText).trim(),
      isCorrect: Boolean(a.isCorrect),
      optionOrder: Number(a.optionOrder),
    }));

    const created = await pendingRepo.createPendingQuestion({
      categoryId,
      submittedBy: userId,
      questionText: trimmedQuestion,
      difficultyLevel: difficulty,
      explanation: trimmedExplanation,
      answers: normalizedAnswers,
    });

    return res.status(201).json({
      success: true,
      message: "Köszönjük a javaslatod! Az admin meg fogja nézni.",
      data: {
        id: created.id,
        submittedAt: created.submitted_at,
      },
    });
  } catch (err) {
    next(err);
  }
};