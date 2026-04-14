import { pool } from "../config/db.js";

export const getActiveCategoriesWithCounts = async () => {
  const result = await pool.query(`
    SELECT 
      id, name, display_name, description, icon, color, is_active,
      (SELECT COUNT(*) FROM questions WHERE category_id = categories.id AND is_active = true) as question_count
    FROM categories
    WHERE is_active = true
    ORDER BY display_name
  `);
  return result.rows;
};

export const getCategoryByName = async (name) => {
  const result = await pool.query(
    `
    SELECT id, name, display_name
    FROM categories
    WHERE name = $1
      AND is_active = true
    LIMIT 1
    `,
    [name]
  );

  return result.rows[0] || null;
};