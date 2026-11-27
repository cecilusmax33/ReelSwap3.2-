# ReelSwap3.2 app

The ReelSwap3.2 web app by Catalyst Vector AIA: upload a photo, pick a template
video, and get back a new video starring the person in the photo — copying the
template's exact movements and words in sync.

Built from the saved ReelSwap3.2 build prompt (see the project goal files).
The open template library lives at the root of the ReelSwap3.2- repository;
this app is in `app/` there and deployed to Vercel.

## Flow

Home (template gallery) → upload a photo → Generate → job created via
`/api/jobs` → progress view polls `/api/jobs/[id]` → result player + Download.
Render history is kept in the browser (localStorage) in v1.

## Engines (server-side only)

Routing is free-first, in `lib/engines.ts`:

1. **Local Wan 2.2 Animate** via ComfyUI (`COMFYUI_BASE_URL`, default
   `http://localhost:8188`) — free, open weights.
2. **fal.ai Kling reference-to-video** (`fal-ai/kling-video/o3/pro/reference-to-video`)
   with `FAL_KEY` as a server secret — hosted fallback.

A job honestly reports `waiting_for_engine` with the exact missing piece
(no key, template video not hosted, photo hosting not wired) instead of
faking a render. Photo hosting + durable job storage (Supabase) are the next
wiring steps; every job already carries a `user_id` so accounts and pricing
can switch on without a rewrite.

## Assistant

`/api/assistant` answers from the template/engine data locally, and uses
Gemini when `GEMINI_API_KEY` is set.

## Develop

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env.local` for local engine keys.
