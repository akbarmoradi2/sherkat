#!/usr/bin/env node
/**
 * Lighthouse audit for the static site.
 *
 * Requires the site to be served first:
 *   npm run serve          # terminal 1
 *   npm run lighthouse     # terminal 2
 *
 * Uses the bundled @sparticuz/chromium binary when no CHROME_PATH is set.
 * Performance is reported but not gated: CI containers render on CPU
 * (SwiftShader), which skews load metrics. Accessibility, best-practices
 * and SEO are gated.
 */
import fs from 'node:fs';
import process from 'node:process';

const URL_ = process.env.LH_URL || 'http://localhost:8080/';
const GATE = {
  accessibility: 0.9,
  'best-practices': 0.9,
  seo: 0.9,
};

async function resolveChrome() {
  if (process.env.CHROME_PATH) return;
  try {
    const { default: chromium } = await import('@sparticuz/chromium');
    process.env.CHROME_PATH = await chromium.executablePath();
  } catch {
    // fall back to chrome-launcher's own discovery (system Chrome)
  }
  // NSS/runtime libs extracted for the bundled binary, if present
  const libDir = '/tmp/al2023libs/lib';
  if (fs.existsSync(libDir)) {
    process.env.LD_LIBRARY_PATH = process.env.LD_LIBRARY_PATH
      ? `${libDir}:${process.env.LD_LIBRARY_PATH}`
      : libDir;
  }
}

async function main() {
  await resolveChrome();

  const [{ default: lighthouse }, chromeLauncher] = await Promise.all([
    import('lighthouse'),
    import('chrome-launcher'),
  ]);

  const chrome = await chromeLauncher.launch({
    chromeFlags: [
      '--headless=new',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader',
      '--hide-scrollbars',
    ],
  });

  try {
    const result = await lighthouse(URL_, {
      port: chrome.port,
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      logLevel: 'error',
    });
    const { categories } = result.lhr;

    console.log(`\nLighthouse — ${URL_}\n`);
    const rows = Object.entries(categories).map(([id, cat]) => ({
      category: id,
      score: cat.score ?? 0,
    }));
    for (const { category, score } of rows) {
      const gate = GATE[category];
      const mark = gate === undefined ? '  (reported)' : score >= gate ? '  ok' : '  FAIL';
      console.log(`  ${category.padEnd(16)} ${String(Math.round(score * 100)).padStart(4)}${mark}`);
    }

    const failed = rows.filter(({ category, score }) => GATE[category] !== undefined && score < GATE[category]);
    if (failed.length) {
      console.error(`\nLighthouse: ${failed.length} categor${failed.length === 1 ? 'y' : 'ies'} below threshold.`);
      process.exitCode = 1;
    } else {
      console.log('\nLighthouse: all gated categories passed.');
    }

    const dir = 'tests/artifacts';
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/lighthouse-report.json`, typeof result.report === 'string' ? result.report : JSON.stringify(result.lhr, null, 2));
    console.log(`Report: ${dir}/lighthouse-report.json`);
  } finally {
    await chrome.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
