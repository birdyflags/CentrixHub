-- Centrix Hub: Database Schema (PostgreSQL)

-- Table to store script content mapped to game IDs
CREATE TABLE IF NOT EXISTS scripts (
    id SERIAL PRIMARY KEY,
    game_id BIGINT UNIQUE NOT NULL,
    game_name TEXT NOT NULL,
    lua_content TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table to store user licenses and HWID locks
CREATE TABLE IF NOT EXISTS licenses (
    id SERIAL PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    hwid TEXT,
    expiry DATE,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table for system settings (like Discord Channel IDs)
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- Seed initial settings
INSERT INTO settings (key, value) VALUES ('changelog_guild_id', '1444671575109402648') ON CONFLICT (key) DO NOTHING;
