import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter'

type AxeRule = {
  id: string
  impact: string | null
  help: string
  helpUrl: string
  nodes: number
  targets: string[]
}

type AxeScan = {
  name: string
  url: string
  tags: string[]
  timestamp: string
  violations: AxeRule[]
  incomplete: AxeRule[]
  passes: number
}

type CollectedScan = AxeScan & {
  test: string
  project: string
  status: TestResult['status']
}

function markdownReport(scans: CollectedScan[], result: FullResult) {
  const tags = [...new Set(scans.flatMap((scan) => scan.tags))]
  const lines = ['## Accessibility (axe-core)', '']

  if (scans.length === 0) {
    lines.push(
      'No accessibility scans were recorded in this run.',
      '',
      `Playwright run status: \`${result.status}\`.`,
    )
    return `${lines.join('\n')}\n`
  }

  const violations = scans.reduce(
    (total, scan) => total + scan.violations.length,
    0,
  )
  const passes = scans.reduce((total, scan) => total + scan.passes, 0)
  const incomplete = scans.reduce(
    (total, scan) => total + scan.incomplete.length,
    0,
  )

  lines.push(
    `Scanned ${scans.length} page state${scans.length === 1 ? '' : 's'} against ${tags.join(', ') || 'no tags'}: **${violations} violation${violations === 1 ? '' : 's'}**, ${passes} passing rules, ${incomplete} incomplete check${incomplete === 1 ? '' : 's'} for manual review.`,
    '',
    '| State | URL | Violations | Passes | Incomplete |',
    '| --- | --- | ---: | ---: | ---: |',
    ...scans.map(
      (scan) =>
        `| ${scan.name} | ${scan.url} | ${scan.violations.length} | ${scan.passes} | ${scan.incomplete.length} |`,
    ),
  )

  if (violations > 0) {
    lines.push('', '### Violations', '')
    for (const scan of scans) {
      for (const violation of scan.violations) {
        lines.push(
          `- **${scan.name}** — \`${violation.id}\` (${violation.impact ?? 'unknown'}): ${violation.help} — ${violation.nodes} node(s): ${violation.targets.join(', ')}`,
        )
      }
    }
  }

  if (incomplete > 0) {
    lines.push('', '### Incomplete checks', '')
    for (const scan of scans) {
      for (const rule of scan.incomplete) {
        lines.push(
          `- **${scan.name}** — \`${rule.id}\` (${rule.impact ?? 'unknown'}): ${rule.help} — ${rule.nodes} node(s): ${rule.targets.join(', ')}`,
        )
      }
    }
  }

  lines.push('', `Playwright run status: \`${result.status}\`.`)
  return `${lines.join('\n')}\n`
}

export default class AxeReporter implements Reporter {
  private readonly outputFile: string
  private readonly markdownFile: string
  private readonly scans = new Map<string, CollectedScan>()

  constructor(options: { outputFile?: string } = {}) {
    this.outputFile = options.outputFile ?? 'test-results/axe-report.json'
    this.markdownFile = this.outputFile.replace(/\.json$/, '.md')
  }

  onTestEnd(test: TestCase, result: TestResult) {
    for (const attachment of result.attachments) {
      if (attachment.name !== 'axe-scan') continue
      const raw = attachment.path
        ? readFileSync(attachment.path, 'utf8')
        : attachment.body?.toString('utf8')
      if (!raw) continue
      const scan = JSON.parse(raw) as AxeScan
      const project = test.parent.project()?.name ?? ''
      const key = `${project}|${test.titlePath().slice(1).join(' › ')}|${scan.name}`
      // Keep the latest attempt when Playwright retries a test.
      this.scans.set(key, {
        ...scan,
        test: test.title,
        project,
        status: result.status,
      })
    }
  }

  onEnd(result: FullResult) {
    const scans = [...this.scans.values()].sort((a, b) =>
      a.name.localeCompare(b.name),
    )
    const violations = scans.reduce(
      (total, scan) => total + scan.violations.length,
      0,
    )
    const report = {
      generatedAt: new Date().toISOString(),
      runStatus: result.status,
      totals: {
        scans: scans.length,
        violations,
        passes: scans.reduce((total, scan) => total + scan.passes, 0),
        incomplete: scans.reduce(
          (total, scan) => total + scan.incomplete.length,
          0,
        ),
      },
      scans,
    }

    mkdirSync(dirname(this.outputFile), { recursive: true })
    writeFileSync(
      this.outputFile,
      `${JSON.stringify(report, null, 2)}\n`,
      'utf8',
    )
    writeFileSync(this.markdownFile, markdownReport(scans, result), 'utf8')
  }

  printsToStdio() {
    return false
  }
}
