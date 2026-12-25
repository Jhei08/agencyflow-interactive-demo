// Measure a single synthetic creation in the compiled simulator, including visual playback.
export async function profile(page) {
  const cdp = await page.context().newCDPSession(page);
  const counts = { Paint: 0, Layout: 0, UpdateLayoutTree: 0, RasterTask: 0, TimerFire: 0 };
  cdp.on('Tracing.dataCollected', ({ value }) => {
    for (const e of value) if (Object.hasOwn(counts, e.name)) counts[e.name]++;
  });
  await page.evaluate(() => globalThis.document.fonts.ready);
  // Let navigation hover and focus transitions settle before measuring the workflow.
  await page.waitForFunction(() =>
    globalThis.document.getAnimations().every((a) => a.playState !== 'running'),
  );
  await cdp.send('Tracing.start', {
    categories: 'devtools.timeline,disabled-by-default-devtools.timeline.frame',
    transferMode: 'ReportEvents',
  });
  const sample = await page.evaluate(async () => {
    const d = globalThis.document;
    const active = () => d.getAnimations().filter((a) => a.playState === 'running').length;
    const idleBefore = active();
    const start = globalThis.performance.now();
    d.querySelector('#simulator .primary').click();
    let resultMs,
      peak = 0;
    while (globalThis.performance.now() - start < 5000) {
      await new Promise((resolve) => globalThis.requestAnimationFrame(resolve));
      if (!resultMs && d.querySelector('.result code'))
        resultMs = Math.round(globalThis.performance.now() - start);
      peak = Math.max(peak, active());
    }
    return {
      idleBefore,
      resultMs,
      peak,
      idleAfter: active(),
      status: d.querySelector('.result code')?.textContent,
    };
  });
  const done = new Promise((resolve) => cdp.once('Tracing.tracingComplete', resolve));
  await cdp.send('Tracing.end');
  await done;
  globalThis.console.log({ sample, counts });
  await cdp.detach();
  if (sample.status !== 'HTTP 201' || sample.idleAfter || sample.idleBefore)
    throw new Error('Unexpected workflow or idle state');
}
