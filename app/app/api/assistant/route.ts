import { NextResponse } from "next/server";
import { TEMPLATES } from "@/lib/templates";
import { comfyBaseUrl, falConfigured } from "@/lib/engines";

function localAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("template") || q.includes("scream")) {
    const t = TEMPLATES[0];
    return `Right now there is one template: "${t.name}" — ${t.tagline} It's a ${t.durationSeconds}-second vertical (${t.aspect}) clip for ${t.people}. Its instruction set tells the engine to replace the person in the original with the person in your photo, copying every movement and the mouth movements exactly, keeping the original camera, setting, and audio.`;
  }
  if (q.includes("engine") || q.includes("render") || q.includes("fal") || q.includes("wan")) {
    return `ReelSwap routes every job to the best available engine, free first: (1) Wan 2.2 Animate running locally through ComfyUI (configured at ${comfyBaseUrl()}), then (2) fal.ai's Kling reference-to-video as the hosted fallback. fal is currently ${falConfigured() ? "connected" : "not connected — FAL_KEY is not set on the server yet"}, so jobs wait until an engine is available.`;
  }
  if (q.includes("instruction") || q.includes("new template") || q.includes("write")) {
    return `A template's instruction set has six parts: IDENTITY (who replaces whom, appearance unchanged), MOVEMENT (copy every move exactly, in order), WORDS AND SYNC (mouth movements matched to the original audio), CAMERA AND SETTING (keep framing, cuts, background, lighting), AUDIO (original track unchanged), and OUTPUT (same length, vertical 9:16, no text or watermark). Write those six for any new clip and it becomes a template.`;
  }
  return `I can explain the templates, how the engines route a render (local Wan 2.2 Animate first, fal.ai as fallback), and how to write an instruction set for a new template. Ask me about any of those.`;
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { question?: string } | null;
  const question = body?.question?.trim();
  if (!question) {
    return NextResponse.json({ error: "Ask a question first." }, { status: 400 });
  }

  const key = process.env.GEMINI_API_KEY;
  if (key) {
    try {
      const context = TEMPLATES.map(
        (t) => `Template "${t.name}": ${t.tagline} Instructions: ${t.instructions}`
      ).join("\n\n");
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are the built-in assistant for ReelSwap3.2 by Catalyst Vector AIA, a video-to-video character replacement app. Engines: local Wan 2.2 Animate via ComfyUI first, fal.ai Kling reference-to-video as fallback. Answer briefly and plainly.\n\n${context}\n\nUser question: ${question}`,
                  },
                ],
              },
            ],
          }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return NextResponse.json({ answer: text, source: "gemini" });
      }
    } catch {
      // fall through to the local answer
    }
  }

  return NextResponse.json({ answer: localAnswer(question), source: "local" });
}
