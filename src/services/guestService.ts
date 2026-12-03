// Types
export interface Guest {
  id: string;
  name: string;
  phone: string;
  token: string;
  rsvpStatus: 'yes' | 'no' | 'pending';
  guestsCount: number;
  dietary: string;
  category: string;
}

// Mock Data - Fallback if webhook is not configured
const INITIAL_GUESTS: Guest[] = [
  { id: '1', name: 'ישראל ישראלי', phone: '050-1234567', token: 'guest_1', rsvpStatus: 'yes', guestsCount: 2, dietary: 'ללא גלוטן', category: 'משפחה' },
  { id: '2', name: 'שרה כהן', phone: '052-7654321', token: 'guest_2', rsvpStatus: 'no', guestsCount: 0, dietary: '', category: 'חברים' },
];

const GOOGLE_SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

/**
 * Helper to call the Google Apps Script Web App.
 */
async function callGoogleScript(payload: any, method: 'GET' | 'POST' = 'POST') {
  if (!GOOGLE_SCRIPT_URL) {
    console.warn('Google Apps Script URL is not configured. Using mock data.');
    return null;
  }

  try {
    let url = GOOGLE_SCRIPT_URL;
    let options: RequestInit = {
      method: method,
      mode: 'cors',
    };

    if (method === 'GET') {
      const params = new URLSearchParams(payload);
      url += (url.includes('?') ? '&' : '?') + params.toString();
    } else {
      options.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
      options.body = JSON.stringify({
        ...payload,
        timestamp: new Date().toISOString(),
      });
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`Google Script call failed: ${response.statusText}`);
    }

    const text = await response.text();
    try {
      return text ? JSON.parse(text) : null;
    } catch (e) {
      return text;
    }
  } catch (error) {
    console.error('Error calling Google Apps Script:', error);
    throw error;
  }
}

/**
 * Fetches the list of guests from Google Sheets via Google Apps Script.
 */
export async function fetchGuests(): Promise<Guest[]> {
  const data = await callGoogleScript({ action: 'fetch' }, 'GET');
  
  if (data && Array.isArray(data.guests)) {
    return data.guests;
  }
  
  return [...INITIAL_GUESTS];
}

/**
 * Submits an RSVP from the guest (Public/Uniform Link version).
 */
export async function submitRSVP(payload: { name: string; status: string; guests: number; dietary: string }): Promise<void> {
  const result = await callGoogleScript({ 
    action: 'rsvp_public', 
    ...payload 
  });
  
  if (result?.status === 'error') {
    throw new Error(result.message || 'שגיאה בעדכון התשובה');
  }
}

/**
 * Adds a new guest to Google Sheets via Google Apps Script.
 */
export async function addGuest(newGuest: Guest): Promise<void> {
  const result = await callGoogleScript({ action: 'add', guest: newGuest });
  if (result?.status === 'error') {
    throw new Error(result.message || 'שגיאה בהוספת האורח');
  }
}

/**
 * Updates a guest's information in Google Sheets via Google Apps Script.
 */
export async function updateGuest(updatedGuest: Guest): Promise<void> {
  const result = await callGoogleScript({ action: 'update', guest: updatedGuest });
  if (result?.status === 'error') {
    throw new Error(result.message || 'שגיאה בעדכון הפרטים');
  }
}
