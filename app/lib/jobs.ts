export type JobStatus =
  | "queued"
  | "waiting_for_engine"
  | "rendering"
  | "completed"
  | "failed";

export interface Job {
  id: string;
  /** Every job carries a user_id from day one, so accounts and per-user
   *  pricing can switch on later without a rewrite. Single-user for now. */
  user_id: string;
  templateId: string;
  templateName: string;
  photoName: string;
  /** Public URL of the uploaded photo when photo hosting is wired; null for now. */
  photoUrl: string | null;
  status: JobStatus;
  engine: "local-wan" | "fal-kling" | null;
  detail: string | null;
  falRequestId: string | null;
  resultVideoUrl: string | null;
  createdAt: string;
}

/**
 * v1 job store: in-memory on the server. Jobs survive page reloads on the
 * client via localStorage history; durable storage (Supabase) replaces this
 * store when the project is connected — the Job shape already matches.
 */
const globalStore = globalThis as unknown as { __reelswapJobs?: Map<string, Job> };
if (!globalStore.__reelswapJobs) globalStore.__reelswapJobs = new Map();
const jobs = globalStore.__reelswapJobs;

export function createJob(job: Job): Job {
  jobs.set(job.id, job);
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function listJobs(): Job[] {
  return [...jobs.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
