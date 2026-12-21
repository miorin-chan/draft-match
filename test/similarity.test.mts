import assert from 'node:assert/strict'
import test from 'node:test'
import { compactText, lcsDice, lcsDiceAtLeast } from '@miorin/draft-match'

test('comparison keys are optional and keep punctuation and negation', () => {
  const key = compactText(' 跑一下\n SRC/API\t测试。')
  assert.equal(key, '跑一下src/api测试。')
  assert.equal(lcsDice('API', 'api'), 0)
  assert.equal(lcsDice(key, compactText('跑一下 src/api 测试。')), 1)
  assert.equal(lcsDice('先别提交', '先提交'), 6 / 7)
})

test('Dice counts ordered code points and penalizes extra text in either direction', () => {
  for (const [a, b, expected] of [
    ['跑一下测试', '跑一下单元测试', 10 / 12],
    ['跑一下测试', '测试一下跑', 4 / 10],
    ['🔵a', '🟢a', 1 / 2],
    ['abc', 'a123b4c', 0.6],
    ['abc', 'a123b45c', 6 / 11],
    ['', '', 0],
    ['abc', '', 0],
  ] as const) {
    assert.equal(lcsDice(a, b), expected)
    assert.equal(lcsDice(b, a), expected)
    assert.equal(lcsDiceAtLeast(a, b, 0.6), expected >= 0.6)
  }
})

test('thresholds include both endpoints and reject invalid values even for identical text', () => {
  assert.equal(lcsDiceAtLeast('a', 'b', 0), true)
  assert.equal(lcsDiceAtLeast('a', 'a', 1), true)
  for (const minimum of [-1, NaN, 1.01]) {
    assert.throws(() => lcsDiceAtLeast('a', 'a', minimum), RangeError)
  }
})
