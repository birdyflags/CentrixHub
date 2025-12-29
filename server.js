const express = require('express');
const { Pool } = require('pg');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

// Neon DB Connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// Root check
app.get('/', (req, res) => res.send('Centrix Backend Online'));

// 🛡️ SECURE FETCH ENDPOINT
app.get('/v1/fetch', async (req, res) => {
    const { key, hwid, gameid } = req.query;

    if (!key || !hwid || !gameid) {
        return res.status(400).send('Missing required parameters');
    }

    try {
        // 1. Validate License & HWID
        const licenseQuery = await pool.query('SELECT * FROM licenses WHERE key = $1', [key]);
        const license = licenseQuery.rows[0];

        if (!license) {
            return res.status(403).send('Invalid License Key');
        }

        if (license.hwid && license.hwid !== hwid) {
            return res.status(403).send('HWID Mismatch. License locked to another device.');
        }

        // Lock HWID if not set
        if (!license.hwid) {
            await pool.query('UPDATE licenses SET hwid = $2 WHERE key = $1', [key, hwid]);
        }

        // 2. Fetch Script for Game
        const scriptQuery = await pool.query('SELECT * FROM scripts WHERE game_id = $1', [gameid]);
        const script = scriptQuery.rows[0];

        if (!script) {
            return res.status(404).send('This game is not supported by Centrix Hub yet.');
        }

        // 3. Return Lua Content
        res.setHeader('Content-Type', 'text/plain');
        res.send(script.lua_content);

    } catch (err) {
        console.error(err);
        res.status(500).send('Internal Server Error');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
