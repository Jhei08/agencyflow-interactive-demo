// Optional owner check. Playwright is installed separately inside the ignored tool directory.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { env } from 'node:process';

const requireTool = createRequire(
  new globalThis.URL('../.npm-cache/browser/package.json', import.meta.url),
);
const { chromium } = requireTool('playwright');
const out = 'test-results/phase4';
await mkdir(out, { recursive: true });
const assets = new Map([['/', await readFile('dist/index.html')]]);
for (const file of await readdir('dist/assets')) {
  assert.match(file, /^index-[\w-]+\.(css|js)$/);
  assets.set('/assets/' + file, await readFile('dist/assets/' + file));
}
assert.equal(assets.size, 3);
const channel = env.AGENCYFLOW_BROWSER || 'chrome';
assert(['chrome', 'msedge'].includes(channel));
const browser = await chromium.launch({ channel, headless: true, chromiumSandbox: true });
try {
  for (const width of [320, 375, 768, 1024, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(6000);
    const failures = [];
    const requested = new Set();
    page.on('pageerror', (error) => failures.push(error.message));
    await page.route('**/*', (route) => {
      const req = route.request();
      const url = new globalThis.URL(req.url());
      const body = assets.get(url.pathname);
      if (
        url.origin !== 'https://agencyflow.test' ||
        req.method() !== 'GET' ||
        !body ||
        url.search
      ) {
        failures.push('Unexpected request: ' + url.origin + url.pathname);
        return route.abort();
      }
      requested.add(url.pathname);
      return route.fulfill({
        body,
        contentType: url.pathname.endsWith('.js')
          ? 'text/javascript'
          : url.pathname.endsWith('.css')
            ? 'text/css'
            : 'text/html; charset=utf-8',
      });
    });
    await page.goto('https://agencyflow.test/');
    const scenario = page.locator('#scenario');
    await scenario.waitFor();
    const stats = () => page.locator('dd').allTextContents();
    assert.deepEqual(await stats(), ['0', '0', '0', '0', '0', '0']);
    async function capture(label) {
      await page.evaluate(() => globalThis.scrollTo(0, 0));
      const sizes = await page.evaluate(() => [
        globalThis.document.documentElement.scrollWidth,
        globalThis.document.documentElement.clientWidth,
      ]);
      assert(sizes[0] <= sizes[1], width + ' overflow at ' + label + ' ' + sizes.join('/'));
      await page.screenshot({
        path: out + '/' + width + '-' + label + '.png',
        fullPage: true,
        animations: 'disabled',
      });
    }
    async function send(code, count) {
      await page.locator('.primary').click();
      await page.waitForFunction(
        ({ code, count }) =>
          globalThis.document.querySelector('.result code')?.textContent === 'HTTP ' + code &&
          globalThis.document.querySelector('.processed dd')?.textContent === String(count),
        { code, count },
      );
    }
    await capture('en-start');
    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await page.waitForSelector('html[lang="es"]');
    assert.equal(await page.locator('h1').innerText(), 'Gestión de prospectos');
    await send(201, 1);
    await capture('es-created');
    assert.deepEqual(await stats(), ['1', '1', '1', '0', '0', '0']);
    await page.locator('summary').click();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await page.waitForSelector('html[lang="en"]');
    await scenario.selectOption('invalid');
    await send(400, 2);
    assert.equal(await page.locator('#field-email').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('.flow .skipped').count(), 6);
    await capture('en-invalid');
    let count = 2;
    for (const [value, status, detail] of [
      ['duplicate', 409, 'DUPLICATE_LEAD'],
      ['replay', 200, 'replayed'],
      ['conflict', 409, 'IDEMPOTENCY_CONFLICT'],
    ]) {
      await scenario.selectOption(value);
      await send(201, ++count);
      await send(status, ++count);
      assert((await page.locator('pre').textContent()).includes(detail));
      assert.equal(await page.locator('.flow li').nth(7).getAttribute('class'), 'skipped');
    }
    assert.deepEqual(await stats(), ['4', '4', '8', '1', '1', '2']);
    await page.getByRole('button', { name: 'Trace', exact: true }).click();
    assert((await page.locator('pre').textContent()).includes('skipped'));
    await capture('en-conflict');
    await page.locator('.records select').first().selectOption('low');
    assert.equal(await page.locator('tbody tr').count(), 0);
    await page.locator('.reset').click();
    await page.keyboard.press('Escape');
    assert.equal((await stats())[0], '4');
    await page.locator('.reset').click();
    await page.locator('dialog .danger').click();
    assert.deepEqual(await stats(), ['0', '0', '0', '0', '0', '0']);
    assert.equal(await page.evaluate(() => globalThis.document.activeElement?.id), 'scenario');
    assert.deepEqual(requested, new Set(assets.keys()));
    assert.deepEqual(failures, []);
    globalThis.console.log(width + 'px passed, ' + channel + ', assets ' + requested.size);
    await page.close();
  }
} finally {
  await browser.close();
}
