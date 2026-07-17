"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRecipeState, type Timer } from "./RecipeContext";
import { playChime } from "@/lib/chime";

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function SingleTimer({ timer }: { timer: Timer }) {
  const { dismissTimer } = useRecipeState();
  // Seeded from the (pure) duration; corrected to the real clock-based
  // remainder on the first interval tick below.
  const [remaining, setRemaining] = useState(timer.durationMins * 60_000);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let notified = false;
    const tick = () => {
      const left = timer.endsAt - Date.now();
      setRemaining(left);
      if (left <= 0 && !notified) {
        notified = true;
        setDone(true);
        playChime();
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
          new Notification("Timer done", { body: timer.label });
        }
      }
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [timer]);

  useEffect(() => {
    if (!done) return;
    const timeout = setTimeout(() => dismissTimer(timer.id), 8000);
    return () => clearTimeout(timeout);
  }, [done, dismissTimer, timer.id]);

  return (
    <div
      className={`flex items-center gap-3 rounded-full border px-4 py-2 shadow-sm ${
        done ? "border-terracotta bg-terracotta text-flour" : "border-linen bg-white text-ink"
      }`}
    >
      <span className="font-display tabular-nums text-h3">
        {done ? "Done" : formatRemaining(remaining)}
      </span>
      <span className="text-caption max-w-[14ch] truncate">{timer.label}</span>
      <button
        type="button"
        onClick={() => dismissTimer(timer.id)}
        aria-label="Dismiss timer"
        className="text-caption opacity-70"
      >
        ✕
      </button>
    </div>
  );
}

export function TimerFloatingPill() {
  const { timers } = useRecipeState();

  useEffect(() => {
    if (timers.length === 0) return;
    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
  }, [timers.length]);

  if (timers.length === 0) return null;

  return (
    <div className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2 lg:bottom-8">
      <AnimatePresence>
        {timers.map((timer) => (
          <motion.div
            key={timer.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
          >
            <SingleTimer timer={timer} />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
