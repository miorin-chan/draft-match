# Draft Match

[English](README.md) | 中文

在编辑后的草稿中找回原样保留的片段，或衡量两段文字的相似程度。
`@miorin/draft-match` 提供 ES 模块和 TypeScript 声明，运行时零依赖。

## 本地接入

使用 Node.js 22.18 或更新版本。在工作区的其他共享包或插件目录运行以下命令，构建并链接本地包。

```sh
pnpm --dir ../../packages/draft-match install --frozen-lockfile
pnpm add -D @miorin/draft-match@link:../../packages/draft-match
```

## 找回片段

保存实际插入的文字，包括自动补入的空格。
用与编辑器坐标对应的最新草稿定位。

```ts
import { locateExact } from '@miorin/draft-match'

const draft = '📌 补充一句。先别提交，等我确认。明天再看。'
const match = locateExact(draft, '先别提交，等我确认。')
if (match.kind === 'unique') {
  console.log(draft.slice(match.start, match.end)) // 先别提交，等我确认。
}

const repeated = '甲：先等我。乙：先等我。'
locateExact(repeated, '先等我')                              // { kind: 'ambiguous' }
locateExact(repeated, '先等我', { before: '乙：', after: '。' }) // { kind: 'unique', start: 8, end: 11 }
locateExact(repeated, '先等我', { before: '丙：' })            // { kind: 'missing' }
```

只有 `unique` 带 UTF-16 左闭右开范围。重叠也算重复，空白片段返回 `missing`。
提供的前后文必须紧邻且逐字相同。原处改写后，别处的副本仍可能成为唯一候选。
调用方决定是否操作，并在写入前检查编辑器版本。

## 比较两段文字

```ts
import { compactText, lcsDice, lcsDiceAtLeast } from '@miorin/draft-match'

const prompt = compactText('跑一下 API 测试')
const line = compactText('跑一下 api 单元测试')
lcsDice(prompt, line)             // 16 / 18 ≈ 0.889
lcsDiceAtLeast(prompt, line, 0.6) // true
```

`compactText` 去掉空白并转成小写，结果仅供比较。
`lcsDice` 按传入的字符串计算最长公共子序列的 Dice 得分，以 Unicode 码点计数。
任一输入为空时得零分。`lcsDiceAtLeast` 判断得分是否达到给定下限，下限超出 `[0, 1]` 会抛出 `RangeError`。
长度差距过大时可提前判定未达标。两段长度相近的文本最坏需要平方时间，适合逐行或逐段比较。
比较单位、阈值和结果含义由调用方决定。

完整行为边界见[产品设计](DESIGN.md)。
