-- Migration: feedback_votes table (Phase 2 — voting on feedback)

CREATE TABLE feedback_votes (
    feedback_id UUID NOT NULL REFERENCES feedback(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (feedback_id, user_id)
);

COMMENT ON TABLE feedback_votes IS 'Upvotes on feedback; one vote per (feedback, user) enforced by the composite primary key';