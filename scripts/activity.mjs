import { writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const startYear = 2023
const account = 'Tushargarg09'

// GitHub limits one contributionsCollection to one year. Request each year
// separately in a single GraphQL operation, including the partial current year.
export async function readActivity(now) {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('Set GITHUB_TOKEN to read the GitHub GraphQL API.')
  const year = now.getUTCFullYear()
  const years = Array.from({ length: year - startYear + 1 }, (_, i) => startYear + i)
  const calendars = years.map(y => `
    y${y}: contributionsCollection(
      from: "${y}-01-01T00:00:00Z"
      to: "${y === year ? now.toISOString() : y + '-12-31T23:59:59Z'}"
    ) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }`).join('\n')

  const query = `query {
    user(login: "${account}") {
      repositories(first: 1, visibility: PUBLIC, ownerAffiliations: [OWNER]) { totalCount }
      ${calendars}
    }
  }`
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(30000)
  })
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`)
  const { data, errors } = await response.json()
  if (errors?.length) throw new Error(errors.map(e => e.message).join('; '))

  return summarize(now, data.user.repositories.totalCount,
    years.map(y => data.user['y' + y].contributionCalendar))
}

export function summarize(now, repositories, calendars) {
  const monthCount = (now.getUTCFullYear() - startYear) * 12 + now.getUTCMonth() + 1
  const months = Array(monthCount).fill(0)
  if (!Number.isSafeInteger(repositories) || repositories < 0 ||
      calendars.length !== Math.ceil(monthCount / 12)) {
    throw new Error('Incomplete GitHub profile data')
  }
  calendars.forEach(({ weeks, totalContributions }, i) => {
    let sum = 0
    for (const { contributionDays } of weeks) {
      for (const { date, contributionCount } of contributionDays) {
        const [year, month] = date.split('-').map(Number)
        // Skip the padding days on the edges of calendar weeks.
        if (year !== startYear + i || date > now.toISOString().slice(0, 10)) continue
        if (!Number.isSafeInteger(contributionCount) || contributionCount < 0 ||
            !Number.isInteger(month) || month < 1 || month > 12) {
          throw new Error('Invalid contribution data')
        }
        months[i * 12 + month - 1] += contributionCount
        sum += contributionCount
      }
    }
    if (sum !== totalContributions) throw new Error('Contribution totals do not match')
  })
  return { repositories, months }
}

export function render({ repositories, months }, compact = false) {
  const total = months.reduce((sum, n) => sum + n, 0)
  const last = new Date(Date.UTC(startYear, months.length - 1, 1))
  const stamp = last.toLocaleString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
  const width = compact ? 380 : 860
  const height = compact ? 274 : 220
  const left = compact ? 24 : 288
  const right = width - (compact ? 24 : 32)
  const top = compact ? 153 : 70
  const bottom = height - 44
  const step = (right - left) / months.length
  const barWidth = Math.max(1, Math.floor(step * .67))
  let running = 0
  const bars = months.map((count, i) => {
    running += count
    const barHeight = Math.round((bottom - top) * running / Math.max(1,total))
    const x = Math.round(left + step * i + (step - barWidth) / 2)
    const fill = i === months.length - 1 ? '#ff743e' : 'url(#bar)'
    const tick = i % (12 * Math.ceil(months.length / 60)) === 0 && x < right-38
      ? `<text x="${x}" y="${bottom + 26}">${startYear + i/12}</text>` : ''
    const bar = barHeight > 0
      ? `<rect x="${x}" y="${bottom-barHeight}" width="${barWidth}" height="${barHeight}" rx="2" fill="${fill}"/>` : ''
    return tick + bar
  }).filter(Boolean).join('\n    ')
  const stat = (x, y, value, label, icon) => `<g transform="translate(${x} ${y})">
      <path d="${icon}" stroke="#ff7e4c" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <text x="36" y="3" font-size="36" font-weight="bold" fill="#fafafa">${value.toLocaleString('en-US')}</text>
      <text y="29" font-size="16">${label}</text>
    </g>`
  const repo = 'M2 0V-19Q2-22 5-22H20V-1H5C1-1 1-6 5-6H20M9-22V-12L12-15 15-12V-22'
  const commits = 'M0-11H6M18-11H24M6-11a6 6 0 1 0 12 0 6 6 0 1 0-12 0'

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">${repositories} public repositories. ${total} contributions from January ${startYear} through ${stamp}.</title>
  <defs>
    <linearGradient id="bar" x2="0" y2="1">
      <stop stop-color="#f6f6f5"/>
      <stop offset="1" stop-color="#656669"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="${width-2}" height="${height-2}" rx="16" fill="#141517" stroke="#333437"/>
  <g font-family="'Segoe UI', Arial, sans-serif" fill="#c6c7c9" font-size="${compact ? 14 : 16}">
    ${stat(compact ? 24 : 36, compact ? 47 : 57, repositories, 'Public repositories', repo)}
    ${stat(compact ? 207 : 36, compact ? 47 : 151, total, 'Contributions', commits)}
    <path d="${compact ? 'M24 98H356' : 'M244 29V191'}" stroke="#393a3d"/>
    <text x="${left}" y="${top-21}" font-weight="600" font-size="${compact?16:19}" fill="#fafafa">Cumulative contributions</text>
    <text x="${right}" y="${top-21}" text-anchor="end" fill="#ff8b5d" font-family="Consolas, monospace">${stamp}</text>
    <path d="M${left} ${top}H${right}M${left} ${(bottom+top)/2}H${right}" stroke="#38393a" stroke-dasharray="3 5"/>
    <path d="M${left} ${bottom}H${right}" stroke="#55565a"/>
    ${bars}
  </g>
</svg>\n`
}

export async function save(activity) {
  for (const compact of [false, true]) {
    const file = compact ? 'activity-mobile.svg' : 'activity.svg'
    await writeFile(new URL('../assets/' + file, import.meta.url), render(activity, compact))
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await save(await readActivity(new Date()))
}
