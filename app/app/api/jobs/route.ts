import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getTemplate } from "@/lib/templates";
import { createJob, listJobs, type Job } from "@/lib/jobs";
import { routeJob, submitToFal } from "@/lib/engines";

export async function GET() {
  return NextResponse.json({ jobs: listJobs() });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    templateId?: string;
    photoName?: string;
    photoUrl?: string | null;
  } | null;

  const template = body?.templateId ? getTemplate(body.templateId) : undefined;
  if (!template) {
    return NextResponse.json({ error: "Unknown template." }, { status: 400 });
  }
  if (!body?.photoName) {
    return NextResponse.json({ error: "A photo upload is required." }, { status: 400 });
  }

  const photoUrl = body.photoUrl ?? null;
  const route = await routeJob(template, !!photoUrl);

  const job: Job = {
    id: randomUUID(),
    user_id: "local-user",
    templateId: template.id,
    templateName: template.name,
    photoName: body.photoName,
    photoUrl,
    status: route.engine ? "rendering" : "waiting_for_engine",
    engine: route.engine,
    detail: route.waitingReason,
    falRequestId: null,
    resultVideoUrl: null,
    createdAt: new Date().toISOString(),
  };

  if (route.engine === "fal-kling" && photoUrl) {
    try {
      job.falRequestId = await submitToFal(template, photoUrl);
    } catch {
      job.status = "failed";
      job.detail = "The hosted engine could not accept the job. No charge was made by this app.";
    }
  }
  if (route.engine === "local-wan") {
    job.detail =
      "Local Wan engine detected. Workflow submission lands with the ComfyUI workflow file — this job is queued for it.";
    job.status = "queued";
  }

  createJob(job);
  return NextResponse.json({ job }, { status: 201 });
}
