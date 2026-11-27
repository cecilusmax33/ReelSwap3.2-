import type { Template } from "./templates";

/**
 * Engine routing — free first, best engine for the job:
 *   1. Local Wan 2.2 Animate via ComfyUI (free, open weights, your GPU)
 *   2. fal.ai hosted models (pay-per-use fallback, one FAL_KEY)
 *
 * Keys live only on the server (env vars), never in the browser.
 */

export const FAL_MODEL = "fal-ai/kling-video/o3/pro/reference-to-video";

export function comfyBaseUrl(): string {
  return process.env.COMFYUI_BASE_URL || "http://localhost:8188";
}

export function falConfigured(): boolean {
  return !!process.env.FAL_KEY;
}

export async function comfyReachable(): Promise<boolean> {
  try {
    const res = await fetch(`${comfyBaseUrl()}/system_stats`, {
      signal: AbortSignal.timeout(1500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export interface RouteDecision {
  engine: "local-wan" | "fal-kling" | null;
  /** When engine is null, this says exactly what is missing. */
  waitingReason: string | null;
}

export async function routeJob(
  template: Template,
  photoIsPublicUrl: boolean
): Promise<RouteDecision> {
  if (await comfyReachable()) {
    return { engine: "local-wan", waitingReason: null };
  }
  if (!falConfigured()) {
    return {
      engine: null,
      waitingReason:
        "No render engine is connected yet. Start the local Wan 2.2 Animate engine (ComfyUI) or set FAL_KEY on the server to enable the fal.ai hosted engine.",
    };
  }
  if (!template.referenceVideoUrl) {
    return {
      engine: null,
      waitingReason: `fal.ai is connected, but the "${template.name}" template's reference video is not hosted yet — the hosted engine needs a public video URL. Hosting the template videos is the next wiring step.`,
    };
  }
  if (!photoIsPublicUrl) {
    return {
      engine: null,
      waitingReason:
        "fal.ai is connected, but the uploaded photo is stored in this session only — the hosted engine needs a public photo URL. Photo hosting (Supabase) is the next wiring step.",
    };
  }
  return { engine: "fal-kling", waitingReason: null };
}

/** Submit a job to fal's queue. Returns the fal request id. */
export async function submitToFal(
  template: Template,
  photoUrl: string
): Promise<string> {
  const res = await fetch(`https://queue.fal.run/${FAL_MODEL}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${process.env.FAL_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: template.instructions,
      video_url: template.referenceVideoUrl,
      reference_image_urls: [photoUrl],
    }),
  });
  if (!res.ok) {
    throw new Error(`fal submit failed: ${res.status}`);
  }
  const data = (await res.json()) as { request_id: string };
  return data.request_id;
}

/** Poll a fal queue request. Returns the result video URL when complete. */
export async function pollFal(
  requestId: string
): Promise<{ done: boolean; videoUrl?: string; failed?: string }> {
  const statusRes = await fetch(
    `https://queue.fal.run/${FAL_MODEL}/requests/${requestId}/status`,
    { headers: { Authorization: `Key ${process.env.FAL_KEY}` } }
  );
  if (!statusRes.ok) return { done: false };
  const status = (await statusRes.json()) as { status: string };
  if (status.status === "COMPLETED") {
    const resultRes = await fetch(
      `https://queue.fal.run/${FAL_MODEL}/requests/${requestId}`,
      { headers: { Authorization: `Key ${process.env.FAL_KEY}` } }
    );
    if (!resultRes.ok) return { done: true, failed: "Could not fetch the finished render." };
    const result = (await resultRes.json()) as {
      video?: { url: string };
    };
    return { done: true, videoUrl: result.video?.url };
  }
  if (status.status === "FAILED") {
    return { done: true, failed: "The hosted engine reported a failed render." };
  }
  return { done: false };
}
