-- Migráció: pending_questions és pending_answer_options táblák

CREATE TABLE pending_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    submitted_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    difficulty_level INTEGER NOT NULL CHECK (difficulty_level BETWEEN 1 AND 5),
    explanation TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_reason TEXT,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE pending_answer_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pending_question_id UUID NOT NULL REFERENCES pending_questions(id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT false,
    option_order INTEGER NOT NULL CHECK (option_order > 0)
);

CREATE INDEX idx_pending_questions_status ON pending_questions(status);
CREATE INDEX idx_pending_questions_submitted_by ON pending_questions(submitted_by);
CREATE INDEX idx_pending_questions_category ON pending_questions(category_id);
CREATE INDEX idx_pending_answer_options_question ON pending_answer_options(pending_question_id);

COMMENT ON TABLE pending_questions IS 'User által beküldött, admin által felülvizsgálandó kérdések';
COMMENT ON COLUMN pending_questions.status IS 'pending = vár a döntésre, approved = elfogadva (átkerül questions-be), rejected = elutasítva';
COMMENT ON COLUMN pending_questions.submitted_by IS 'A javasló user. CASCADE törlés.';
COMMENT ON TABLE pending_answer_options IS 'A pending_questions válaszlehetőségei (4 db kérdésenként)';