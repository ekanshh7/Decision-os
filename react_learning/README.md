# Second Brain

## Problem Statement
When you make a decision under time pressure, it’s easy to lose the “why” behind it. A week later you remember what you chose, but not the context, alternatives, or the confidence you felt at the time—so it’s hard to learn and calibrate your judgment.

Second Brain is a small React app that helps you log decisions as structured “cognitive snapshots,” then replay them later and add reflections once outcomes are known.

## Features
- Log a decision with situation, options, chosen option, confidence, and expected outcome
- Decision History feed (newest first) with Replay links
- Decision Replay page with a “Reflection System” (actual outcome, 1–5 rating, notes)
- Dashboard analytics:
  - total decisions logged
  - pending reflections
  - confidence gap (average confidence vs. average outcome rating scaled to 0–100)
- Protected routes with a simple mock auth foundation (easy to swap for real auth later)
- Clean, dark UI built with Tailwind

## Tech Stack
- React (Vite)
- React Router
- Tailwind CSS (v4 via Vite plugin)
- Supabase (client + database table access)

## Setup Instructions
1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project and a `decisions` table.
   - This app currently reads/writes to a table named `decisions`.
   - Expected fields used by the UI/services include:
     - `id` (primary key)
     - `user_id` (string)
     - `situation` (text)
     - `options` (json / jsonb array of strings)
     - `chosenOption` (text)
     - `confidence` (int)
     - `expectedOutcome` (text)
     - `reflection` (json / jsonb object; optional)
     - `created_at` (timestamp)

3. Add environment variables.
   - In `react_learning/`, create `.env.local`:

   ```bash
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

