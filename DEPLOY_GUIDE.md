# Centrix Hub: Deployment Guide

Follow these steps to get your secure loader and publishing bot online!

## 1. Database Setup (Neon DB)
1. Go to [Neon.tech](https://neon.tech) and create a free project.
2. Copy your **Connection String** (it starts with `postgres://...`).
3. Run the SQL from `schema.sql` in the Neon SQL Editor to create the tables.

## 2. Discord Bot Setup
1. Go to [Discord Developer Portal](https://discord.com/developers/applications).
2. Create a New Application -> Bot.
3. Reset/Copy the **Token**.
4. In **OAuth2** -> **URL Generator**, select `bot` + `Administrator` and invite it to your server.
5. Ensure you have a channel named `#change-logs`.

## 3. Backend Deployment (Render)
1. Push your `CentrixBackend` folder to a private GitHub repository.
2. Go to [Render.com](https://render.com) and create a new **Web Service**.
3. Connect your GitHub repo.
4. Add these **Environment Variables** in the Render settings:
   - `DATABASE_URL`: Your Neon string.
   - `BOT_TOKEN`: Your Discord bot token.
5. Render will automatically build and deploy the server.

## 4. Usage
- **Publishing:** In Discord, use `/publish game_name: "Test" game_id: "123" lua_script: "print('hii')" changes: "New UI|Fixed Bugs"`.
- **Executing:** Update the `API_URL` in `loader.lua` with your Render URL and execute it!

## Security Notes
- The backend handles **HWID Locking** automatically on the first use of a key.
- The loader kicks players using executors without standard functions.
- Scripts are only delivered if the key is valid.
