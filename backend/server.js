import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import pg from 'pg';

// Environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Database connection
const { Pool } = pg;
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'interview_game',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection error:', err.stack);
  } else {
    console.log('✅ Database connected successfully');
    release();
  }
});

// Middleware
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Quiz API is running',
    timestamp: new Date().toISOString()
  });
});

// Get all categories
app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        id, name, display_name, description, icon, color, is_active,
        (SELECT COUNT(*) FROM questions WHERE category_id = categories.id AND is_active = true) as question_count
      FROM categories 
      WHERE is_active = true 
      ORDER BY display_name
    `);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('❌ Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
});

// Get questions by category
app.get('/api/categories/:categoryName/questions', async (req, res) => {
  try {
    const { categoryName } = req.params;
    const { limit = 10, random = true } = req.query;
    
    let orderBy = random === 'true' ? 'ORDER BY RANDOM()' : 'ORDER BY q.created_at DESC';
    
    const questionsResult = await pool.query(`
      SELECT q.id, q.question_text, q.difficulty_level, q.explanation
      FROM questions q
      JOIN categories c ON q.category_id = c.id
      WHERE c.name = $1 AND q.is_active = true AND c.is_active = true
      ${orderBy}
      LIMIT $2
    `, [categoryName, parseInt(limit)]);

    if (questionsResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No questions found for category: ${categoryName}`
      });
    }

    // Get answer options for each question
    const questionsWithAnswers = await Promise.all(
      questionsResult.rows.map(async (question) => {
        const answersResult = await pool.query(`
          SELECT id, option_text, is_correct, option_order
          FROM answer_options
          WHERE question_id = $1
          ORDER BY option_order
        `, [question.id]);

        return {
          ...question,
          answers: answersResult.rows
        };
      })
    );

    res.json({
      success: true,
      data: questionsWithAnswers,
      count: questionsWithAnswers.length,
      category: categoryName
    });
  } catch (error) {
    console.error('❌ Error fetching questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch questions',
      error: error.message
    });
  }
});

// Submit quiz session results
app.post('/api/quiz/submit', async (req, res) => {
  try {
    const { categoryName, playerName, score, totalQuestions, timeSpent, sessionData } = req.body;
    
    const result = await pool.query(`
      INSERT INTO quiz_sessions (category_id, player_name, score, total_questions, time_spent, session_data)
      VALUES (
        (SELECT id FROM categories WHERE name = $1),
        $2, $3, $4, $5, $6
      )
      RETURNING id, completed_at
    `, [categoryName, playerName, score, totalQuestions, timeSpent, JSON.stringify(sessionData)]);

    res.json({
      success: true,
      message: 'Quiz session saved successfully',
      data: {
        sessionId: result.rows[0].id,
        completedAt: result.rows[0].completed_at,
        score: score,
        totalQuestions: totalQuestions,
        percentage: Math.round((score / totalQuestions) * 100)
      }
    });
  } catch (error) {
    console.error('❌ Error saving quiz session:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save quiz session',
      error: error.message
    });
  }
});

// Get leaderboard for a category
app.get('/api/categories/:categoryName/leaderboard', async (req, res) => {
  try {
    const { categoryName } = req.params;
    const { limit = 10 } = req.query;
    
    const result = await pool.query(`
      SELECT 
        player_name,
        score,
        total_questions,
        ROUND((score::float / total_questions) * 100, 1) as percentage,
        time_spent,
        completed_at
      FROM quiz_sessions qs
      JOIN categories c ON qs.category_id = c.id
      WHERE c.name = $1
      ORDER BY percentage DESC, time_spent ASC
      LIMIT $2
    `, [categoryName, parseInt(limit)]);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
      category: categoryName
    });
  } catch (error) {
    console.error('❌ Error fetching leaderboard:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard',
      error: error.message
    });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Handle 404 routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Quiz API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🎯 Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;