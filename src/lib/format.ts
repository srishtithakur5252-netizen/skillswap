export function formatSlotDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatSlotTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatSlotRange(startIso: string, endIso: string): string {
  return `${formatSlotDate(startIso)} · ${formatSlotTime(startIso)} – ${formatSlotTime(endIso)}`;
}

export function formatDateTimeShort(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeFromNow(iso: string, now: Date = new Date()): string {
  const diffMs = new Date(iso).getTime() - now.getTime();
  const absMins = Math.round(Math.abs(diffMs) / 60000);
  if (absMins < 1) return 'Right now';
  if (diffMs > 0) {
    if (absMins < 60) return `Starts in ${absMins}m`;
    const hrs = Math.floor(absMins / 60);
    const remMins = absMins % 60;
    if (hrs < 24) return remMins > 0 ? `In ${hrs}h ${remMins}m` : `In ${hrs}h`;
    const days = Math.floor(hrs / 24);
    return `In ${days}d ${hrs % 24}h`;
  } else {
    if (absMins < 60) return `Started ${absMins}m ago`;
    const hrs = Math.floor(absMins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }
}

export function toLocalDatetimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}
