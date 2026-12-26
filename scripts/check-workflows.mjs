import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)))
const wfDir = path.join(root, '.github', 'workflows')
const usesRe = /^\s*(?:-\s*)?uses:\s*['"]?([^'"#\s]+)['"]?/
const shaPinnedRe = /@[0-9a-f]{40}$/

const errors = []
let checked = 0

if (existsSync(wfDir)) {
  const files = readdirSync(wfDir)
    .filter(name => name.endsWith('.yml') || name.endsWith('.yaml'))
    .sort()
  for (const name of files) {
    const full = path.join(wfDir, name)
    const rel = path.relative(root, full).split(path.sep).join('/')
    const lines = readFileSync(full, 'utf8').split(/\r?\n/)
    lines.forEach((line, index) => {
      if (line.trimStart().startsWith('#'))
        return
      const match = line.match(usesRe)
      if (!match)
        return
      const target = match[1]
      if (target.startsWith('./') || target.startsWith('Yggdrasil-Labs/.github/'))
        return
      checked += 1
      if (!shaPinnedRe.test(target)) {
        errors.push(`${rel}:${index + 1}: unpinned GitHub Action "${target}" — 外部 Action 必须固定 40 位 commit SHA（格式：owner/action@<40-char-sha> # vX.Y.Z），禁止使用可变 tag 或分支名。`)
      }
    })
  }
}

for (const err of errors)
  console.error(err)
console.warn(`Workflow check: ${checked} external workflow uses, ${errors.length} errors`)
process.exitCode = errors.length ? 1 : 0
