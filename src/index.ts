/** Half-open UTF-16 offsets into the searched string, available only for a unique candidate. */
export type ExactMatch =
  | { readonly kind: 'unique'; readonly start: number; readonly end: number }
  | { readonly kind: 'missing' }
  | { readonly kind: 'ambiguous' }

/** Locate a nonblank literal. Any supplied context must touch the fragment and is excluded from its range. */
export function locateExact(
  text: string,
  fragment: string,
  { before = '', after = '' }: { readonly before?: string; readonly after?: string } = {},
): ExactMatch {
  if (!fragment.trim()) return { kind: 'missing' }
  const pattern = before + fragment + after
  const first = text.indexOf(pattern)
  if (first < 0) return { kind: 'missing' }
  // Advance one code unit so overlapping occurrences count too.
  if (text.indexOf(pattern, first + 1) >= 0) return { kind: 'ambiguous' }
  const start = first + before.length
  return { kind: 'unique', start, end: start + fragment.length }
}
