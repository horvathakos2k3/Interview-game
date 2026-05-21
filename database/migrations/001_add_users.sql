-- Migráció: users tábla létrehozása és quiz_sessions kapcsolat
-- 
-- Ez a migráció a futó adatbázis snapshot-ja - a séma manuálisan
-- alakult ki több lépésben, itt egy idealizált, összegyűjtött formában van.
--
-- Tartalmazza: bcrypt + saját JWT alapú auth támogatás, majd a Firebase
-- Auth-ra való átállás eredménye (password_hash nullable, firebase_uid
-- UNIQUE).

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    -- password_hash NULL Firebase-en keresztül regisztrált usereknél
    -- (a Firebase tárolja a jelszót, a backend csak a profil adatokat)
    password_hash VARCHAR(255),
    -- firebase_uid NULL azoknál a régi usereknél, akik még a Firebase
    -- integráció előtt jöttek létre
    firebase_uid TEXT UNIQUE,
    role VARCHAR(20) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    profile_picture VARCHAR(255),
    total_quiz_count INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- quiz_sessions tábla kibővítése user kapcsolattal
-- A user_id nullable, mert vendég játékosok (player_name nélkül) is
-- játszhatnak
ALTER TABLE quiz_sessions
ADD COLUMN user_id UUID REFERENCES users(id);

-- Indexek a gyakori lekérdezésekhez
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_quiz_sessions_user_id ON quiz_sessions(user_id);

-- Kommentek
COMMENT ON TABLE users IS 'Regisztrált felhasználók (Firebase Auth + saját profil)';
COMMENT ON COLUMN users.password_hash IS 'NULL Firebase-en regisztrált usereknél';
COMMENT ON COLUMN users.firebase_uid IS 'Firebase Authentication UID, NULL a régi (bcrypt) usereknél';
COMMENT ON COLUMN users.role IS 'Pl. user, admin';