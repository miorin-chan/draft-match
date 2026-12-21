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

/** Remove whitespace and lowercase for comparison only. Offsets in the result do not map to the input. */
export function compactText(text: string): string {
  return text.replace(/\s+/g, '').toLowerCase()
}

// Adapted from dsh-next-actions 945c8b5, src/client/index.ts (commonLength and similarity).
function commonLength(short: string[], long: string[]): number {
  // A local edit often leaves most of both strings identical at the edges.
  let start = 0
  while (start < short.length && short[start] === long[start]) start++
  let end = short.length
  let otherEnd = long.length
  while (end > start && short[end - 1] === long[otherEnd - 1]) {
    end--
    otherEnd--
  }

  const edges = start + short.length - end
  if (start === end) return edges
  const row = new Uint32Array(end - start + 1)
  for (let i = start; i < otherEnd; i++) {
    let diagonal = 0
    for (let j = 1; j < row.length; j++) {
      // Save the previous row's value before replacing it with the current prefix length.
      const above = row[j]
      row[j] = long[i] === short[start + j - 1] ? diagonal + 1 : Math.max(above, row[j - 1])
      diagonal = above
    }
  }
  return edges + row[row.length - 1]
}

function score(left: string, right: string, minimum: number): number {
  if (!left || !right) return 0
  if (left === right) return 1
  const a = Array.from(left)
  const b = Array.from(right)
  const total = a.length + b.length
  // Even a complete subsequence cannot meet the requested minimum in this case.
  if (2 * Math.min(a.length, b.length) / total < minimum) return 0
  const common = a.length <= b.length ? commonLength(a, b) : commonLength(b, a)
  return 2 * common / total
}

/** Dice similarity over the longest common subsequence of Unicode code points. Empty inputs score zero. */
export function lcsDice(left: string, right: string): number {
  return score(left, right, 0)
}

/** Equivalent to `lcsDice(left, right) >= minimum`, with a length shortcut. Minimum must be in [0, 1]. */
export function lcsDiceAtLeast(left: string, right: string, minimum: number): boolean {
  if (!Number.isFinite(minimum) || minimum < 0 || minimum > 1) {
    throw new RangeError('minimum must be between 0 and 1')
  }
  if (minimum === 0) return true
  if (minimum === 1) return left !== '' && left === right
  return score(left, right, minimum) >= minimum
}
