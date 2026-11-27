"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TEMPLATES } from "@/lib/templates";
import type { Job } from "@/lib/jobs";

const HISTORY_KEY = "reelswap-history-v1";

interface HistoryEntry {
  id: string;
  templateName: string;
  photoName: string;
  createdAt: string;
}

function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]") as HistoryEntry[];
  } catch {
    return [];
  }
}

export default function App() {
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState<{ role: "user" | "bot"; text: string }[]>([]);
  const [asking, setAsking] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const stopPolling = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = null;
  };

  const pollJob = useCallback((id: string) => {
    stopPolling();
    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/${id}`);
        if (!res.ok) return;
        const data = (await res.json()) as { job: Job };
        setJob(data.job);
        if (["completed", "failed", "waiting_for_engine"].includes(data.job.status)) {
          stopPolling();
        }
      } catch {
        // keep polling through a transient failure
      }
    }, 2500);
  }, []);

  useEffect(() => stopPolling, []);

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function onGenerate() {
    if (!photoName) return;
    setBusy(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId, photoName }),
      });
      const data = (await res.json()) as { job: Job };
      setJob(data.job);
      const entry: HistoryEntry = {
        id: data.job.id,
        templateName: data.job.templateName,
        photoName: data.job.photoName,
        createdAt: data.job.createdAt,
      };
      const next = [entry, ...loadHistory()].slice(0, 30);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      setHistory(next);
      if (["queued", "rendering"].includes(data.job.status)) pollJob(data.job.id);
    } finally {
      setBusy(false);
    }
  }

  async function onAsk() {
    const q = question.trim();
    if (!q || asking) return;
    setQuestion("");
    setChat((c) => [...c, { role: "user", text: q }]);
    setAsking(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = (await res.json()) as { answer: string };
      setChat((c) => [...c, { role: "bot", text: data.answer }]);
    } catch {
      setChat((c) => [...c, { role: "bot", text: "The assistant could not answer just now." }]);
    } finally {
      setAsking(false);
    }
  }

  const template = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0];

  return (
    <div>
      <p className="lede">
        Upload a photo, pick a template, and star in the video — exact moves and words in sync.
      </p>

      <h2>1. Pick a template</h2>
      {TEMPLATES.map((t) => (
        <div
          key={t.id}
          className={`card template-card${t.id === templateId ? " selected" : ""}`}
          onClick={() => setTemplateId(t.id)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.poster} alt={`${t.name} template poster`} />
          <div>
            <h3>{t.name}</h3>
            <p>{t.tagline}</p>
            <div className="meta">
              {t.durationSeconds}s · {t.aspect} · {t.people}
            </div>
          </div>
        </div>
      ))}

      <h2>2. Upload your photo</h2>
      <div className="card">
        {photoPreview ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="photo-preview" src={photoPreview} alt="Your uploaded photo" />
            <p className="detail">
              {photoName} — one person, front-facing, clear face works best. Your photo stays on
              this device until a render engine is connected.
            </p>
            <button className="ghost" onClick={() => { setPhotoName(null); setPhotoPreview(null); }}>
              Choose a different photo
            </button>
          </>
        ) : (
          <label className="upload-label">
            Tap to upload a photo of one person
            <input type="file" accept="image/*" hidden onChange={onPhoto} />
          </label>
        )}

        <button className="primary" disabled={!photoName || busy} onClick={onGenerate}>
          {busy ? "Starting…" : `Generate — ${template.name}`}
        </button>
      </div>

      {job && (
        <>
          <h2>Your render</h2>
          <div className="card">
            <div className={`status ${job.status}`}>
              {job.status === "waiting_for_engine" && "Waiting for a render engine"}
              {job.status === "queued" && "Queued on the local engine"}
              {job.status === "rendering" && "Rendering… this takes minutes"}
              {job.status === "completed" && "Done"}
              {job.status === "failed" && "Render failed"}
            </div>
            {job.detail && <p className="detail">{job.detail}</p>}
            {job.status === "completed" && job.resultVideoUrl && (
              <>
                <video className="result" src={job.resultVideoUrl} controls playsInline />
                <a className="download" href={job.resultVideoUrl} download>
                  Download video
                </a>
              </>
            )}
          </div>
        </>
      )}

      {history.length > 0 && (
        <>
          <h2>History</h2>
          <div className="card">
            {history.map((h) => (
              <div key={h.id} className="history-item">
                <span>
                  {h.templateName} · {h.photoName}
                </span>
                <span className="when">{new Date(h.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <h2>Assistant</h2>
      <div className="card">
        <div className="assistant-log">
          {chat.length === 0 && (
            <div className="msg bot">
              Ask me what a template does, how the engines route a render, or how to write an
              instruction set for a new template.
            </div>
          )}
          {chat.map((m, i) => (
            <div key={i} className={`msg ${m.role}`}>
              {m.text}
            </div>
          ))}
        </div>
        <div className="assistant-row">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onAsk()}
            placeholder="Ask about templates or engines…"
          />
          <button className="ghost" onClick={onAsk} disabled={asking}>
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}
