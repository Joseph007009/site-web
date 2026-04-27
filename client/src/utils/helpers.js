import { formatDistanceToNow, format } from 'date-fns';

// ─── Date formatting ──────────────────────────────────────────────────────────
export const formatDate = (date) => {
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatDateFull = (date) => {
  return format(new Date(date), 'MMMM d, yyyy HH:mm');
};

export const timeAgo = (date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

// ─── Reading time ─────────────────────────────────────────────────────────────
export const readingTime = (content) => {
  const words = content?.split(/\s+/).length || 0;
  return Math.max(1, Math.round(words / 200));
};

// ─── Category colour mapping ──────────────────────────────────────────────────
export const getCategoryColor = (category) => {
  const map = {
    Cybersecurity: 'cyber',
    Networking: 'blue',
    Cryptography: 'purple',
    OSINT: 'yellow',
    'Reverse Engineering': 'orange',
    'Web Security': 'red',
    Forensics: 'green',
    'Malware Analysis': 'red',
    'CTF Writeup': 'cyber',
    'Attack Analysis': 'red',
    General: 'dark',
  };
  return map[category] || 'dark';
};

export const getCategoryBadgeClass = (category) => {
  const color = getCategoryColor(category);
  const map = {
    cyber: 'badge-cyber',
    blue: 'badge-blue',
    purple: 'bg-purple-900/50 text-purple-400 border border-purple-800 badge',
    yellow: 'badge-yellow',
    orange: 'bg-orange-900/50 text-orange-400 border border-orange-800 badge',
    red: 'badge-red',
    green: 'badge-green',
    dark: 'bg-dark-800 text-dark-400 border border-dark-600 badge',
  };
  return map[color] || 'badge-cyber';
};

// ─── Article type badge ───────────────────────────────────────────────────────
export const getArticleTypeBadge = (type) => {
  const map = {
    standard: { label: 'Article', class: 'badge-blue' },
    ctf_writeup: { label: 'CTF Writeup', class: 'badge-cyber' },
    attack_analysis: { label: 'Attack Analysis', class: 'badge-red' },
  };
  return map[type] || map.standard;
};

// ─── Truncate text ────────────────────────────────────────────────────────────
export const truncate = (text, maxLength = 150) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trimEnd() + '…';
};

// ─── Difficulty badge ─────────────────────────────────────────────────────────
export const getDifficultyClass = (difficulty) => {
  const map = {
    Easy: 'badge-green',
    Medium: 'badge-yellow',
    Hard: 'badge-red',
    Insane: 'bg-purple-900/50 text-purple-400 border border-purple-800 badge',
  };
  return map[difficulty] || 'badge';
};
