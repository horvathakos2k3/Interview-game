import * as categoriesRepo from "../repositories/categories.repo.js";
import * as questionsRepo from "../repositories/questions.repo.js";

export const createQuestion = async (req, res, next) => {
  try {
        const { categoryName, questionText, difficultyLevel, explanation, answers } = req.body;

    if (!categoryName || !questionText || !explanation) {
      return res.status(400).json({
        success: false,
        message: "categoryName, questionText and explanation are required",
      });
    }
    if (answers !== undefined && !Array.isArray(answers)) {
      return res.status(400).json({
    success: false,
    message: "The answers field must be an array",
  });
}

    if (Array.isArray(answers)) {
      if (answers.length < 2) {
        return res.status(400).json({
      success: false,
      message: "At least 2 answer options are required",
    });
  }

  const correctCount = answers.filter((a) => a.isCorrect).length;

  if (correctCount !== 1) {
    return res.status(400).json({
      success: false,
      message: "Exactly 1 correct answer is required",
    });
  }
}

    const category = await categoriesRepo.getCategoryByName(categoryName);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "The specified category was not found",
      });
    }

    const question = await questionsRepo.createQuestion({
      categoryId: category.id,
      questionText,
      difficultyLevel: Number(difficultyLevel || 1),
      explanation,
    });

    if (Array.isArray(answers) && answers.length > 0) {
  for (let i = 0; i < answers.length; i++) {
    const answer = answers[i];

    await questionsRepo.createAnswerOption({
      questionId: question.id,
      optionText: answer.optionText,
      isCorrect: Boolean(answer.isCorrect),
      optionOrder: i + 1,
    });
  }
}

    return res.status(201).json({
      success: true,
      message: "Question created successfully",
      data: question,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteQuestion = async (req, res, next) => {
  try {
    const { questionId } = req.params;

    if (!questionId) {
      return res.status(400).json({
        success: false,
        message: "The questionId is required",
      });
    }

    const deletedQuestion = await questionsRepo.deleteQuestionById(questionId);

    if (!deletedQuestion) {
      return res.status(404).json({
        success: false,
        message: "The question was not found",
      });
    }

    return res.json({
      success: true,
      message: "Question deleted successfully",
      data: deletedQuestion,
    });
  } catch (err) {
    next(err);
  }
};

export const updateQuestion = async (req, res, next) => {
  try {
    const { questionId } = req.params;
    const { questionText, difficultyLevel, explanation, answers } = req.body;

    if (!questionId) {
      return res.status(400).json({
        success: false,
        message: "The questionId is required",
      });
    }

    if (!questionText || !explanation) {
      return res.status(400).json({
        success: false,
        message: "The questionText and explanation are required",
      });
    }

    if (answers !== undefined && !Array.isArray(answers)) {
  return res.status(400).json({
    success: false,
    message: "The answers field must be an array",
  });
}

if (Array.isArray(answers)) {
  if (answers.length < 2) {
    return res.status(400).json({
      success: false,
      message: "At least 2 answer options are required",
    });
  }

  const correctCount = answers.filter((a) => a.isCorrect).length;

  if (correctCount !== 1) {
    return res.status(400).json({
      success: false,
      message: "Exactly 1 correct answer is required",
    });
  }
}

    const updatedQuestion = await questionsRepo.updateQuestionById({
      questionId,
      questionText,
      difficultyLevel: Number(difficultyLevel || 1),
      explanation,
    });

    if (Array.isArray(answers) && answers.length > 0) {
  for (let i = 0; i < answers.length; i++) {
    const answer = answers[i];

    if (!answer.id) {
      continue;
    }

    await questionsRepo.updateAnswerOptionById({
      answerId: answer.id,
      optionText: answer.optionText,
      isCorrect: Boolean(answer.isCorrect),
      optionOrder: i + 1,
    });
  }
}

    if (!updatedQuestion) {
      return res.status(404).json({
        success: false,
        message: "The question was not found",
      });
    }

    return res.json({
      success: true,
      message: "Question updated successfully",
      data: updatedQuestion,
    });
  } catch (err) {
    next(err);
  }
};

const CATEGORY_COLOR_RE =
  /^bg-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(400|500|600)$/;

function validateQuestionPayload(q, idx) {
  const label = `Question ${idx + 1}`;
  if (!q || typeof q !== "object") return `${label} is invalid`;
  if (!q.questionText || !String(q.questionText).trim())
    return `${label}: questionText is required`;
  if (!q.explanation || !String(q.explanation).trim())
    return `${label}: explanation is required`;
  if (!Array.isArray(q.answers) || q.answers.length < 2)
    return `${label}: at least 2 answer options are required`;
  const correctCount = q.answers.filter((a) => a && a.isCorrect).length;
  if (correctCount !== 1)
    return `${label}: exactly 1 correct answer is required`;
  for (let i = 0; i < q.answers.length; i++) {
    if (!q.answers[i] || !String(q.answers[i].optionText || "").trim())
      return `${label}, option ${i + 1}: optionText is required`;
  }
  return null;
}

export const createCategory = async (req, res, next) => {
  try {
    const { name, displayName, description, icon, color, questions } = req.body;

    const slug = name?.trim();
    const dName = displayName?.trim();
    const ic = icon?.trim();
    const col = color?.trim() || "bg-gray-500";

    if (!slug || !dName || !ic) {
      return res.status(400).json({
        success: false,
        message: "name, displayName and icon are required",
      });
    }
    if (!CATEGORY_COLOR_RE.test(col)) {
      return res.status(400).json({
        success: false,
        message:
          "color must be a Tailwind class like bg-blue-500 (palette at shade 400/500/600)",
      });
    }
    if (!Array.isArray(questions) || questions.length < 1) {
      return res.status(400).json({
        success: false,
        message: "A new category must contain at least 1 question",
      });
    }
    for (let i = 0; i < questions.length; i++) {
      const qErr = validateQuestionPayload(questions[i], i);
      if (qErr) {
        return res.status(400).json({ success: false, message: qErr });
      }
    }

    const existing = await categoriesRepo.getCategoryByName(slug);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
    }

    const category = await categoriesRepo.createCategoryWithQuestions({
      name: slug,
      displayName: dName,
      description: description?.trim() || null,
      icon: ic,
      color: col,
      questions,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (err) {
    if (err && err.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
    }
    next(err);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "categoryId is required",
      });
    }

    const result = await categoriesRepo.deactivateCategory(categoryId);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Category not found or already deleted",
      });
    }

    return res.json({
      success: true,
      message: "Category deleted successfully",
      data: result,
    });
  } catch (err) {
    if (err && err.code === "22P02") {
      return res.status(400).json({
        success: false,
        message: "Invalid category id",
      });
    }
    next(err);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const { displayName, description, icon, color } = req.body;
    if (!categoryId) {
      return res.status(400).json({ success: false, message: "categoryId is required" });
    }
    if (color && !CATEGORY_COLOR_RE.test(color.trim())) {
      return res.status(400).json({
        success: false,
        message: "color must be a Tailwind class like bg-blue-500 (palette at shade 400/500/600)",
      });
    }
    const result = await categoriesRepo.updateCategory(categoryId, {
      displayName: displayName?.trim() || null,
      description: description?.trim() || null,
      icon: icon?.trim() || null,
      color: color?.trim() || null,
    });
    if (!result) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    return res.json({ success: true, message: "Category updated", data: result });
  } catch (err) {
    if (err && err.code === "22P02") {
      return res.status(400).json({ success: false, message: "Invalid category id" });
    }
    next(err);
  }
};