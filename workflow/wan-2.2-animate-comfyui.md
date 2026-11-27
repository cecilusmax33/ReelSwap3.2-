# Local workflow — Wan 2.2 Animate in ComfyUI

The free engine for ReelSwap3.2. Wan 2.2 Animate (Alibaba, open source, Apache 2.0) is a motion-transfer model: feed it a driving video plus a reference character image, and it produces that character performing the driving motion. Its replacement mode swaps the person in a real video while keeping the scene, camera, and light — exactly the ReelSwap job. No watermark, no credits, no per-clip cost when self-hosted.

## What you need

- An NVIDIA GPU:
  - **16 GB VRAM** — runs the FP8 build at 512×768 (roughly 6–9 minutes per 5-second clip).
  - **24 GB VRAM** — runs BF16 at 720p (roughly 3–4 minutes per 5-second clip).
- [ComfyUI](https://github.com/comfyanonymous/ComfyUI) with the [ComfyUI-WanVideoWrapper](https://github.com/kijai/ComfyUI-WanVideoWrapper) custom nodes.
- Model files from Hugging Face, `Wan-AI/Wan2.2-Animate` (~28 GB BF16, ~14 GB FP8; GGUF quantizations exist for smaller cards).

## Render steps

1. Load the template's reference video as the driving video.
2. Load the user's photo as the reference character image.
3. Select **replacement mode** so the character takes over the person in the video while the original scene, camera movement, and lighting are preserved.
4. Paste the template's instruction set (see `templates/`) as the prompt — the instructions govern identity, movement, and sync; the model supplies the motion transfer.
5. Render at the resolution your VRAM supports; keep the original audio track and mux it back unchanged.

## Notes

- Render time is minutes per clip, not seconds — this is the trade for a zero per-clip cost.
- If no suitable GPU is available, the same template renders on a hosted engine instead — see [`../docs/engines.md`](../docs/engines.md). The template and its instructions do not change; only the engine does.
