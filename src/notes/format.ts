/** Plain text from Markdown, for the two-line preview on a note card. */
export function plainPreview(markdown: string, maxLength = 160): string {
  return markdown
    .slice(0, maxLength * 4) // the preview never needs the full note
    .replace(/^\s{0,3}(#{1,6}|>)\s+/gm, "")
    .replace(/^\s*([-*+]|\d+\.)\s+(\[[ xX]\]\s+)?/gm, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|~~|`)/g, "")
    .replace(/(?<![\w\\])[*_](?=\S)|(?<=[^\s\\])[*_](?!\w)/g, "")
    .replace(/\s+/g, " ")
    .replace(/\\([\\`*_[\]{}()#+.!>~|-])/g, "$1") // Markdown escapes
    .trim()
    .slice(0, maxLength);
}

/** "Today, 2:15 PM", "Yesterday, 9:00 AM" or a date. */
export function formatEdited(timestamp: number, now = Date.now(), locale?: string): string {
  const date = new Date(timestamp);
  const today = new Date(now);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const time = date.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });

  if (date.toDateString() === today.toDateString()) return `Today, ${time}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${time}`;
  return date.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}
