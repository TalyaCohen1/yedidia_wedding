export interface WeddingEventConfig {
  coupleNames: string;
  eventTitle: string;
  date: string; // YYYY-MM-DD
  displayDate: string; // DD.MM.YY
  startTime: string; // HH:MM (24h, Asia/Jerusalem)
  endTime: string; // HH:MM (24h, Asia/Jerusalem)
  timeZone: string;
  hasExplicitSchedule: boolean;
  location: string;
  locationAddress: string;
  wazeUrl: string;
  calendarDescription: string;
}

const envDate = import.meta.env.VITE_WEDDING_DATE?.trim();
const envStartTime = import.meta.env.VITE_WEDDING_START_TIME?.trim();
const envEndTime = import.meta.env.VITE_WEDDING_END_TIME?.trim();
const envLocation = import.meta.env.VITE_WEDDING_LOCATION?.trim();

function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}.${month}.${year.slice(-2)}`;
}

const resolvedDate = envDate || '2027-01-11';
const resolvedStartTime = envStartTime || '18:30';
const resolvedEndTime = envEndTime || '23:30';

export const WEDDING_EVENT: WeddingEventConfig = {
  coupleNames: 'ידידיה ושילת',
  eventTitle: 'החתונה של ידידיה ושילת',
  date: resolvedDate,
  displayDate: formatDisplayDate(resolvedDate),
  startTime: resolvedStartTime,
  endTime: resolvedEndTime,
  timeZone: 'Asia/Jerusalem',
  hasExplicitSchedule: true,
  location: envLocation || 'טרוסא, צומת כנות',
  locationAddress: 'טרוסא אירועים, אמת כחול 8, צומת כנות',
  wazeUrl:
    'https://www.waze.com/he/live-map/directions/%D7%98%D7%A8%D7%95%D7%A1%D7%90-%D7%90%D7%99%D7%A8%D7%95%D7%A2%D7%99%D7%9D-%D7%91%D7%90%D7%9E%D7%AA-%D7%9B%D7%97%D7%95%D7%9C-8-%D7%9B%D7%A0%D7%95%D7%AA?to=place.w.22806846.227806316.14815',
  calendarDescription: 'מחכים לחגוג איתכם! נשמח לראותכם בשמחתנו ❤️',
};
