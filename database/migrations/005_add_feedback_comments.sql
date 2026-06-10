-- Migration: feedback_comments table (Phase 3 — comments on feedback)

CREATE TABLE feedback_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    feedback_id UUID NOT NULL REFERENCES feedback(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_feedback_comments_feedback ON feedback_comments(feedback_id);

COMMENT ON TABLE feedback_comments IS 'Comments on feedback entries; one row per comment';
COMMENT ON COLUMN feedback_comments.user_id IS 'The comment author. CASCADE delete with the user.';