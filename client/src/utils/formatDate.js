export function formatDate(dateString) {
  if (!dateString) return '—';
  const normalized = String(dateString).slice(0, 10);
  const parts = normalized.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    const parsed = new Date(dateString);
    if (Number.isNaN(parsed.getTime())) return String(dateString);
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// today's date as YYYY-MM-DD in the user's local time zone
export function getTodayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}