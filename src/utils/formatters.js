export const EVENT_CATEGORIES = [
  'REUNION',
  'WEBINAR',
  'WORKSHOP',
  'NETWORKING',
  'CONFERENCE',
  'SOCIAL',
  'OTHER',
];

export const formatCategory = (cat) =>
  cat ? cat.charAt(0) + cat.slice(1).toLowerCase() : '';

export const formatRole = (role) => {
  if (!role) return 'User';
  return role
    .replace('ROLE_', '')
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
};

export const getSafeUrl = (url) => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
};
