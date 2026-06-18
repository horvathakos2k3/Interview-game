
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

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

CREATE TABLE answer_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT false,
    option_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE quiz_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id),
    player_name VARCHAR(100),
    score INTEGER DEFAULT 0,
    total_questions INTEGER DEFAULT 0,
    time_spent INTEGER DEFAULT 0, 
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    session_data JSONB 
);

CREATE INDEX idx_questions_category ON questions(category_id);
CREATE INDEX idx_questions_active ON questions(is_active);
CREATE INDEX idx_answer_options_question ON answer_options(question_id);
CREATE INDEX idx_answer_options_order ON answer_options(question_id, option_order);
CREATE INDEX idx_quiz_sessions_category ON quiz_sessions(category_id);
CREATE INDEX idx_quiz_sessions_completed ON quiz_sessions(completed_at);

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

ALTER TABLE answer_options 
ADD CONSTRAINT check_option_order_positive 
CHECK (option_order > 0);



INSERT INTO categories (name, display_name, description, icon, color) VALUES 
('java-basics', 'Java Basics', 'Java fundamentals, JVM, data types, OOP basics', '☕', 'bg-orange-500'),
('oop', 'Object-Oriented Programming', 'OOP principles, inheritance, polymorphism, abstraction', '🏗️', 'bg-blue-500'),
('java-strings', 'Java Strings', 'String manipulation, StringBuilder, immutability, common methods', '🔤', 'bg-cyan-500'),
('memory-management', 'Memory Management & JVM', 'Heap, stack, garbage collection, JVM memory model', '🧠', 'bg-purple-500'),
('exceptions', 'Exception Handling', 'Try-catch, checked vs unchecked, custom exceptions, best practices', '⚠️', 'bg-red-500'),
('collections', 'Collections Framework', 'List, Set, Map, Queue, iterators, generics', '📚', 'bg-green-500'),
('multithreading', 'Multithreading', 'Threads, synchronization, concurrency, ExecutorService', '🔄', 'bg-yellow-500'),
('java-versioning', 'Java Versions & Features', 'Java 8-21 features, lambdas, streams, records, sealed classes', '🆕', 'bg-indigo-500'),
('security', 'Security & OWASP', 'OWASP Top 10, authentication, authorization, common vulnerabilities', '🛡️', 'bg-red-600'),
('web-principles', 'Web & REST Principles', 'HTTP methods, REST constraints, status codes, API design', '🌐', 'bg-cyan-600'),
('design-patterns', 'Design Patterns & SOLID', 'Creational, structural, behavioral patterns, SOLID principles', '🎨', 'bg-pink-500'),
('spring-framework', 'Spring Framework', 'Spring Boot, dependency injection, beans, Spring MVC, annotations', '🌱', 'bg-emerald-500'),
('testing', 'Testing & Quality', 'Unit testing, JUnit, Mockito, TDD, code quality', '🧪', 'bg-lime-500'),
('deployment', 'CI/CD & Docker', 'Docker, CI/CD pipelines, containers, deployment strategies', '🚀', 'bg-sky-500'),
('git', 'Git & Version Control', 'Git commands, branching, merging, pull requests, workflows', '📝', 'bg-gray-600'),
('databases', 'Database & JPA/Hibernate', 'JPA, Hibernate, ORM, entity mapping, relationships, queries', '🗃️', 'bg-teal-500'),
('sql', 'SQL Fundamentals', 'SELECT, JOIN, subqueries, indexing, normalization', '💾', 'bg-slate-500')
ON CONFLICT (name) DO NOTHING;

COMMENT ON TABLE categories IS 'Quiz categories (OOP, Java, etc.)';
COMMENT ON TABLE questions IS 'Quiz question texts and metadata';
COMMENT ON TABLE answer_options IS 'Answer options for each question';
COMMENT ON TABLE quiz_sessions IS 'Completed quiz session results';

COMMENT ON COLUMN questions.difficulty_level IS '1=Easy, 2=Medium, 3=Hard, 4=Expert, 5=Extreme';
COMMENT ON COLUMN quiz_sessions.session_data IS 'JSON: answers, timing, detailed results';