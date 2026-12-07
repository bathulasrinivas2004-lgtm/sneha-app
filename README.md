# Sneha

**Meet people. Build connections. Create your own world.**

Sneha is a multilingual AI social web application built with React, TypeScript, Tailwind CSS, Express, and the Google GenAI SDK. Users meet fictional AI personalities through realistic first-meeting scenarios, converse naturally across Indian regional languages (including Telangana and Andhra Telugu), build contextual relationship milestones, manage editable memories, and create custom AI characters.

## Architecture

- **Frontend (`src/`)**: React 19 + TypeScript + Vite SPA styled with Tailwind CSS v4 and spring motion transitions (`motion`). Client state and custom characters persist locally with schema validation and canvas-based avatar compression (`src/utils/imageResize.ts`).
- **Backend (`server.ts`)**: Express server serving `/api/health` and `/api/chat` alongside Vite middleware in development or the compiled `dist/` bundle in production.
- **AI Layer (`server.ts` & `src/services/aiService.ts`)**: All Gemini SDK requests run strictly server-side using `@google/genai`, with sliding-window IP rate limiting, strict input sanitization, prompt-context delimiting, HTTP security headers, and client-side request timeouts.

## Environment Variables

Copy `.env.example` to `.env` and configure your values:

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for live AI chat) | Server-side Gemini API key. Never expose with `VITE_`. |
| `GEMINI_MODEL` | No | Optional model override (defaults to `gemini-4-hydrogen`). |
| `PORT` | No | HTTP listen port (defaults to `3000`). |

## Local Development

```bash
npm install
npm run dev
```

The app and API server run together on `http://localhost:3000`.

## Quality Checks & Production Build

```bash
npm run lint
npm run build
NODE_ENV=production npm start
```
