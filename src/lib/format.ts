export function formatDuration(mins: number): string | null {
  if (mins <= 0) return null;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m} min`;
}

export function formatTotalTime(prepMins: number, cookMins: number): string | null {
  return formatDuration(prepMins + cookMins);
}
