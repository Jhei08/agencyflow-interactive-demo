import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { App } from '../../src/components/App';

it('renders the simulation disclosure before the title and collects no input', () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toMatch(/Simulation only · Synthetic data.*<h1>Lead management<\/h1>/);
  expect(html).toContain('aria-pressed="true">EN');
  expect(html).not.toMatch(/<(form|input|textarea)\b/);
});
