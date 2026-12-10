export const ABOUT_FONTS = [
  { id: "yuzarsif", name: "Yuzarsif", family: '"Yuzarsif", Georgia, serif' },
  { id: "montserrat", name: "Montserrat", family: '"Montserrat", Arial, sans-serif' },
  { id: "playfair", name: "Playfair Display", family: '"Playfair Display", Georgia, serif' },
  { id: "cormorant", name: "Cormorant Garamond", family: '"Cormorant Garamond", Georgia, serif' },
  { id: "georgia", name: "Georgia", family: 'Georgia, serif' },
  { id: "arial", name: "Arial", family: 'Arial, sans-serif' },
] as const;

export type AboutFont = typeof ABOUT_FONTS[number]["id"];
export type AboutStyle = { start: number; end: number; font?: AboutFont; size?: number };
export const ABOUT_SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 56, 64];

// Only known fonts and bounded sizes become React style properties; never store HTML.
export function aboutSegments(text: string, styles: AboutStyle[] = []) {
  const safe = styles.filter(s => Number.isInteger(s.start) && Number.isInteger(s.end) && s.end > s.start);
  const boundaries = [...new Set([0, text.length, ...safe.flatMap(s => [Math.max(0, Math.min(text.length, s.start)), Math.max(0, Math.min(text.length, s.end))])])].sort((a, b) => a - b);
  return boundaries.slice(0, -1).map((start, i) => {
    const end = boundaries[i + 1];
    const style: { font?: AboutFont; size?: number } = {};
    for (const s of safe) {
      if (s.start > start || s.end < end) continue;
      if (ABOUT_FONTS.some(f => f.id === s.font)) style.font = s.font;
      if (Number.isFinite(s.size) && s.size! >= 12 && s.size! <= 64) style.size = s.size;
    }
    return { start, end, text: text.slice(start, end), ...style };
  });
}

function compact(text: string, styles: AboutStyle[]): AboutStyle[] {
  const result: AboutStyle[] = [];
  for (const { start, end, font, size } of aboutSegments(text, styles)) {
    if (!font && !size) continue;
    const previous = result[result.length - 1];
    if (previous && previous.end === start && previous.font === font && previous.size === size) previous.end = end;
    else result.push({ start, end, ...(font ? { font } : {}), ...(size ? { size } : {}) });
  }
  return result;
}

export function formatAboutSelection(text: string, styles: AboutStyle[], start: number, end: number, change: { font?: AboutFont; size?: number }): AboutStyle[] {
  start = Math.max(0, Math.min(text.length, start));
  end = Math.max(start, Math.min(text.length, end));
  return end === start ? styles : compact(text, [...styles, { start, end, ...change }]);
}

// Preserve unaffected ranges when text is inserted, removed or replaced.
export function editAboutStyles(before: string, after: string, styles: AboutStyle[]): AboutStyle[] {
  if (before === after) return styles;
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start++;
  let oldEnd = before.length, newEnd = after.length;
  while (oldEnd > start && newEnd > start && before[oldEnd - 1] === after[newEnd - 1]) { oldEnd--; newEnd--; }
  const delta = newEnd - oldEnd;
  const next: AboutStyle[] = [];
  for (const s of compact(before, styles)) {
    if (s.start < start) next.push({ ...s, end: Math.min(s.end, start) });
    if (s.end > oldEnd) next.push({ ...s, start: Math.max(s.start, oldEnd) + delta, end: s.end + delta });
    if (newEnd > start && s.start <= start && (s.end > start || (start === before.length && s.end === start))) next.push({ ...s, start, end: newEnd });
  }
  return compact(after, next);
}