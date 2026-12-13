# For the Curious

Fun facts and honest answers for people who never stopped asking why.

An MVP built during the Vibe Coding course. It turns everyday curiosity and small free moments into short learning moments: a few facts picked for you each day, and answers you can read in about a minute.

## What you can do

- **Home:** ask anything, and get a few facts picked for you today.
- **Explore:** browse facts by category. On mobile, swipe right to save and left to pass.
- **Ask:** get a short answer to any question, then ask follow-ups.
- **Saved:** come back to the facts you saved.

Answers are written by Google Gemini and marked as AI-generated.

## Good to know

- Accounts are only a demo: your name, interests and saved facts stay in your browser (localStorage). Nothing is stored on a server.
- Card images are placeholders for now.

## Run it locally

You need Node.js and a Gemini API key.

1. Install: `npm install`
2. Create `.env.local` with your key: `GEMINI_API_KEY=your-key`
3. Start: `npm run dev` and open http://localhost:3000

Optional settings in `.env.local`:

- `AI_OFF=1` uses sample text instead of Gemini (no requests spent).
- `GEMINI_SEARCH=1` adds Google Search sources to answers (needs billing on the Gemini account).

Built with Next.js.
