-- Migration: feedback table (Phase 1 — user feedback system)

CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL
        CHECK (type IN ('bug', 'idea', 'other')),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_feedback_user ON feedback(user_id);
CREATE INDEX idx_feedback_created_at ON feedback(created_at DESC);

COMMENT ON TABLE feedback IS 'User-submitted feedback: free text + type + 1-5 rating';
COMMENT ON COLUMN feedback.type IS 'bug = problem report, idea = suggestion, other';
COMMENT ON COLUMN feedback.updated_at IS 'Set when an admin edits the feedback; NULL until first edit';