#!/usr/bin/env node
// Which deployed URLs keep a stale header set after a `_headers` edit — and,
// with --apply, purge them from Cloudflare's cache and prove the new set is live.
//
// Assets are cached `max-age=0, must-revalidate` and the edge revalidates by
// ETag, which is computed over the body — so a path whose body is byte-identical
// revalidates 304 and keeps Cloudflare's *stored* header set, including the
// header just fixed. A path whose body changed in the same deploy picks the new
// headers up on its own, and needs nothing.
//
// So the list worth purging is: path blocks whose header set changed, minus the
// paths whose body changed too. Patterns (`/*`, `/assets/*`, the `:skill`
// placeholder) aren't URLs Custom Purge can take; if one of those changed, the
// only purge that reaches it is the whole zone.
//
//   node purge-cache.mjs                  # report: working tree vs HEAD
//   node purge-cache.mjs origin/main      # report: working tree vs a ref
//   node purge-cache.mjs <ref> --apply    # purge + verify (CI, after deploy)
//
// --apply needs CLOUDFLARE_API_TOKEN (Zone → Cache Purge on the site's zone) and
// CLOUDFLARE_ZONE_ID. It fails rather than purges when the new rule is not live
// yet, and fails when a purged URL still serves the old set afterwards.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const apply = args.includes('--apply')
const base = args.find((a) => !a.startsWith('--')) ?? 'HEAD'
const ORIGIN = 'https://weftcut.com'
const git = (...a) => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8' })

/** `_headers` as { "/path": ["Name: value", …] }. Comments and blanks dropped. */
function parseHeaders(text) {
  const blocks = new Map()
  let path = null
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trimStart().startsWith('#')) continue
    if (!raw.startsWith(' ') && !raw.startsWith('\t')) {
      path = raw.trim()
      blocks.set(path, [])
    } else if (path) {
      blocks.get(path).push(raw.trim())
    }
  }
  return blocks
}

const now = parseHeaders(readFileSync(join(ROOT, '_headers'), 'utf8'))
const then = parseHeaders(git('show', `${base}:_headers`))

// Repo files changed against `base`, as the URL each is served at. Cloudflare
// resolves a directory URL to its index.html, so both spellings count.
const changedBodies = new Set(
  git('diff', '--name-only', base)
    .split('\n')
    .filter(Boolean)
    .flatMap((f) => {
      const url = '/' + f.replaceAll('\\', '/')
      return url.endsWith('/index.html') ? [url, url.slice(0, -'index.html'.length)] : [url]
    })
)

const fetchable = (path) => !path.includes('*') && !path.includes(':')

const rows = [...now].map(([path, lines]) => ({
  path,
  lines,
  headersChanged: then.get(path)?.join('\n') !== lines.join('\n'),
  bodyChanged: changedBodies.has(path),
  fetchable: fetchable(path),
}))

const needPurge = rows.filter((r) => r.headersChanged && !r.bodyChanged && r.fetchable)
const selfHealing = rows.filter((r) => r.headersChanged && r.bodyChanged)
const unpurgeable = rows.filter((r) => r.headersChanged && !r.bodyChanged && !r.fetchable)

console.log(
  `_headers: ${rows.length} path block(s), ${rows.filter((r) => r.headersChanged).length} changed vs ${base}.`
)
if (selfHealing.length) {
  console.log(`\n${selfHealing.length} pick the new headers up unaided (body changed too):`)
  for (const r of selfHealing) console.log('  ' + r.path)
}
if (unpurgeable.length) {
  console.log(`\n${unpurgeable.length} changed but aren't literal URLs — only a whole-zone purge reaches them:`)
  for (const r of unpurgeable) console.log('  ' + r.path)
}
if (!needPurge.length && !unpurgeable.length) {
  console.log('\nNothing to purge.')
  process.exit(0)
}
if (needPurge.length) {
  console.log(`\n${needPurge.length} URL(s) keep the old header set until purged:\n`)
  for (const r of needPurge) console.log(ORIGIN + r.path)
}
if (!apply) {
  console.log('\nRun with --apply (CI does, after each deploy) to purge and verify them.')
  process.exit(0)
}

// ---------- --apply ----------
const token = process.env.CLOUDFLARE_API_TOKEN
const zone = process.env.CLOUDFLARE_ZONE_ID
if (!token || !zone) {
  console.error('\n--apply needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ZONE_ID.')
  process.exit(1)
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** The block's header lines that `res` does not serve. Values are matched as
 *  substrings, because the edge joins repeated headers (Link) with ", ". */
function missing(res, lines) {
  return lines.filter((line) => {
    const i = line.indexOf(':')
    const name = line.slice(0, i).trim()
    const value = line.slice(i + 1).trim()
    return !(res.headers.get(name) ?? '').includes(value)
  })
}

/** Fetches each URL until it serves its whole block, a few tries apart; the
 *  edge takes a moment after a deploy or a purge. Returns the failures. */
async function verify(targets, query) {
  const failed = []
  for (const r of targets) {
    let gaps = r.lines
    for (let attempt = 0; attempt < 6 && gaps.length; attempt++) {
      if (attempt) await sleep(5000)
      const res = await fetch(ORIGIN + r.path + query)
      gaps = missing(res, r.lines)
    }
    if (gaps.length) failed.push({ path: r.path, gaps })
  }
  return failed
}

function report(failed, what) {
  console.error(`\n${failed.length} URL(s) ${what}:`)
  for (const f of failed) console.error(`  ${f.path}\n    ${f.gaps.join('\n    ')}`)
}

// 1. The new rule must be live before a purge can help: a throwaway query is a
//    distinct cache key, so it bypasses the stored set. If this fails, the rule
//    never deployed, and purging would only hide that.
const notLive = await verify(needPurge, `?cb=${Date.now()}`)
if (notLive.length) {
  report(notLive, "don't serve the new rule even uncached — it did not deploy; nothing purged")
  process.exit(1)
}

// 2. Purge. Custom Purge takes 30 URLs per call; a changed pattern block has no
//    URL at all, so it takes the whole zone with it.
async function purge(body) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json.success) {
    console.error(`\nPurge failed (${res.status}): ${JSON.stringify(json.errors ?? json)}`)
    process.exit(1)
  }
}
if (unpurgeable.length) {
  console.log('\nPurging the whole zone (a pattern block changed).')
  await purge({ purge_everything: true })
} else {
  const urls = needPurge.map((r) => ORIGIN + r.path)
  for (let i = 0; i < urls.length; i += 30) await purge({ files: urls.slice(i, i + 30) })
  console.log(`\nPurged ${urls.length} URL(s).`)
}

// 3. The plain URLs now serve the new set.
const stale = await verify(needPurge, '')
if (stale.length) {
  report(stale, 'still serve the old header set after the purge')
  process.exit(1)
}
console.log(`Verified: ${needPurge.length} URL(s) serve the new header set.`)
