# Database Setup
## 🇬🇧 English

This folder contains the PostgreSQL database schema and changes.

### File roles

- **`schema.sql`** — The initial schema. Creates the `categories`, 
  `questions`, `answer_options`, `quiz_sessions` tables and inserts the 
  category seed data. Runs first when setting up a new DB.

- **`migrations/`** — Schema changes recorded in chronological order. 
  Each migration runs exactly once and is never modified afterwards. 
  File names are numbered (`001_`, `002_`, ...) and must be executed in 
  order.

- **`test_data.sql`** — Insert test data (optional).

### Setting up a new database (greenfield)

```bash
# 1. Create the database
createdb interview_game

# 2. Initial schema
psql -d interview_game -f schema.sql

# 3. Migrations in order
psql -d interview_game -f migrations/001_add_users.sql
psql -d interview_game -f migrations/002_add_pending_questions.sql

# 4. (Optional) Test data
psql -d interview_game -f test_data.sql
```

### Adding a new migration

When a schema change is needed on an existing DB:

1. Create a new file: `migrations/00X_description.sql` (e.g. 
   `002_add_user_settings.sql`)
2. The file should only contain `ALTER TABLE`, `CREATE INDEX`, 
   `CREATE TABLE`, etc. commands — never `DROP DATABASE` or any 
   destructive operation that causes data loss
3. Test on a development DB
4. Run on the production DB once verified safe
5. Commit to Git