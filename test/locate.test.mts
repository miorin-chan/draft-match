import assert from 'node:assert/strict'
import test from 'node:test'
import { locateExact } from '@miorin/draft-match'

test('edits outside a passage preserve its literal range, including boundary spaces', () => {
  const fragment = ' test 🧪 API '
  const prefix = '📌 补充\nrun'
  const draft = prefix + fragment + 'first.'
  const match = locateExact(draft, fragment)
  assert.equal(match.kind, 'unique')
  assert.equal(match.start, prefix.length)
  assert.equal(draft.slice(match.start, match.end), fragment)
  assert.deepEqual(locateExact(draft, ' test 🧪 api '), { kind: 'missing' })
  assert.deepEqual(locateExact('先提交，等我确认', '先别提交，等我确认'), { kind: 'missing' })
  assert.deepEqual(locateExact(draft, ' '), { kind: 'missing' })
})

test('overlap counts and every supplied neighbor must match even when only a copy remains', () => {
  assert.deepEqual(locateExact('哈哈哈', '哈哈'), { kind: 'ambiguous' })
  const draft = '甲：先等我。乙：先等我。'
  const context = { before: '乙：', after: '。' }
  assert.deepEqual(locateExact(draft, '先等我'), { kind: 'ambiguous' })
  assert.deepEqual(locateExact(draft, '先等我', context), { kind: 'unique', start: 8, end: 11 })
  assert.deepEqual(locateExact('甲：先等我。乙：先等他。', '先等我', context), { kind: 'missing' })
  assert.deepEqual(locateExact('乙：先等我！', '先等我', context), { kind: 'missing' })
})
