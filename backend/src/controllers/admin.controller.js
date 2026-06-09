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