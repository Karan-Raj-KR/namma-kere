export const STATUS_LABELS = {
  open: 'Open',
  verified: 'Verified',
  in_progress: 'In progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
  active: 'Active',
  cancelled: 'Cancelled',
};

export const CATEGORY_LABELS = {
  sewage: 'Sewage inflow',
  froth: 'Froth & foam',
  garbage: 'Garbage dumping',
  encroachment: 'Encroachment',
  fishkill: 'Fish kill',
  other: 'Other issue',
};

export const SEVERITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const ROLE_LABELS = {
  citizen: 'Citizen',
  official: 'Lake official',
  admin: 'Admin',
};

export const HEALTH_LABELS = {
  healthy: 'Healthy',
  watch: 'Watch',
  critical: 'Critical',
};

export function titleCase(value = '') {
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function formatDate(value, options = {}) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  return `${new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)} · ${new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)}`;
}

export function formatTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value));
}

export function timeAgo(value) {
  if (!value) return '';
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function ageLabel(days) {
  if (days <= 0) return 'Today';
  if (days === 1) return '1 day old';
  return `${days} days old`;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function hashString(value = '') {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function plural(count, singular, pluralForm) {
  return `${count} ${count === 1 ? singular : pluralForm || `${singular}s`}`;
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function nearestLake(lakes, coords) {
  if (!coords || !lakes?.length) return null;
  const toRad = (value) => (value * Math.PI) / 180;
  const distance = (a, b) => {
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const lat1 = toRad(a.lat);
    const lat2 = toRad(b.lat);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
    return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  };

  return lakes
    .filter((lake) => lake.coords?.lat && lake.coords?.lng)
    .map((lake) => ({ lake, km: distance(coords, lake.coords) }))
    .sort((a, b) => a.km - b.km)[0];
}

export function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function toTimeInput(value) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(11, 16);
}

export function combineDateTime(date, time) {
  if (!date || !time) return '';
  return new Date(`${date}T${time}:00`).toISOString();
}

export function nextStatuses(status, role = 'official') {
  if (role === 'admin') {
    return ['open', 'verified', 'in_progress', 'resolved', 'rejected'].filter(
      (item) => item !== status
    );
  }
  const map = {
    open: ['verified', 'rejected'],
    verified: ['in_progress', 'rejected'],
    in_progress: ['resolved', 'rejected'],
    resolved: [],
    rejected: ['open'],
  };
  return map[status] || [];
}
