import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)))
const checkSiblings = process.argv.includes('--check-siblings')
const SIBLING_PROJECTS = new Set(['midgard-backend-template', 'bifrost-e2e'])
const EXCLUDED_DIRS = new Set([
  'node_modules',
  'dist',
  'coverage',
  '.git',
  '.worktrees',
])

function isHistorical(relPath) {
  const normalized = relPath.split(path.sep).join('/')
  return normalized === 'CHANGELOG.md' || (normalized.startsWith('docs/archive/') && normalized !== 'docs/archive/index.md')
}

function collectMarkdownFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (EXCLUDED_DIRS.has(entry.name))
      continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      collectMarkdownFiles(full, out)
    }
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      out.push(full)
    }
  }
  return out
}

function stripNonProse(text) {
  const lines = text.split(/\r?\n/)
  let fence = null
  const kept = lines.map((line) => {
    if (fence) {
      const closeRe = new RegExp(`^\\s{0,3}${fence[0]}{${fence[1]},}\\s*$`)
      if (closeRe.test(line))
        fence = null
      return ''
    }
    const openMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/)
    if (openMatch) {
      fence = [openMatch[1][0], openMatch[1].length]
      return ''
    }
    return line
  })
  return kept.join('\n').replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, ' '))
}

function stripInlineCode(text) {
  let out = ''
  let i = 0
  while (i < text.length) {
    if (text[i] === '`') {
      let ticks = 0
      while (text[i + ticks] === '`')
        ticks += 1
      const marker = '`'.repeat(ticks)
      const close = text.indexOf(marker, i + ticks)
      if (close >= 0) {
        out += text.slice(i, close + ticks).replace(/[^\n]/g, ' ')
        i = close + ticks
        continue
      }
      out += marker
      i += ticks
      continue
    }
    out += text[i]
    i += 1
  }
  return out
}

function safeDecode(value) {
  try {
    return {
      ok: true,
      value: decodeURIComponent(value),
    }
  }
  catch {
    return { ok: false, value }
  }
}

