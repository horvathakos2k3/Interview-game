

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    firebase_uid TEXT UNIQUE,
    role VARCHAR(20) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    profile_picture VARCHAR(255),
    total_quiz_count INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE quiz_sessions
ADD COLUMN user_id UUID REFERENCES users(id);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_quiz_sessions_user_id ON quiz_sessions(user_id);

COMMENT ON TABLE users IS 'Regisztrált felhasználók (Firebase Auth + saját profil)';
COMMENT ON COLUMN users.password_hash IS 'NULL Firebase-en regisztrált usereknél';
COMMENT ON COLUMN users.firebase_uid IS 'Firebase Authentication UID, NULL a régi (bcrypt) usereknél';
COMMENT ON COLUMN users.role IS 'Pl. user, admin';