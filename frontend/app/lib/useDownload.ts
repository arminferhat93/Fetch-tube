import { useCallback, useEffect, useRef, useState } from "react";
import {
  createDownload,
  getJobStatus,
  type DownloadMode,
  type JobState,
  type JobStatus,
} from "~/lib/api";
import { useToast } from "~/components/Toast";
import {
  trackDownloadStarted,
  trackDownloadCompleted,
  trackDownloadFailed,
  type InputType,
} from "~/lib/analytics";

export type FormState = "idle" | "submitting" | "polling" | "completed" | "failed";

export interface DownloadMessages {
  invalidInput: string;
  downloadingTitle: string;
  processingMessage: string;
  readyTitle: string;
  readyMessage: string;
  failedTitle: string;
  failedMessage: string;
}

export const EN_MESSAGES: DownloadMessages = {
  invalidInput:      "Enter a valid YouTube URL, video ID, or playlist ID.",
  downloadingTitle:  "Downloading",
  processingMessage: "FetchTube is processing your request.",
  readyTitle:        "Ready!",
  readyMessage:      "Your file is ready to download.",
  failedTitle:       "Failed",
  failedMessage:     "Download failed.",
};

export const BS_MESSAGES: DownloadMessages = {
  invalidInput:      "Unesite ispravan YouTube link, ID videa ili ID playliste.",
  downloadingTitle:  "Preuzimanje",
  processingMessage: "FetchTube obrađuje vaš zahtjev.",
  readyTitle:        "Spreman!",
  readyMessage:      "Vaš fajl je spreman za preuzimanje.",
  failedTitle:       "Greška",
  failedMessage:     "Preuzimanje nije uspjelo.",
};

// Real user-created playlists start with PL, FL, UU, or LL.
// RD/OL/TL etc. are auto-generated YouTube mixes — yt-dlp can't fetch them.
function isDownloadablePlaylist(id: string): boolean {
  return /^(?:PL|FL|UU|LL)[A-Za-z0-9_-]{10,}$/.test(id);
}

export function parseInput(raw: string): { ids?: string[]; playlist?: string } | null {
  const s = raw.trim();
  if (!s) return null;

  const videoMatch = s.match(/(?:[?&]v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
  const listMatch  = s.match(/[?&]list=([A-Za-z0-9_-]+)/);
  if (listMatch && isDownloadablePlaylist(listMatch[1])) {
    return { playlist: listMatch[1] };
  }
  if (videoMatch) return { ids: [videoMatch[1]] };
  if (isDownloadablePlaylist(s)) return { playlist: s };

  const ids: string[] = [];
  for (const part of s.split(/[,\n\s]+/).filter(Boolean)) {
    const m = part.match(/(?:v=|youtu\.be\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (m) ids.push(m[1]);
    else if (/^[A-Za-z0-9_-]{11}$/.test(part)) ids.push(part);
  }
  return ids.length ? { ids } : null;
}

export function useDownload(messages: DownloadMessages = EN_MESSAGES) {
  const { addToast } = useToast();

  const [input, setInput]           = useState("");
  const [mode, setMode]             = useState<DownloadMode>("audio");
  const [bitrate, setBitrate]       = useState(320);
  const [quality, setQuality]       = useState(1080);
  const [formState, setFormState]   = useState<FormState>("idle");
  const [jobId, setJobId]           = useState<string | null>(null);
  const [jobStatus, setJobStatus]   = useState<JobStatus | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const prevJobState  = useRef<JobState | null>(null);
  const intervalRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const downloadMeta  = useRef<{ mode: DownloadMode; inputType: InputType; trackCount: number } | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const poll = useCallback(
    async (id: string) => {
      try {
        const status = await getJobStatus(id);

        if (prevJobState.current !== status.status) {
          if (status.status === "active") {
            addToast({ type: "info", title: messages.downloadingTitle, message: messages.processingMessage });
          }
          prevJobState.current = status.status;
        }

        setJobStatus(status);

        if (status.status === "completed") {
          stopPolling();
          setFormState("completed");
          addToast({ type: "success", title: messages.readyTitle, message: messages.readyMessage });
          if (downloadMeta.current) {
            trackDownloadCompleted({
              mode:         downloadMeta.current.mode,
              inputType:    downloadMeta.current.inputType,
              fileCount:    status.fileCount    ?? 0,
              failedCount:  status.failedCount  ?? 0,
              zipSizeBytes: status.fileSizeBytes ?? 0,
            });
          }
        } else if (status.status === "failed") {
          stopPolling();
          setFormState("failed");
          addToast({ type: "error", title: messages.failedTitle, message: status.error ?? messages.failedMessage });
          if (downloadMeta.current) {
            trackDownloadFailed({
              mode:         downloadMeta.current.mode,
              inputType:    downloadMeta.current.inputType,
              errorMessage: status.error ?? "unknown",
            });
          }
        }
      } catch {
        /* ignore transient fetch errors — keep polling */
      }
    },
    [stopPolling, addToast, messages]
  );

  useEffect(() => {
    if (!jobId || formState !== "polling") return;
    poll(jobId);
    intervalRef.current = setInterval(() => poll(jobId), 2000);
    return stopPolling;
  }, [jobId, formState, poll, stopPolling]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setInputError(null);

      const parsed = parseInput(input);
      if (!parsed) {
        setInputError(messages.invalidInput);
        return;
      }

      const inputType: InputType = parsed.playlist ? "playlist" : "ids";
      const trackCount = parsed.ids?.length ?? 1;

      setFormState("submitting");
      try {
        const res = await createDownload({
          ...parsed,
          mode,
          bitrate: mode === "audio" ? bitrate : undefined,
          quality: mode === "video" ? quality : undefined,
        });
        downloadMeta.current = { mode, inputType, trackCount };
        trackDownloadStarted({
          mode,
          inputType,
          trackCount,
          bitrate: mode === "audio" ? bitrate : undefined,
          quality: mode === "video" ? quality : undefined,
        });
        prevJobState.current = null;
        setJobId(res.jobId);
        setJobStatus(null);
        setFormState("polling");
      } catch (err) {
        setFormState("idle");
        addToast({ type: "error", title: "Error", message: (err as Error).message });
      }
    },
    [input, mode, bitrate, quality, messages, addToast]
  );

  const handleReset = useCallback(() => {
    stopPolling();
    setJobId(null);
    setJobStatus(null);
    setFormState("idle");
    setInput("");
    setInputError(null);
    prevJobState.current = null;
    downloadMeta.current = null;
  }, [stopPolling]);

  const busy     = formState === "submitting" || formState === "polling";
  const progress = jobStatus?.status === "completed" ? 100 : (jobStatus?.progress ?? 0);

  return {
    input, setInput,
    mode, setMode,
    bitrate, setBitrate,
    quality, setQuality,
    formState,
    jobId,
    jobStatus,
    inputError, setInputError,
    handleSubmit,
    handleReset,
    busy,
    progress,
  };
}