function extractLinks(text) {
  const cleaned = stripInlineCode(text)
  const refs = new Map()
  const found = []
  const undefinedRefs = []
  const defRe = /^ {0,3}\[([^\]\n]+)\]:[ \t]*(?:<([^>\n]+)>|(\S+))/gm
  const withoutDefs = cleaned.replace(defRe, (match, label, angle, plain) => {
    const target = angle || plain
    refs.set(label.trim().toLowerCase().replace(/\s+/g, ' '), target)
    return match.replace(/[^\n]/g, ' ')
  })
  const inlineRe = /!?\[(?:\\.|[^[\]\n]|\[[^\]\n]*\])*\]\([ \t]*(<[^>\n]*>|(?:\\.|[^()\s]|\([^()\n]*\))+)(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'|\([^)\n]*\)))?[ \t]*\)/g
  const withoutInline = withoutDefs.replace(inlineRe, (match, rawTarget, offset) => {
    const target = rawTarget.replace(/^<|>$/g, '')
    found.push({ line: withoutDefs.slice(0, offset).split('\n').length, target })
    return match.replace(/[^\n]/g, ' ')
  })
  const refUseRe = /(?<!\\)!?\[((?:\\.|[^[\]\\\n])+)\](?:\[((?:\\.|[^[\]\\\n])*)\])?/g
  for (const match of withoutInline.matchAll(refUseRe)) {
    const explicit = match[2] !== undefined
    const label = (match[2] || match[1]).trim().toLowerCase().replace(/\s+/g, ' ')
    const target = refs.get(label)
    const line = withoutInline.slice(0, match.index).split('\n').length
    if (target)
      found.push({ line, target })
    else if (explicit)
      undefinedRefs.push({ line, label: match[2] || match[1] })
  }
  return {
    found: found.sort((a, b) => a.line - b.line),
    undefinedRefs,
  }
}

function slugifyHeading(raw) {
  let title = raw.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
  title = title.replace(/<[^>]*>/g, '').replace(/[`*]/g, '').toLowerCase()
  let slug = ''
  for (const ch of title) {
    if (ch === '-' || ch === '_' || /\s/.test(ch) || /[\p{L}\p{N}\p{M}]/u.test(ch))
      slug += ch
  }
  return slug.replace(/\s/g, '-')
}

function extractAnchors(text) {
  const prose = stripNonProse(text)
  const anchors = new Set()
  for (const m of prose.matchAll(/<[^>]*\b(?:id|name)=["']([^"']+)["'][^>]*>/g))
    anchors.add(m[1])
  for (const line of prose.split('\n')) {
    const heading = line.match(/^ {0,3}#{1,6}[ \t]+(\S[^\n]*)$/)
    if (!heading)
      continue
    const rawHeading = heading[1].replace(/[ \t]+#+[ \t]*$/, '').trim()
    const base = slugifyHeading(rawHeading)
    let candidate = base
    let suffix = 0
    while (anchors.has(candidate)) {
      suffix += 1
      candidate = `${base}-${suffix}`
    }
    anchors.add(candidate)
  }
  return anchors
}

const errors = []
for (const requiredIndex of ['docs/active/index.md', 'docs/archive/index.md']) {
  if (!existsSync(path.join(root, requiredIndex)))
    errors.push(`${requiredIndex}:1: missing required index — 请恢复或更新文档索引入口`)
}

const files = [
  ...readdirSync(root, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.toLowerCase().endsWith('.md'))
    .map(e => path.join(root, e.name)),
  ...(existsSync(path.join(root, 'docs'))
    ? collectMarkdownFiles(path.join(root, 'docs'))
    : []),
  ...(existsSync(path.join(root, '.github'))
    ? collectMarkdownFiles(path.join(root, '.github'))
    : []),
].filter(file => !isHistorical(path.relative(root, file)))

const anchorCache = new Map()
let localLinks = 0
let skipped = 0

for (const source of files) {
  const relSource = path.relative(root, source).split(path.sep).join('/')
  const { found: links, undefinedRefs } = extractLinks(stripNonProse(readFileSync(source, 'utf8')))
  for (const { line, label } of undefinedRefs)
    errors.push(`${relSource}:${line}: undefined reference "[${label}]" — 请补齐对应的引用定义或改为行内链接`)
  for (const { line, target } of links) {
    if (/^(?:https?:|mailto:|data:)/i.test(target))
      continue
    const hashIdx = target.indexOf('#')
    const rawPath = hashIdx >= 0
      ? target.slice(0, hashIdx)
      : target
    const rawFragment = hashIdx >= 0
      ? target.slice(hashIdx + 1)
      : ''
    const decodedPathResult = safeDecode(rawPath.replace(/\\([\\()`*{}[\]<>#+.!_ -])/g, '$1'))
    if (!decodedPathResult.ok) {
      errors.push(`${relSource}:${line}: invalid percent-encoding in target "${target}" — 请修复或转义 URL 中的 % 字符`)
      continue
    }
    const decodedPath = decodedPathResult.value
    const destination = !decodedPath
      ? source
      : decodedPath.startsWith('/')
        ? path.resolve(root, decodedPath.slice(1))
        : path.resolve(path.dirname(source), decodedPath)

    const insideRoot = destination === root || destination.startsWith(root + path.sep)
    if (!insideRoot) {
      let siblingDir = null
      for (const name of SIBLING_PROJECTS) {
        const candidate = path.resolve(root, '..', name)
        if (destination === candidate || destination.startsWith(candidate + path.sep)) {
          siblingDir = candidate
          break
        }
      }
      if (!siblingDir) {
        errors.push(`${relSource}:${line}: unregistered external path "${target}" — 请改用仓库内相对路径或已登记同级仓库链接`)
        continue
      }
      if (!existsSync(siblingDir) && !checkSiblings) {
        skipped += 1
        continue
      }
    }

    localLinks += 1
    if (!existsSync(destination)) {
      errors.push(`${relSource}:${line}: missing target "${target}" — 请修正相对路径或同步更新对应索引文档`)
      continue
    }

    let finalDest = destination
    if (statSync(destination).isDirectory()) {
      const idx = ['index.md', 'README.md'].map(n => path.join(destination, n)).find(existsSync)
      if (idx)
        finalDest = idx
    }

    if (rawFragment && finalDest.toLowerCase().endsWith('.md') && statSync(finalDest).isFile()) {
      if (!anchorCache.has(finalDest))
        anchorCache.set(finalDest, extractAnchors(readFileSync(finalDest, 'utf8')))
      const fragmentResult = safeDecode(rawFragment)
      if (!fragmentResult.ok) {
        errors.push(`${relSource}:${line}: invalid percent-encoding in anchor "#${rawFragment}" of "${target}" — 请修复或转义锚点中的 % 字符`)
        continue
      }
      const fragment = fragmentResult.value
      if (!anchorCache.get(finalDest).has(fragment))
        errors.push(`${relSource}:${line}: missing anchor "#${fragment}" in "${target}" — 请核对目标文档标题或显式 <a id="..."> 锚点`)
    }
  }
}

for (const err of errors)
  console.error(err)
console.warn(`Docs check: ${files.length} Markdown files, ${localLinks} local links, ${skipped} out-of-repository links skipped, ${errors.length} errors`)
process.exitCode = errors.length ? 1 : 0
