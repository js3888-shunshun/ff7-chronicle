# FF7 Chronicle

An interactive text adventure set in the Final Fantasy VII universe. Play through an original story featuring Cloud, Tifa, Aerith, Zack, Barrett, and Sephiroth — with branching choices, a living group chat, and AI-driven storytelling powered by Claude.

---

## Features

### Story Mode
- **9-act narrative arc** with a climactic finale generated for your specific choices
- **Typewriter text effect** for immersive scene-by-scene delivery
- **Branching choices** — your decisions shape relationships, tone, and endings
- **5 opening variants** including canon scenarios (Midgar reactor, moonlit ruins with Sephiroth, and more)
- **Canon relationships** enforced in the background (Cloud ↔ Tifa, Zack ↔ Aerith, etc.)

### Group Chat
- **Real-time multi-character chat** with Cloud, Tifa, Aerith, Zack, Barrett, and Sephiroth
- **5 relationship options** per character: Stranger · Friend · Partner · Lover · Enemy
- **Structured memory system** — the AI remembers past conversations and key events
- **Random event trigger** (🎲) to kick off unexpected scenes
- Auto-summarizes memory every 6 meaningful exchanges

### Story Review (Post-Ending)
- **AI-generated novel** — turns your playthrough into readable prose
- **Character profile & dimensions** — MBTI-like analysis, alignment, risk tolerance, relationship style
- **Choice log with impact analysis** — see how each decision mattered
- **3 tabs**: Novel · Choices · Dimensions

### Bilingual
- Full support for **Chinese (Simplified)** and **English** — switch at any time on the start screen

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Web frontend | Next.js 16 (App Router) |
| Styling | Tailwind CSS v4 |
| AI backend | Anthropic Claude (`claude-sonnet-4-5`) via `@anthropic-ai/sdk` |
| API route | `POST /api/chat` — accepts `{ systemPrompt, messages }`, returns `{ content }` |
| Mobile client | Expo / React Native (separate repo) |

---

## Project Structure

```
ff7-chronicle/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.js        # Claude API endpoint
│   ├── page.js                 # Main game UI (story + group chat)
│   ├── layout.js
│   └── globals.css
├── public/
│   └── portraits/              # Character portrait images
│       ├── cloud.jpg
│       ├── tifa.jpg
│       ├── aerith.jpg
│       ├── zack.jpg
│       ├── barrett.jpg
│       └── sephiroth.jpg
├── package.json
└── next.config.mjs
```

---

## Getting Started (Local Development)

### 1. Prerequisites
- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env.local` file in the project root:

```
ANTHROPIC_API_KEY=sk-ant-...your-key-here...
```

> **Important:** Never commit this file. It is already excluded by `.gitignore`.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploy to Vercel (Recommended)

Deploying to Vercel lets the mobile app connect to the backend **without your computer needing to be on**.

### Step 1 — Push this repo to GitHub
If you haven't already, push this project to your GitHub account.

### Step 2 — Import to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in (free tier is sufficient)
2. Click **Add New → Project**
3. Select this GitHub repository
4. Click **Deploy** (Vercel auto-detects Next.js — no build settings needed)

### Step 3 — Add the API key as an environment variable
In your Vercel project dashboard:
1. Go to **Settings → Environment Variables**
2. Add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-...your-key...`
   - **Environment:** Production, Preview, Development (check all three)
3. Click **Save**, then **Redeploy**

### Step 4 — Update the mobile app
Once deployed, you'll get a URL like `https://ff7-chronicle.vercel.app`.

In the mobile app's `.env` file:
```
EXPO_PUBLIC_API_BASE_URL=https://ff7-chronicle.vercel.app
```

---

## API Reference

### `POST /api/chat`

The single endpoint used by both the web and mobile clients.

**Request body:**
```json
{
  "systemPrompt": "You are playing Cloud Strife...",
  "messages": [
    { "role": "user", "content": "What should we do next?" }
  ]
}
```

**Response:**
```json
{
  "content": "Cloud adjusts his sword and looks toward the reactor..."
}
```

**Error response:**
```json
{
  "error": "description of what went wrong"
}
```

---

## Mobile App

The companion mobile app (Expo / React Native) connects to this backend.

- Repo: [ff7-chronicle-mobile](https://github.com/js3888-shunshun/ff7-chronicle-mobile)
- Requires Expo Go (iOS / Android) for development
- Set `EXPO_PUBLIC_API_BASE_URL` to your Vercel deployment URL

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes | Your Anthropic API key from [console.anthropic.com](https://console.anthropic.com/) |

---

## License

Personal project. All Final Fantasy VII characters and lore belong to Square Enix. This project is non-commercial fan work.
