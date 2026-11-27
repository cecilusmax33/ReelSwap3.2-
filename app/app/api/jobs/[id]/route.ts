import { NextResponse } from "next/server";
import { getJob } from "@/lib/jobs";
import { pollFal } from "@/lib/engines";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const job = getJob(id);
  if (!job) {
    return NextResponse.json({ error: "Job not found." }, { status: 404 });
  }

  if (job.status === "rendering" && job.engine === "fal-kling" && job.falRequestId) {
    const result = await pollFal(job.falRequestId);
    if (result.done && result.videoUrl) {
      job.status = "completed";
      job.resultVideoUrl = result.videoUrl;
      job.detail = "Rendered on fal.ai (Kling reference-to-video).";
    } else if (result.done && result.failed) {
      job.status = "failed";
      job.detail = result.failed;
    }
  }

  return NextResponse.json({ job });
}
