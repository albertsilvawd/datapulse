import { useSyncExternalStore } from 'react';

// Today's date in the user's local time zone, formatted as YYYY-MM-DD.
// toISOString() would use UTC, which shows tomorrow's date in the evening in the Americas.
export function getLocalDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function subscribe(): () => void {
  return () => {};
}

// Client hook: returns '' during server rendering and the user's local date in the browser.
// useSyncExternalStore avoids hydration mismatches without calling setState inside an effect.
export function useToday(): string {
  return useSyncExternalStore(
    subscribe,
    () => getLocalDateString(),
    () => ''
  );
}
