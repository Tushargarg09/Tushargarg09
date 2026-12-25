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
  const height = compact ? 260 : 200
  const left = compact ? 24 : 290
  const right = width - (compact ? 24 : 36)
  const top = compact ? 142 : 62
  const bottom = height - 44
  const x = i => Math.round(left + (right - left) * i / months.length)
  const y = count => Math.round(bottom - (bottom - top) * count / Math.max(1, total))
  let count = 0
  let path = `M${left} ${bottom}`
  const ticks = []
  for (let i = 0; i < months.length; i++) {
    if (i % 12 === 0 && (i === 0 || x(i) < right - 38) &&
        (i / 12) % Math.ceil(months.length / 60) === 0) {
      ticks.push(`<path d="M${x(i)} ${top}V${bottom}" stroke="#323337"/>
    <text x="${x(i)}" y="${bottom + 26}">${startYear + i / 12}</text>`)
    }
    if (months[i]) {
      count += months[i]
      path += `H${x(i)}L${x(i + 1)} ${y(count)}`
    }
  }
  path += `H${right}`
  const stat = (x, y, value, label) => `<text x="${x}" y="${y}" font-size="36" font-weight="bold" fill="#fafafa">${value.toLocaleString('en-US')}</text>
    <text x="${x}" y="${y + 24}" font-size="16">${label}</text>`

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">${repositories} public repositories. ${total} contributions from January ${startYear} through ${stamp}.</title>
  <defs>
    <linearGradient id="area" x2="0" y2="1">
      <stop stop-color="#fafafa" stop-opacity=".16"/>
      <stop offset="1" stop-color="#fafafa" stop-opacity=".01"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" rx="15" fill="#101113"/>
  <g font-family="Arial, Helvetica, sans-serif" fill="#c6c7c9" font-size="${compact ? 14 : 16}">
    ${stat(compact ? 24 : 36, compact ? 50 : 55, repositories, 'Public repositories')}
    ${stat(compact ? 214 : 36, compact ? 50 : 140, total, 'Contributions')}
    <path d="${compact ? 'M24 93H356' : 'M242 32V168'}" stroke="#353639"/>
    <text x="${left}" y="${top - 19}" fill="#fafafa">Cumulative contributions</text>
    <text x="${right}" y="${top - 19}" text-anchor="end">${stamp}</text>
    ${ticks.join('\n    ')}
    <path d="M${left} ${bottom}H${right}" stroke="#45464a"/>
    <path d="${path}V${bottom}Z" fill="url(#area)"/>
    <path d="${path}" fill="none" stroke="#e8e8e8" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="${right}" cy="${y(total)}" r="5" fill="#ff723e"/>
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
