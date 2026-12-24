import { TourLauncher } from './Tour';
import { Playground, History } from './Advanced';
import { useState, useRef, useEffect, useSyncExternalStore } from 'react';
import { messages, initialLocale, setDocumentLanguage, type Locale } from '../i18n/messages';
import { metrics, Session } from '../application/session';
import { Icon } from './Icon';
import { Simulator } from './Simulator';
import { Workflow, outcome } from './Workflow';
import { Records } from './Records';
import { Inspector } from './Inspector';

function clientAvailable() {
  return (
    typeof globalThis.crypto?.subtle !== 'undefined' &&
    typeof globalThis.crypto?.randomUUID === 'function'
  );
}
const noSubscription = () => () => {};
export function App() {
  const [motion, setMotion] = useState(true);
  const [locale, change] = useState<Locale>(initialLocale);
  const [session] = useState(() => new Session());
  const state = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot);
  const ready = useSyncExternalStore(noSubscription, clientAvailable, () => false);
  const c = messages[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const [resetCount, reset] = useState(0);
  useEffect(() => {
    setDocumentLanguage(document.documentElement, locale);
    document.title = 'AgencyFlow · ' + c.title;
  }, [locale, c.title]);
  useEffect(() => {
    if (state.attempt && !state.busy) status.current?.focus();
  }, [state.attempt, state.busy]);
  function clear() {
    if (state.busy) return;
    session.reset();
    reset((n) => n + 1);
    dialog.current?.close();
    document.getElementById('scenario')?.focus();
  }
  const totals = metrics(state);
  const result = state.attempt?.result;
  const api = state.attempt && 'raw' in state.attempt.request;
  return (
    <>
      <a href="#simulator" className="skip">
        {c.skip}
      </a>
      <header>
        <div className="wrap bar">
          <strong className="brand">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <path fill="currentColor" d="M1 29 15 5h8L9 29zm13 0 11-19 4 7-7 12zm12 0 5-8 4 8z" />
            </svg>
            Agency<span>Flow</span>
          </strong>
          <nav>
            <a href="#simulator">{c.simulator}</a>
            <a href="#records">{c.records}</a>
            <a href="#inspector">{c.inspector}</a>
          </nav>
          <div className="tools">
            <a
              href="https://youtu.be/rV6TRRlABXs"
              target="_blank"
              rel="noopener noreferrer"
              title={c.external}
            >
              <Icon name="play" size={15} />
              {c.video}
              <Icon name="external" size={14} />
            </a>
            <a
              href="https://github.com/Jhei08/agencyflow-lead-management"
              target="_blank"
              rel="noopener noreferrer"
              title={c.external}
            >
              <Icon name="code" />
              {c.repo}
              <Icon name="external" size={14} />
            </a>
            <div role="group" className="locale" aria-label={c.language}>
              {(['en', 'es'] as const).map((code) => (
                <button
                  key={code}
                  lang={code}
                  aria-pressed={locale === code}
                  onClick={() => change(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
      <main data-motion={motion} className="wrap" lang={locale}>
        <div className="notice">
          <i />
          {c.notice}
        </div>
        <div className="heading">
          <h1>{c.title}</h1>
          <button
            className="reset"
            disabled={state.busy || !state.processed}
            onClick={() => dialog.current?.showModal()}
          >
            <Icon name="replays" />
            {c.reset}
          </button>
        </div>
        <p className="intro">{c.intro}</p>
        {ready ? (
          <>
            <TourLauncher c={c} motion={motion} toggleMotion={() => setMotion(!motion)} />
            <dl aria-label={c.stats} className="stats">
              {(['stored', 'high', 'processed', 'duplicates', 'replays', 'errors'] as const).map(
                (key) => (
                  <div key={key} className={'stat ' + key}>
                    <dt>
                      <Icon name={key} size={17} />
                      {c[key]}
                    </dt>
                    <dd>{totals[key]}</dd>
                  </div>
                ),
              )}
            </dl>
            <div className="workbench">
              <Simulator
                state={api ? { ...state, attempt: null } : state}
                c={c}
                session={session}
                run={() => void session.run()}
              />
              <div className="result" tabIndex={-1} ref={status} role="status" aria-live="polite">
                {state.attempt ? (
                  <div
                    key={state.attempt.id + String(state.busy)}
                    data-code={result?.httpStatus ?? state.attempt.rejection}
                    className={
                      result?.response.status === 'error' || (!state.busy && !result) ? 'error' : ''
                    }
                  >
                    <Icon
                      name={
                        state.busy
                          ? 'processing'
                          : result?.httpStatus === 201
                            ? 'stored'
                            : result?.httpStatus === 200
                              ? 'replays'
                              : 'errors'
                      }
                    />
                    <strong>
                      {state.busy
                        ? c.busy
                        : result
                          ? outcome(result, c)
                          : state.attempt.rejection
                            ? c.malformed + ' · HTTP 422'
                            : c.unexpected}
                    </strong>
                    {result && (
                      <>
                        <code>HTTP {result.httpStatus}</code>
                        {result.response.status !== 'error' && (
                          <span>
                            {result.response.lead.score}/100 · {c[result.response.lead.priority]}
                          </span>
                        )}
                        {!api && state.prepared && result.httpStatus === 201 && (
                          <button onClick={() => void session.run()}>{c.nextRun}</button>
                        )}
                        <a href="#inspector">
                          {c.details} <Icon name="arrow" size={15} />
                        </a>
                      </>
                    )}
                  </div>
                ) : resetCount > 0 && state.processed === 0 ? (
                  <small>{c.cleared}</small>
                ) : null}
              </div>
              <Workflow state={state} c={c} />
            </div>
            <Playground key={'api-' + resetCount} session={session} state={state} c={c} />
            <Records key={resetCount} state={state} c={c} locale={locale} />
            <Inspector key={state.processed + '-' + Boolean(state.attempt)} state={state} c={c} />
            <History key={'history-' + resetCount} state={state} c={c} locale={locale} />
            <dialog ref={dialog} aria-labelledby="reset-title">
              <h2 id="reset-title">{c.reset}</h2>
              <p>{c.confirm}</p>
              <div className="line">
                <button onClick={() => dialog.current?.close()}>{c.cancel}</button>
                <button className="danger" disabled={state.busy} onClick={clear}>
                  {c.reset}
                </button>
              </div>
            </dialog>
          </>
        ) : (
          <p>{c.offline}</p>
        )}
      </main>
    </>
  );
}
