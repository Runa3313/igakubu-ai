# igakubu-ai

![CI](https://github.com/Runa3313/igakubu-ai/actions/workflows/ci.yml/badge.svg)

AI-powered practice tool for Japanese medical school applicants, built during an internship at Studykarte Inc. It combines two modes:

- **Individual interview practice** — an AI interviewer asks university-specific questions and follows up on vague or weak answers. Each answer receives a score, an admission-policy match score, strengths, improvements, and a model answer.
- **Group discussion (GD) practice** — four AI participants with adjustable intelligence, stance, and quirks discuss a theme with the user. Real-time scores cover listening, logic, empathy, redirecting the discussion, timing, and specificity.

Both modes support **time-limited** (matches the real exam length) and **turn-based** practice.

## Tech stack

Next.js (App Router) · React · TypeScript · Claude API (Anthropic SDK) · Vitest · GitHub Actions · Vercel

The API key stays server-side in Next.js route handlers (`/api/gd`, `/api/interview`).

## Testing

- **Unit tests** — LLM-response parsing, score clamping, interview-turn construction
- **API tests** — both route handlers with the Anthropic SDK mocked (no network, no cost)
- **Data-integrity tests** — universities, themes, characters
- **CI** — lint, generated Next.js route types, type-check, tests with coverage, and production build on every push

```bash
npm test
npm run test:coverage
```

## Getting started

```bash
npm install
echo "ANTHROPIC_API_KEY=your-key" > .env.local
npm run dev
```

Open http://localhost:3000.

## Project structure

```
src/
  app/
    gd/ interview/        # practice pages
    api/gd/ api/interview/ # server-side Claude API calls
  lib/                    # parsing & turn-building logic (unit-tested)
  data/                   # universities, themes, characters
```
