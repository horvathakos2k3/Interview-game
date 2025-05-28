-- Interview Game Database Schema
-- PostgreSQL 13+ kompatibilis

-- Adatbázis létrehozása (opcionális, ha még nincs)
-- CREATE DATABASE interview_game;

-- Kapcsolódás az adatbázishoz
-- \c interview_game;

-- UUID extension engedélyezése
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Kategóriák tábla
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    icon VARCHAR(10) NOT NULL,
    color VARCHAR(20) NOT NULL DEFAULT 'bg-gray-500',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Kérdések tábla
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
    explanation TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Válaszlehetőségek tábla
CREATE TABLE answer_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT false,
    option_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Kvíz munkamenetek tábla (játékosok eredményei)
CREATE TABLE quiz_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id),
    player_name VARCHAR(100),
    score INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    time_spent INTEGER DEFAULT 0, -- másodpercben
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    session_data JSONB -- válaszok tárolása
);

-- Indexek a jobb teljesítményért
CREATE INDEX idx_questions_category ON questions(category_id);
CREATE INDEX idx_questions_active ON questions(is_active);
CREATE INDEX idx_answer_options_question ON answer_options(question_id);
CREATE INDEX idx_answer_options_order ON answer_options(question_id, option_order);
CREATE INDEX idx_quiz_sessions_category ON quiz_sessions(category_id);
CREATE INDEX idx_quiz_sessions_completed ON quiz_sessions(completed_at);

-- Trigger az updated_at automatikus frissítéséhez
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_categories_updated_at 
    BEFORE UPDATE ON categories 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_questions_updated_at 
    BEFORE UPDATE ON questions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Validációs constraint-ek
ALTER TABLE answer_options 
ADD CONSTRAINT check_option_order_positive 
CHECK (option_order > 0);

-- Minden kérdéshez pontosan egy helyes válasz constraint
-- (ezt külön trigger-rel fogjuk kezelni)

-- Kategóriák alapadatai
INSERT INTO categories (name, display_name, description, icon, color) VALUES 
('oop', 'Objektumorientált Programozás', 'OOP alapelvek, öröklődés, polimorfizmus, absztrakció', '🧩', 'bg-blue-500'),
('java', 'Java', 'Java programozási nyelv, JVM, Spring framework', '☕', 'bg-orange-500'),
('database', 'Adatbázis', 'SQL, NoSQL, relációs adatbázisok, indexelés', '🗃️', 'bg-green-500'),
('algorithms', 'Algoritmusok', 'Adatszerkezetek, rendezési algoritmusok, komplexitás', '⚡', 'bg-purple-500'),
('web', 'Webfejlesztés', 'Frontend, backend, HTTP, REST API, JavaScript', '🌐', 'bg-cyan-500');

-- Kommentek a táblákhoz
COMMENT ON TABLE categories IS 'Kvíz kategóriák (OOP, Java, stb.)';
COMMENT ON TABLE questions IS 'Kvíz kérdések szövegei és metaadatai';
COMMENT ON TABLE answer_options IS 'Válaszlehetőségek minden kérdéshez';
COMMENT ON TABLE quiz_sessions IS 'Befejezett kvíz munkamenetek eredményei';

COMMENT ON COLUMN questions.difficulty_level IS '1=Könnyű, 2=Közepes, 3=Nehéz, 4=Expert, 5=Extrém';
COMMENT ON COLUMN quiz_sessions.session_data IS 'JSON: válaszok, időzítés, részletes eredmények';