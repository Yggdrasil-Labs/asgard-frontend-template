import { Buffer } from 'node:buffer'

const stable = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/
const releaseBranches = new Set(['release-please--branches--main', 'release-please--branches--main--components--asgard-frontend-template'])

function requireValue(condition, message) {
  if (!condition)
    throw new Error(message)
}

function isVersion(value) {
  return typeof value === 'string' && stable.exec(value)?.[0] === value
}

function versionFromTag(tag) {
  requireValue(typeof tag === 'string' && tag.startsWith('v') && isVersion(tag.slice(1)), 'Tag 必须是无前导零的稳定版本 vX.Y.Z')
  return tag.slice(1)
}

function commitSha(commit) {
  requireValue(typeof commit === 'string' && /^[a-f0-9]{40}$/.exec(commit)?.[0] === commit, '提交必须为完整的 40 位 SHA')
  return commit
}

async function remote(action, missing = false) {
  try {
    return await action()
  }
  catch (error) {
    if (missing && error.status === 404)
      return null
    throw new Error(`GitHub API 请求失败（HTTP ${Number.isInteger(error.status)
      ? error.status
      : 'unknown'}）`)
  }
}

export function readVersion(manifestJsonString, packageJsonString, changelogString, expectedTag) {
  let manifest, pkg
  try {
    manifest = JSON.parse(manifestJsonString)
    pkg = JSON.parse(packageJsonString)
  }
  catch {
    throw new Error('候选版本文件不是有效 JSON')
  }
  const version = manifest?.['.']
  requireValue(isVersion(version), '版本必须是无前导零的稳定版本 X.Y.Z')
  const heading = changelogString.match(/^##[\t ]+\[?([^\]\s(]+)\]?(?:\(|\s|$)/m)?.[1]
  requireValue(pkg?.version === version && heading === version && (expectedTag === undefined || expectedTag === `v${version}`), 'manifest、package.json、CHANGELOG 首个版本和 Tag 必须一致')
  return { version, tag: `v${version}` }
}

function qualifies(pr, repo, commit) {
  const name = `${repo.owner}/${repo.repo}`
  return pr.merged === true && pr.base?.ref === 'main' && pr.base?.repo?.full_name === name && pr.head?.repo?.full_name === name && releaseBranches.has(pr.head.ref) && (!commit || pr.merge_commit_sha === commit)
}

export async function resolvePull(github, repo, { number, commit }) {
  if (commit !== undefined)
    commitSha(commit)
  const get = async (value) => {
    requireValue(/^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value)), '必须指定有效的发布 PR 编号')
    return (await remote(() => github.rest.pulls.get({
      ...repo,
      pull_number: Number(value),
    }))).data
  }
  if (number !== undefined) {
    const pr = await get(number)
    requireValue(qualifies(pr, repo, commit), '必须是本仓库合入 main 的精确发布 PR')
    commitSha(pr.merge_commit_sha)
    return pr
  }
  commitSha(commit)
  const associated = await remote(() => github.paginate(github.rest.repos.listPullRequestsAssociatedWithCommit, { ...repo, commit_sha: commit, per_page: 100 }))
  const matches = []
  for (const item of associated) {
    const pr = await get(item.number)
    if (qualifies(pr, repo, commit))
      matches.push(pr)
  }
  requireValue(matches.length <= 1, '候选关联多个合格发布 PR')
  return matches[0] ?? null
}

function higher(left, right) {
  const a = left.split('.').map(BigInt)
  const b = right.split('.').map(BigInt)
  const index = a.findIndex((part, i) => part !== b[i])
  return index !== -1 && a[index] > b[index]
}

async function tagCommit(github, repo, tag, eventSha) {
  versionFromTag(tag)
  const reference = await remote(() => github.rest.git.getRef({ ...repo, ref: `tags/${tag}` }), true)
  if (!reference)
    return null
  let object = reference.data.object
  let layers = 0
  while (object?.type === 'tag') {
    requireValue(layers++ < 8, 'Tag 附注超过八层，需人工核查')
    object = (await remote(() => github.rest.git.getTag({
      ...repo,
      tag_sha: commitSha(object.sha),
    }))).data.object
  }
  requireValue(object?.type === 'commit', 'Tag 必须指向提交')
  const commit = commitSha(object.sha)
  if (eventSha !== undefined)
    requireValue(eventSha === commit || eventSha === reference.data.object.sha, '远端 Tag 提交与触发事件 SHA 不一致')
  return commit
}

