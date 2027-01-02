// Headless run of the in-app checks. Usage: node tools/run-checks.js [viewportWidth]
// Requires Playwright with Chromium available (require('playwright')). The page is served over http (tools/serve.js),
// since it reads its reference workbook from reference/ and its studies from studies/ beside it.
const path = require('path');
const { chromium } = require('playwright');
const { serve } = require('./serve');

(async () => {
  const width = Number(process.argv[2] || 375);
  const srv = await serve(path.resolve(__dirname, '..'));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(srv.url + 'index.html');
  await page.evaluate(() => BOOT);   // the studies are read and the start screen drawn
  const results = await page.evaluate(() => { loadPreset(EXAMPLES[0].id); hideToast(); return runChecks(); });   // with a project open: some checks look at its tabs
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}  ->  ${r.detail}`);
  if (errors.length) console.log('Page errors:\n' + errors.join('\n'));
  await browser.close(); await srv.close();
  const failed = results.filter((r) => !r.ok).length + errors.length;
  console.log(`\n${results.length - results.filter((r) => !r.ok).length}/${results.length} checks pass at ${width}px`);
  process.exit(failed ? 1 : 0);
})();
