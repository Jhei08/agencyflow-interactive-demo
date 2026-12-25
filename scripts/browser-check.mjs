import { profile } from './profile.mjs';
// Optional owner check. Playwright is installed separately inside the ignored tool directory.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { env } from 'node:process';

const requireTool = createRequire(
  new globalThis.URL('../.npm-cache/browser/package.json', import.meta.url),
);
const { chromium } = requireTool('playwright');
const channel = env.AGENCYFLOW_BROWSER || 'chrome';
assert(['chrome', 'msedge'].includes(channel));
const out = 'test-results/release-' + channel;
const base = '/agencyflow-interactive-demo/';
const site = 'https://agencyflow.test' + base;
await mkdir(out, { recursive: true });
const assets = new Map([['/', await readFile('dist/index.html')]]);
for (const file of await readdir('dist/assets')) {
  assert.match(file, /^index-[\w-]+\.(css|js)$/);
  assets.set('/assets/' + file, await readFile('dist/assets/' + file));
}
assert.equal(assets.size, 3);
for (const font of ['InterVariable', 'ManropeVariable', 'JetBrainsMono-Regular']) {
  const file = '/fonts/' + font + '.woff2';
  assets.set(file, await readFile('dist' + file));
}
const browser = await chromium.launch({ channel, headless: true, chromiumSandbox: true });
try {
  for (const width of env.PROFILE ? [1440] : [1440, 1920, 320, 375, 768, 1024]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 1920 ? 1080 : 900 },
      reducedMotion: env.PROFILE ? 'no-preference' : 'reduce',
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(6000);
    const failures = [];
    const requested = new Set();
    page.on('pageerror', (error) => failures.push(error.message));
    await page.route('**/*', (route) => {
      const req = route.request();
      const url = new globalThis.URL(req.url());
      const path = url.pathname.slice(base.length - 1);
      const body = assets.get(path);
      if (
        url.origin !== 'https://agencyflow.test' ||
        !url.pathname.startsWith(base) ||
        req.method() !== 'GET' ||
        !body ||
        url.search
      ) {
        failures.push('Unexpected request: ' + url.origin + url.pathname);
        return route.abort();
      }
      requested.add(path);
      return route.fulfill({
        body,
        contentType: url.pathname.endsWith('.woff2')
          ? 'font/woff2'
          : url.pathname.endsWith('.js')
            ? 'text/javascript'
            : url.pathname.endsWith('.css')
              ? 'text/css'
              : 'text/html; charset=utf-8',
      });
    });
    await page.goto(site);
    const scenario = page.locator('#scenario');
    const go = async (name) => {
      await page.locator('[data-space="' + name + '"]').click();
      await page.waitForSelector('[data-space="' + name + '"][aria-current=page]');
      assert.equal(await page.evaluate(() => globalThis.document.activeElement.id), 'content');
    };
    await page.locator('.hero').waitFor();
    await page.evaluate(() => globalThis.document.fonts.ready);
    assert.equal(
      await page.evaluate(
        () =>
          globalThis.document.fonts.check('700 24px Manrope') &&
          globalThis.document.fonts.check('400 16px Inter'),
      ),
      true,
    );

    if (env.PROFILE) {
      await go('simulator');
      await profile(page);
      continue;
    }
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
      await page.locator('#simulator .primary').click();
      await page.waitForFunction(
        ({ code, count }) =>
          globalThis.document.querySelector('.result code')?.textContent === 'HTTP ' + code &&
          globalThis.document.querySelector('.processed dd')?.textContent === String(count),
        { code, count },
      );
    }
    await capture('en-start');
    assert(!requested.has('/fonts/JetBrainsMono-Regular.woff2'));
    const resources = page.locator('.resources summary');
    await resources.focus();
    await page.keyboard.press('Enter');
    await page.locator('.resources a').first().waitFor();
    await page.keyboard.press('Escape');
    assert(await resources.evaluate((el) => el === globalThis.document.activeElement));
    await page.getByRole('button', { name: 'ES', exact: true }).click();
    await page.waitForSelector('html[lang="es"]');
    assert.equal(await page.locator('h1').innerText(), 'Gestión de prospectos');
    await capture('es-home');
    await page.locator('.explore').click();
    await scenario.waitFor();
    if (width === 1440) await page.emulateMedia({ reducedMotion: 'no-preference' });
    await send(201, 1);
    if (width === 1440) {
      await page.waitForFunction(() =>
        globalThis.document
          .querySelector('.flow')
          .getAnimations({ subtree: true })
          .some((a) => a.animationName === 'visit'),
      );
      await page.screenshot({ path: out + '/1440-workflow-running.png' });
      await go('lab');
      assert.equal(
        await page.locator('.flow').evaluate((el) => el.getAnimations({ subtree: true }).length),
        0,
      );
      await go('simulator');
      assert.equal(
        await page.locator('.flow').evaluate((el) => el.getAnimations({ subtree: true }).length),
        0,
      );
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    await capture('es-created');
    await page.locator('.detailsLink').click();
    await page.waitForSelector('#inspector:focus');
    await go('simulator');

    await go('home');
    const tour = page.locator('.tour');
    const launch = page.locator('.launch .startTour');
    await launch.click();
    await tour.locator('.story').waitFor();
    assert.equal(
      await tour.locator('.story').evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    );
    await tour.locator('.tourBar button').first().click();
    if (width === 1920) {
      const full = tour.locator('.tourBar button').nth(1);
      await full.click();
      await page.waitForFunction(() => !!globalThis.document.fullscreenElement);
      await full.click();
      await page.waitForFunction(() => !globalThis.document.fullscreenElement);
    }
    await page.keyboard.press('ArrowRight');
    await tour.locator('.compare').waitFor();
    assert.equal(await page.locator('#inspector').count(), 1);
    assert.equal(await tour.locator('#tour-inspector').count(), 1);
    await tour.locator('.evidence > button').click();
    await tour.locator('p').filter({ hasText: 'HTTP 400' }).waitFor();
    await tour.locator('.transport button').last().click();
    await tour.locator('.letter').waitFor();
    for (let i = 0; i < 5; i++) {
      await tour.locator('.steps button').nth(i).click();
      assert.equal(await tour.locator('[aria-current=step]').innerText(), String(i + 1));
      if (i === 3) {
        await tour.locator('.choices button').nth(2).click();
        await tour.getByText('HTTP 409', { exact: true }).waitFor();
      }
      if (i === 4) {
        await tour.locator('.stageButton').nth(2).click();
        await tour.locator('.stageInfo pre').waitFor();
        await tour.locator('.stageButton').nth(2).click();
      }
      const sizes = await tour.evaluate((el) => [
        el.scrollWidth - el.clientWidth,
        el.scrollHeight - el.clientHeight,
      ]);
      assert(sizes[0] <= 1, width + ' scene ' + i + ' overflow ' + sizes);
      if (width === 1920) assert(sizes[1] <= 1, 'studio overflow ' + sizes);
      await tour.evaluate((el) => el.scrollTo(0, 0));
      await page.screenshot({ path: out + '/' + width + '-scene-' + i + '.png' });
    }
    if (width === 1440) {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await tour.locator('.steps button').nth(2).click();
      assert(
        (await tour
          .locator('.story')
          .evaluate((el) => el.getAnimations({ subtree: true }).length)) > 0,
      );
      await tour.locator('.motionControl').click();
      assert.equal(
        await tour.locator('.story').evaluate((el) => el.getAnimations({ subtree: true }).length),
        0,
      );
      await tour.locator('.transport select').selectOption('2');
      await tour.locator('.transport button').nth(2).click();
      await tour.locator('.choices').waitFor({ timeout: 8500 });
      await tour.locator('.transport button').nth(2).click();
      await page.emulateMedia({ reducedMotion: 'reduce' });
    }
    await page.keyboard.press('Escape');
    await page.waitForSelector('.tour:not(.studio)');
    await page.keyboard.press('Escape');
    await tour.waitFor({ state: 'detached' });
    assert(await launch.evaluate((el) => el === globalThis.document.activeElement));

    assert.deepEqual(await stats(), ['1', '1', '1', '0', '0', '0']);
    await go('simulator');
    await page.locator('.records tbody button').click();
    await page.locator('.records .stageInfo').waitFor();
    await page.locator('.records tbody button').click();
    await page.locator('.score summary').click();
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
      assert((await page.locator('#inspector pre').textContent()).includes(detail));
      assert.equal(await page.locator('.flow li').nth(7).getAttribute('class'), 'skipped');
    }
    assert.deepEqual(await stats(), ['4', '4', '8', '1', '1', '2']);
    await go('lab');
    await page.getByRole('button', { name: 'Trace', exact: true }).click();
    assert((await page.locator('#inspector pre').textContent()).includes('skipped'));
    await capture('en-conflict');
    const raw = page.locator('#api textarea');
    await raw.fill('{');
    await page.locator('#api .primary').click();
    await page
      .locator('#inspector')
      .getByText(/HTTP 422/)
      .waitFor();
    await go('simulator');
    await go('lab');
    assert.equal(await raw.inputValue(), '{');
    await page.locator('#api button[type=button]').click();
    await page.locator('#api select').last().selectOption('storage');
    await page.locator('#api .primary').click();
    await page.locator('#inspector pre').filter({ hasText: 'STORAGE_ERROR' }).waitFor();
    await capture('lab');
    await go('simulator');
    await page.locator('.records select').first().selectOption('low');
    assert.equal(await page.locator('tbody tr').count(), 0);
    await page.locator('.reset').click();
    await page.keyboard.press('Escape');
    assert.equal((await stats())[0], '4');
    await page.locator('.reset').click();
    await page.locator('dialog .danger').click();
    assert.deepEqual(await stats(), ['0', '0', '0', '0', '0', '0']);
    assert.equal(await page.evaluate(() => globalThis.document.activeElement?.id), 'scenario');
    if (width === 1440) {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      // The tour's manual suppression survives session reset.
      assert.equal(await page.locator('main').getAttribute('data-motion'), 'false');
      await resources.click();
      await page.locator('.resources .motionControl').click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('main').getAttribute('data-motion'), 'true');
      await send(201, 1);
      await page.waitForFunction(() =>
        globalThis.document
          .querySelector('.flow')
          .getAnimations({ subtree: true })
          .some((a) => a.animationName === 'visit'),
      );
      await page.locator('.reset').click();
      await page.locator('dialog .danger').click();
      assert.deepEqual(
        await page
          .locator('.flow')
          .evaluate((el) =>
            el.getAnimations({ subtree: true }).map((a) => a.animationName ?? a.transitionProperty),
          ),
        [],
      );
    }
    // Reload with live session data and prove the static entry point clears it.
    await page.locator('#scenario').selectOption('qualified');
    await page.locator('#simulator .primary').click();
    await page.locator('.result code').waitFor();
    assert.equal((await stats())[0], '1');
    await page.reload();
    await page.locator('.hero').waitFor();
    assert.equal(page.url(), site);
    assert.deepEqual(await stats(), ['0', '0', '0', '0', '0', '0']);
    assert.deepEqual(
      await page
        .locator('.resources a')
        .evaluateAll((links) => links.map((a) => [a.href, a.target, a.rel])),
      [
        ['https://youtu.be/rV6TRRlABXs', '_blank', 'noopener noreferrer'],
        ['https://github.com/Jhei08/agencyflow-lead-management', '_blank', 'noopener noreferrer'],
      ],
    );
    assert.deepEqual(requested, new Set(assets.keys()));
    assert.deepEqual(failures, []);
    globalThis.console.log(width + 'px passed, ' + channel + ', assets ' + requested.size);
    await page.close();
  }
} finally {
  await browser.close();
}
