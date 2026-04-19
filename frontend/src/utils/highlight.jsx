import React from 'react';

export const highlightMatch = (text, query) => {
  if (!query || !text) return text;

  const escapeRegExp = (string) => string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
  const parts = String(text).split(regex);

  return parts.map((part, index) =>
    regex.test(part) ? (
      <span key={index} className="bg-amber-200 dark:bg-amber-500/30 text-slate-900 dark:text-amber-200 rounded-sm px-0.5">
        {part}
      </span>
    ) : (
      part
    )
  );
};
