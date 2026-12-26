"use client";

import { useRef } from "react";
import { saveProgress } from "./actions";

const SAVE_EVERY_MS = 10_000;

export function LessonPlayer({ src, lessonId, startAt, record }: { src: string; lessonId: string; startAt: number; record: boolean }) {
  const lastSave = useRef(0);

  function save(video: HTMLVideoElement, now = false) {
    if (!record || !Number.isFinite(video.duration)) return;
    if (!now && Date.now() - lastSave.current < SAVE_EVERY_MS) return;
    lastSave.current = Date.now();
    saveProgress(lessonId, video.currentTime, video.duration).catch((error) => console.error(error));
  }

  return (
    <video
      // The fragment starts playback where the student left off.
      src={startAt > 5 ? `${src}#t=${startAt}` : src}
      controls
      controlsList="nodownload"
      playsInline
      preload="metadata"
      className="aspect-video w-full rounded-3xl bg-black"
      onTimeUpdate={(e) => !e.currentTarget.paused && save(e.currentTarget)}
      onPause={(e) => save(e.currentTarget, true)}
    />
  );
}
