import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, type TestInfo } from '@playwright/test'

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

type RuleSummary = {
  id: string
  impact: string | null
  help: string
  helpUrl: string
  nodes: number
  targets: string[]
}

function summarizeRules(
  rules: Awaited<ReturnType<AxeBuilder['analyze']>>['violations'],
): RuleSummary[] {
  return rules.map((rule) => ({
    id: rule.id,
    impact: rule.impact ?? null,
    help: rule.help,
    helpUrl: rule.helpUrl,
    nodes: rule.nodes.length,
    targets: rule.nodes.slice(0, 5).map((node) => node.target.join(' ')),
  }))
}

export async function expectAccessible(
  page: Page,
  testInfo: TestInfo,
  name: string,
) {
  // Let page-enter animations and theme color swaps settle before scanning so
  // axe measures the final colors and layout. Wait two frames for any style
  // change from the previous click to start its transition first.
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    })
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((animation) => animation.playState !== 'finished')
        .map((animation) => animation.finished),
    )
  })

  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
  const scan = {
    name,
    url: page.url(),
    tags: AXE_TAGS,
    timestamp: new Date().toISOString(),
    violations: summarizeRules(results.violations),
    incomplete: summarizeRules(results.incomplete),
    passes: results.passes.length,
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const file = testInfo.outputPath(`axe-${slug}.json`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, `${JSON.stringify(scan, null, 2)}\n`, 'utf8')
  await testInfo.attach('axe-scan', {
    path: file,
    contentType: 'application/json',
  })

  const details = scan.violations
    .map(
      (violation) =>
        `- ${violation.id} (${violation.impact ?? 'unknown'}): ${violation.help} — ${violation.nodes} node(s): ${violation.targets.join(', ')}`,
    )
    .join('\n')
  expect(
    scan.violations,
    details ? `Accessibility violations on ${name}:\n${details}` : undefined,
  ).toEqual([])
  return scan
}
