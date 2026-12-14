// Time zone helpers (no external dependencies).

function tzOffsetMs(utcMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts: Record<string, number> = {};
  for (const p of dtf.formatToParts(new Date(utcMs))) {
    if (p.type !== 'literal') parts[p.type] = Number(p.value);
  }
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/** Parses slots like "11:30 AM" or "08:00 PM (US/UK friendly)". Returns null when it cannot. */
export function parseSlot(slot: string): { hour: number; minute: number } | null {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(slot || '');
  if (!m) return null;
  let hour = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') hour += 12;
  return { hour, minute: Number(m[2]) };
}

/** Converts a local date (YYYY-MM-DD) and time in the given IANA zone to a UTC timestamp (ms). */
export function zonedTimeToUtcMs(date: string, hour: number, minute: number, timeZone: string): number | null {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || '');
  if (!dm || !isValidTimeZone(timeZone)) return null;
  const [y, mo, d] = [Number(dm[1]), Number(dm[2]), Number(dm[3])];
  const naive = Date.UTC(y, mo - 1, d, hour, minute);
  let guess = naive - tzOffsetMs(naive, timeZone);
  guess = naive - tzOffsetMs(guess, timeZone);
  return guess;
}

export function formatInZone(utcMs: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZoneName: 'short',
    }).format(new Date(utcMs));
  } catch {
    return new Date(utcMs).toISOString();
  }
}
