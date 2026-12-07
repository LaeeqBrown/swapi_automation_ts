import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

interface CompletedTest {
  test: TestCase;
  result: TestResult;
}

/** Writes a concise Markdown summary alongside Playwright's detailed HTML report. */
export default class HumanReadableReporter implements Reporter {
  private readonly reportPath = path.resolve(
    process.cwd(),
    'reports',
    'test-run-summary.md',
  );
  private discoveredTests: TestCase[] = [];
  private readonly completedTests = new Map<string, CompletedTest>();

  onBegin(_config: FullConfig, suite: Suite): void {
    this.discoveredTests = suite.allTests();
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    this.completedTests.set(test.id, { test, result });
  }

  async onEnd(run: FullResult): Promise<void> {
    const results = this.discoveredTests.map((test) => ({
      test,
      result: this.completedTests.get(test.id)?.result,
    }));
    const passed = results.filter(({ result }) => result?.status === 'passed').length;
    const skipped = results.filter(({ result }) => result?.status === 'skipped').length;
    const failed = results.filter(
      ({ result }) =>
        result !== undefined &&
        result.status !== 'passed' &&
        result.status !== 'skipped',
    ).length;
    const notRun = results.filter(({ result }) => result === undefined).length;

    const lines = [
      '# Automated Test Run Report',
      '',
      `- **Overall result:** ${formatRunStatus(run.status)}`,
      `- **Run time:** ${run.startTime.toISOString()}`,
      `- **Duration:** ${formatDuration(run.duration)}`,
      `- **Tests:** ${results.length} total — ${passed} passed, ${failed} failed, ${skipped} skipped, ${notRun} not run`,
      '',
      '## Test results',
      '',
      '| Test | Test file | Result | Duration |',
      '| --- | --- | --- | ---: |',
      ...results.map(({ test, result }) => {
        const testName = escapeMarkdown(
          test.titlePath().filter(Boolean).join(' › '),
        );
        const testFile = escapeMarkdown(
          path.relative(process.cwd(), test.location.file).split(path.sep).join('/'),
        );
        const testStatus = result ? formatTestStatus(result.status) : 'Not run';
        const testDuration = result ? formatDuration(result.duration) : '—';

        return `| ${testName} | ${testFile} | ${testStatus} | ${testDuration} |`;
      }),
      '',
      '## Where to get more detail',
      '',
      'This summary is intended as a quick, readable overview. The accompanying `playwright-report/` HTML report contains detailed failure information, screenshots, and other debugging data when available.',
      '',
    ];

    await mkdir(path.dirname(this.reportPath), { recursive: true });
    await writeFile(this.reportPath, lines.join('\n'), 'utf8');
  }
}

function formatRunStatus(status: FullResult['status']): string {
  switch (status) {
    case 'passed':
      return 'Passed';
    case 'failed':
      return 'Failed';
    case 'timedout':
      return 'Timed out';
    case 'interrupted':
      return 'Interrupted';
  }
}

function formatTestStatus(status: TestResult['status']): string {
  switch (status) {
    case 'passed':
      return 'Passed';
    case 'failed':
      return 'Failed';
    case 'timedOut':
      return 'Timed out';
    case 'skipped':
      return 'Skipped';
    case 'interrupted':
      return 'Interrupted';
  }
}

function formatDuration(durationMs: number): string {
  if (durationMs < 1000) {
    return `${durationMs} ms`;
  }

  return `${(durationMs / 1000).toFixed(1)} s`;
}

function escapeMarkdown(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}
