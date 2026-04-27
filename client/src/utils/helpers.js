import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (dateStr) => {
  try {
    return format(new Date(dateStr), 'MMM d, yyyy');
  } catch {
    return dateStr;
  }
};

export const formatRelativeDate = (dateStr) => {
  try {
    return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
};

export const truncate = (text, maxLength = 150) => {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength).trim() + '...' : text;
};

export const getTypeLabel = (type) => {
  const labels = {
    'article': 'Article',
    'ctf-writeup': 'CTF Writeup',
    'attack-analysis': 'Attack Analysis',
  };
  return labels[type] || type;
};

export const getTypeColor = (type) => {
  const colors = {
    'article': 'badge-type-article',
    'ctf-writeup': 'badge-type-ctf',
    'attack-analysis': 'badge-type-attack',
  };
  return colors[type] || 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
};

export const getDifficultyColor = (difficulty) => {
  const colors = {
    easy: 'badge-difficulty-easy',
    medium: 'badge-difficulty-medium',
    hard: 'badge-difficulty-hard',
    insane: 'badge-difficulty-insane',
  };
  return colors[difficulty] || '';
};

export const getDifficultyLabel = (difficulty) => {
  if (!difficulty) return '';
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
};

export const formatReadTime = (minutes) => {
  if (!minutes) return '1 min read';
  return `${minutes} min read`;
};

export const getInitials = (name) => {
  if (!name) return '??';
  return name
    .split(/[\s_]+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
};

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    return true;
  }
};
