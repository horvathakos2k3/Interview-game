
CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id),
    total_questions INTEGER NOT NULL CHECK (total_questions > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'in_progress'
        CHECK (status IN ('in_progress', 'completed')),
    score INTEGER,            -- NULL, amíg a kör le nem zárul
    time_spent INTEGER,       -- másodperc; NULL, amíg le nem zárul
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE quiz_attempt_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attempt_id UUID NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id UUID NOT NULL REFERENCES questions(id),
    position INTEGER NOT NULL,
    selected_answer_id UUID REFERENCES answer_options(id),
    is_correct BOOLEAN,
    answered_at TIMESTAMP WITH TIME ZONE,
    UNIQUE (attempt_id, question_id)
);

CREATE INDEX idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX idx_quiz_attempts_status ON quiz_attempts(status);
CREATE INDEX idx_quiz_attempt_questions_attempt ON quiz_attempt_questions(attempt_id);

COMMENT ON TABLE quiz_attempts IS 'Szerver-oldali, hiteles kvíz-próbálkozások (K2)';
COMMENT ON TABLE quiz_attempt_questions IS 'Egy attempt kiadott kérdései és a lezárt válaszai';
COMMENT ON COLUMN quiz_attempt_questions.selected_answer_id IS 'Az első, lezárt válasz; NULL amíg nincs válasz';