export async function validateCandidate(github, repo, commit, tag) {
  commitSha(commit)
  const comparison = (await remote(() => github.rest.repos.compareCommitsWithBasehead({ ...repo, basehead: `${commit}...main` }))).data
  requireValue(['ahead', 'identical'].includes(comparison.status) && comparison.merge_base_commit?.sha === commit, '候选不是 main 的祖先')
  const files = []
  for (const path of ['.github/.release-please-manifest.json', 'package.json', 'CHANGELOG.md']) {
    const { data } = await remote(() => github.rest.repos.getContent({ ...repo, path, ref: commit }))
    requireValue(data.encoding === 'base64' && typeof data.content === 'string', '候选版本文件无法读取')
    files.push(Buffer.from(data.content, 'base64').toString('utf8'))
  }
  const version = readVersion(...files, tag)
  const tags = await remote(() => github.paginate(github.rest.repos.listTags, { ...repo, per_page: 100 }))
  const releases = await remote(() => github.paginate(github.rest.repos.listReleases, { ...repo, per_page: 100 }))
  const names = [
    ...tags.map(item => item.name),
    ...releases.filter(item => !item.draft && !item.prerelease).map(item => item.tag_name),
  ]
  for (const name of names)
    requireValue(!name?.startsWith('v') || !isVersion(name.slice(1)) || !higher(name.slice(1), version.version), '已有更高稳定版本，停止历史版本发布')
  const existing = await tagCommit(github, repo, version.tag)
  requireValue(!existing || existing === commit, '远端同名 Tag 指向其他提交')
  return { commit, ...version, exists: existing !== null }
}

export async function resolveTag(github, repo, { eventName, event = {}, ref, releasePr }) {
  let pr
  if (eventName === 'workflow_dispatch') {
    requireValue(ref === 'refs/heads/main', '手工入口只允许 main')
    requireValue(releasePr !== undefined, '手工入口必须指定发布 PR 编号')
    pr = await resolvePull(github, repo, { number: releasePr })
  }
  else {
    const name = `${repo.owner}/${repo.repo}`
    requireValue(eventName === 'workflow_run' && event.repository?.full_name === name && Number.isSafeInteger(event.workflow_run?.id) && event.workflow_run.id > 0, '上游运行来源非法')
    const { data: run } = await remote(() => github.rest.actions.getWorkflowRun({ ...repo, run_id: event.workflow_run.id }))
    requireValue(run.id === event.workflow_run.id && run.head_sha === event.workflow_run.head_sha && run.status === 'completed' && run.conclusion === 'success' && run.event === 'push' && run.head_branch === 'main' && run.repository?.full_name === name && run.head_repository?.full_name === name && run.path === '.github/workflows/release-please.yml', '上游运行来源必须是本仓库 main 的成功 Release Please push')
    pr = await resolvePull(github, repo, {
      commit: commitSha(run.head_sha),
    })
    if (!pr)
      return null
  }
  return validateCandidate(github, repo, pr.merge_commit_sha)
}

export async function resolveRelease(github, repo, { eventName, ref, tag, eventSha }) {
  let expectedSha
  if (eventName === 'workflow_dispatch') {
    requireValue(ref === 'refs/heads/main', '手工入口只允许 main')
  }
  else {
    requireValue(eventName === 'push' && ref?.startsWith('refs/tags/'), '发布入口必须为 Tag push')
    tag = ref.slice('refs/tags/'.length)
    expectedSha = commitSha(eventSha)
  }
  const commit = await tagCommit(github, repo, tag, expectedSha)
  requireValue(commit, '远端 Tag 不存在')
  requireValue(await resolvePull(github, repo, { commit }), '候选没有对应已合并发布 PR')
  const candidate = await validateCandidate(github, repo, commit, tag)
  requireValue(candidate.exists, '远端 Tag 不存在')
  return candidate
}

export async function publishedRelease(github, repo, tag) {
  const version = versionFromTag(tag)
  const releases = await remote(() => github.paginate(github.rest.repos.listReleases, { ...repo, per_page: 100 }))
  requireValue(!releases.some(release => release.tag_name === tag && release.draft), '未完成草稿请人工核查')
  const result = await remote(() => github.rest.repos.getReleaseByTag({ ...repo, tag }), true)
  if (!result)
    return null
  const release = result.data
  requireValue(release.tag_name === tag && release.draft === false && release.prerelease === false, '正式 Release 状态冲突，请人工核查')
  const assets = release.assets?.filter(asset => asset.name === `asgard-frontend-template-${version}.zip`) ?? []
  requireValue(assets.length === 1 && assets[0].state === 'uploaded' && Number.isSafeInteger(assets[0].size) && assets[0].size > 0, '正式 Release 缺少已上传的非空 ZIP，请人工核查；禁止修改正式产物')
  return release
}
