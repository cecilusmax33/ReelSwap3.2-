# ReelSwap3.2 by Catalyst Vector AIA

**Upload a photo, pick a template video, and get back a new video starring the person in the photo — copying the original video's exact moves and words in sync.**

ReelSwap3.2 is a video-to-video character replacement tool. It does not work from a text prompt describing a scene. Instead, every template video carries a written **instruction set**: when a photo is uploaded, the person in the photo replaces the person in the original video, with the exact movements and words perfectly in sync. The outcome is a new video starring the uploaded photo.

This repository is the project's open home: the **template instruction library**, the **local workflow**, and the **engine layer** — published so anyone can run a template free on their own GPU, or on a hosted engine.

## How it works

1. Pick a template from [`templates/`](templates/) — each template is one reference video plus its instruction set.
2. Provide a photo of the person who should star in it (two photos for two-person templates).
3. Render:
   - **Free / local:** Wan 2.2 Animate (Alibaba, open source, Apache 2.0) through ComfyUI — see [`workflow/`](workflow/). No watermark, no per-clip cost on your own hardware.
   - **Hosted:** fal.ai models such as Kling reference-to-video — see [`docs/engines.md`](docs/engines.md). Same template, same instructions; only the engine changes.

## Templates

| # | Template | Status |
|---|----------|--------|
| 001 | [The Scream Dance](templates/001-scream-dance.md) — "Smalltown Boy" trend, one or two people | Instruction set complete |

More templates are added as instruction sets: a new template is a new file in `templates/`, never an edit to an existing one.

## Engines

ReelSwap3.2 is built engine-agnostic, in this order:

1. **Local Wan 2.2 Animate** (free, open weights) — the default.
2. **Free cloud GPU** sessions where available.
3. **fal.ai hosted models** (pay-per-use) — when local can't do the job, or for public hosted demos.

Details: [`docs/engines.md`](docs/engines.md).

## Status

In active development by [Catalyst Vector AIA](https://github.com/cecilusmax33). Personal use first; the app is being built so public access and per-clip pricing can switch on at any time. The template library and workflow in this repo are open under the MIT License.

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 Catalyst Vector AIA.
