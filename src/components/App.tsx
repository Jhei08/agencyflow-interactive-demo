import { useState } from 'react';
import { initialLocale, messages, type Locale } from '../i18n/messages';

export function App() {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const copy = messages[locale];

  return (
    <main lang={locale}>
      <header>
        <strong>AgencyFlow</strong>
        <div role="group" aria-label={copy.language}>
          {(['en', 'es'] as const).map((code) => (
            <button key={code} aria-pressed={locale === code} onClick={() => setLocale(code)}>
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </header>
      <section aria-live="polite">
        <strong className="notice">{copy.notice}</strong>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
        <small>{copy.stage}</small>
      </section>
    </main>
  );
}
