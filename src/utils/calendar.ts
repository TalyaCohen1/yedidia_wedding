import { WEDDING_EVENT } from '../config/weddingEvent';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function formatUtcTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Converts a wall-clock date/time in a given IANA time zone (e.g. Asia/Jerusalem)
 * into a UTC Date object so calendar apps on any device display the exact local time.
 */
function zonedTimeToUtcDate(dateStr: string, timeStr: string, timeZone: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);

  const utcGuess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(utcGuess);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const zonedAsUtc = Date.UTC(
    Number(map.year),
    Number(map.month) - 1,
    Number(map.day),
    Number(map.hour === '24' ? '00' : map.hour),
    Number(map.minute),
    Number(map.second)
  );

  const offsetMs = zonedAsUtc - utcGuess.getTime();
  return new Date(utcGuess.getTime() - offsetMs);
}

export function buildWeddingICS(): string {
  const startUtc = zonedTimeToUtcDate(
    WEDDING_EVENT.date,
    WEDDING_EVENT.startTime,
    WEDDING_EVENT.timeZone
  );
  const endUtc = zonedTimeToUtcDate(
    WEDDING_EVENT.date,
    WEDDING_EVENT.endTime,
    WEDDING_EVENT.timeZone
  );

  // Handle events crossing midnight
  if (endUtc <= startUtc) {
    endUtc.setUTCDate(endUtc.getUTCDate() + 1);
  }

  const nowStamp = formatUtcTimestamp(new Date());
  const uid = `wedding-yedidya-shilat-${WEDDING_EVENT.date}@rsvp`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yedidya and Shilat Wedding//RSVP//HE',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${formatUtcTimestamp(startUtc)}`,
    `DTEND:${formatUtcTimestamp(endUtc)}`,
    `SUMMARY:${escapeIcsText(WEDDING_EVENT.eventTitle)}`,
    `LOCATION:${escapeIcsText(WEDDING_EVENT.location)}`,
    `DESCRIPTION:${escapeIcsText(WEDDING_EVENT.calendarDescription)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return lines.join('\r\n');
}

export function downloadWeddingCalendarICS(): void {
  const icsContent = buildWeddingICS();
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'wedding-yedidya-shilat.ics');
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

export function getGoogleCalendarUrl(): string {
  const startUtc = zonedTimeToUtcDate(
    WEDDING_EVENT.date,
    WEDDING_EVENT.startTime,
    WEDDING_EVENT.timeZone
  );
  const endUtc = zonedTimeToUtcDate(
    WEDDING_EVENT.date,
    WEDDING_EVENT.endTime,
    WEDDING_EVENT.timeZone
  );

  if (endUtc <= startUtc) {
    endUtc.setUTCDate(endUtc.getUTCDate() + 1);
  }

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: WEDDING_EVENT.eventTitle,
    dates: `${formatUtcTimestamp(startUtc)}/${formatUtcTimestamp(endUtc)}`,
    location: WEDDING_EVENT.location,
    details: WEDDING_EVENT.calendarDescription,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
