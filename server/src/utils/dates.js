export function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function toDateKey(date) {
  const dt = date instanceof Date ? date : new Date(date);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseDateKeyUtc(dateKey) {
  if (!dateKey) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDaysUtc(date, deltaDays) {
  const dt = new Date(date.getTime());
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt;
}

export function getWeekRangeUtc(anchorDate) {
  const dt = parseDateKeyUtc(typeof anchorDate === "string" ? anchorDate : toDateKey(anchorDate));
  const day = dt.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = addDaysUtc(dt, diffToMonday);
  const end = addDaysUtc(start, 6);
  return { start, end };
}

export function getMonthRangeUtc(anchorDate) {
  const dt = parseDateKeyUtc(typeof anchorDate === "string" ? anchorDate : toDateKey(anchorDate));
  const start = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), 1));
  const end = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0));
  return { start, end };
}

export function formatShortDate(dateKey) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [y, m, d] = dateKey.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

export function formatMonthYear(date) {
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

export function formatWeekRangeLabel(start, end) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const sd = start.getUTCDate();
  const sm = months[start.getUTCMonth()];
  const ed = end.getUTCDate();
  const em = months[end.getUTCMonth()];
  if (sm === em) return `${sd} – ${ed} ${em}`;
  return `${sd} ${sm} – ${ed} ${em}`;
}

export function toNumber(value, fallback = 0) {
  if (value === null || value === undefined) return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function round1(num) {
  return Math.round(num * 10) / 10;
}
