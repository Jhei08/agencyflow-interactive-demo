import { it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { History, Playground } from '../../src/components/Advanced';
import { Session } from '../../src/application/session';
import { messages } from '../../src/i18n/messages';

it.each(['en', 'es'] as const)('renders safe history and editor in %s', async (locale) => {
  const session = new Session();
  const c = messages[locale];
  await session.run({
    raw: '{"name":"<script>alert(1)</script>","email":"test@example.com","service":"CRM"}',
    key: '',
    failure: 'none',
  });
  const state = session.snapshot();
  const html = renderToStaticMarkup(
    <>
      <Playground session={session} state={state} c={c} />
      <History state={state} c={c} locale={locale} />
    </>,
  );
  expect(html).toContain(c.notice);
  expect(html).toContain(locale === 'es' ? 'Seleccionar ejecución' : 'Select execution');
  expect(html).toContain('HTTP 201');
  expect(html).toContain('&lt;script&gt;');
  expect(html).not.toContain('<script>');
  expect(html).toContain(c.scoreTitle);
});
it('locks even a pre-domain rejection until completion', async () => {
  const session = new Session();
  const pending = session.run({ raw: '{', key: '', failure: 'none' });
  expect(await session.run()).toBe(false);
  await pending;
  expect(session.snapshot().processed).toBe(1);
});
