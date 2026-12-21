# Draft Match

English | [中文](README.zh.md)

Find an unchanged passage after surrounding edits or measure how much two strings have in common.
`@miorin/draft-match` ships ES modules and TypeScript declarations with no runtime dependencies.

## Local installation

Build the checkout with Node.js 22.18 or later.
From a sibling package or plugin in this workspace, run

```sh
pnpm --dir ../../packages/draft-match install --frozen-lockfile
pnpm add -D @miorin/draft-match@link:../../packages/draft-match
```

## Locate a passage

Keep the text as inserted, including boundary spaces.
Search the latest draft in the editor's coordinate system.

```ts
import { locateExact } from '@miorin/draft-match'

const draft = '📌 Note: wait for me. More later.'
const match = locateExact(draft, 'wait for me')
if (match.kind === 'unique') {
  console.log(draft.slice(match.start, match.end)) // wait for me
}

const repeated = 'A: wait. B: wait.'
locateExact(repeated, 'wait')                               // { kind: 'ambiguous' }
locateExact(repeated, 'wait', { before: 'B: ', after: '.' }) // { kind: 'unique', start: 12, end: 16 }
locateExact(repeated, 'wait', { before: 'C: ' })            // { kind: 'missing' }
```

Only `unique` carries a half-open UTF-16 range. Overlaps count.
Blank fragments yield `missing`. Each supplied neighbor must match literally.
A unique copy can survive after the original was edited.
The caller decides whether to act and checks the editor revision before writing.

## Compare two strings

```ts
import { compactText, lcsDice, lcsDiceAtLeast } from '@miorin/draft-match'

const prompt = compactText('Run tests')
const line = compactText('run unit tests')
lcsDice(prompt, line)             // 16 / 20 = 0.8
lcsDiceAtLeast(prompt, line, 0.6) // true
```

`compactText` removes whitespace and lowercases. Use its output only for comparison.
`lcsDice` compares the supplied strings as-is, counting Unicode code points in their longest common subsequence.
An empty input scores zero.
`lcsDiceAtLeast` accepts an inclusive minimum in `[0, 1]` and throws `RangeError` outside that interval.
It skips impossible matches by length.
Worst-case time is quadratic for similar lengths, so compare individual lines or paragraphs.
Callers choose the units, thresholds and interpretation.

See the [design notes](DESIGN.md) for the behavioral contract in Chinese.
