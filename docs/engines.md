# Engines — one template, any engine

ReelSwap3.2 separates the **template** (reference video + instruction set) from the **engine** that renders it. A template never changes when the engine changes. Engines are tried in this order:

## 1. Local — Wan 2.2 Animate (free, default)

Open-source weights (Apache 2.0) running in ComfyUI on your own NVIDIA GPU. Zero per-clip cost, no watermark. See [`../workflow/wan-2.2-animate-comfyui.md`](../workflow/wan-2.2-animate-comfyui.md).

## 2. Free cloud GPU

Colab / Kaggle-style sessions can run the same ComfyUI workflow when no local GPU is available. Sessions time out, so this suits short templates and testing.

## 3. Hosted — fal.ai (pay-per-use fallback)

One fal.ai API key covers every hosted model; switching models is an endpoint change, nothing else:

- **Kling O3 Pro reference-to-video** — `fal-ai/kling-video/o3/pro/reference-to-video`. Takes the source video, the instruction set as prompt, and reference images; rebuilds the clip while the original motion holds.
- **Kling 4.0 reference-to-video** — accepts multiple reference images and videos; used when a template needs more references than O3 takes.
- Hosted Wan 2.2 Animate is also available on fal for the same workflow without local hardware.

Hosted rendering is used when local can't do the job, for public demos, and when the user chooses it. Prices are per second of video and change over time — check the model's fal page for current pricing before budgeting a render.

## Routing rule

Free first, always the best engine for the job: local Wan → free cloud GPU → fal.ai hosted. Paid rendering is the fallback, never the default.
