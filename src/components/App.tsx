import { TourLauncher, MotionToggle } from './Tour';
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
  const [space, setSpace] = useState<'home' | 'simulator' | 'lab'>('home');
  // Returning to the workspace must not replay a previously completed trace.
  const [baseline, setBaseline] = useState(0);
  const menu = useRef<HTMLDetailsElement>(null);
  const target = useRef<string | null>(null);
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
    setBaseline(0);
    reset((n) => n + 1);
    dialog.current?.close();
    document.getElementById(space === 'lab' ? 'content' : 'scenario')?.focus();
  }
  function navigate(next: typeof space, id = 'content') {
    if (menu.current) menu.current.open = false;
    if (next === space) {
      document.getElementById(id)?.focus();
      return;
    }
    target.current = id;
    setBaseline(state.processed);
    setSpace(next);
  }
  useEffect(() => {
    if (!target.current) return;
    const node = document.getElementById(target.current);
    node?.focus({ preventScroll: true });
    if (target.current === 'content') window.scrollTo(0, 0);
    else node?.scrollIntoView({ block: 'start' });
    target.current = null;
  }, [space]);
  const totals = metrics(state);
  const result = state.attempt?.result;
  const api = state.attempt && 'raw' in state.attempt.request;
  const feedback = (
    <div className="result" tabIndex={-1} ref={status} role="status" aria-live="polite">
      {state.attempt ? (
        <div
          key={state.attempt.id + String(state.busy)}
          data-code={result?.httpStatus ?? state.attempt.rejection}
          className={result?.response.status === 'error' || (!state.busy && !result) ? 'error' : ''}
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
              {space === 'simulator' && !api && state.prepared && result.httpStatus === 201 && (
                <button onClick={() => void session.run()}>{c.nextRun}</button>
              )}
              <button className="detailsLink" onClick={() => navigate('lab', 'inspector')}>
                {c.details} <Icon name="arrow" size={15} />
              </button>
            </>
          )}
        </div>
      ) : resetCount > 0 && state.processed === 0 ? (
        <small>{c.cleared}</small>
      ) : null}
    </div>
  );
  return (
    <>
      <a href="#content" className="skip">
        {c.jump}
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
            {(['home', 'simulator', 'lab'] as const).map((page) => (
              <button
                key={page}
                data-space={page}
                aria-current={space === page ? 'page' : undefined}
                onClick={() => navigate(page)}
              >
                {c[page]}
              </button>
            ))}
          </nav>
          <div className="tools">
            <details
              ref={menu}
              className="resources"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.currentTarget.open = false;
                  e.currentTarget.querySelector('summary')?.focus();
                }
              }}
            >
              <summary aria-label={c.resources}>•••</summary>
              <div>
                <a
                  href="https://youtu.be/o1-6I7-BwiA"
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
                <MotionToggle c={c} motion={motion} toggleMotion={() => setMotion(!motion)} />
              </div>
            </details>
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
      <main id="content" tabIndex={-1} data-motion={motion} className="wrap" lang={locale}>
        <div className="notice">
          <i />
          {c.notice}
        </div>
        <div className="heading">
          <h1>{space === 'home' ? c.title : c[space]}</h1>
          <button
            className="reset"
            hidden={space === 'home' || !ready}
            disabled={state.busy || !state.processed}
            onClick={() => dialog.current?.showModal()}
          >
            <Icon name="replays" />
            {c.reset}
          </button>
        </div>
        {space === 'simulator' && <p className="intro">{c.intro}</p>}
        {ready ? (
          <>
            {space === 'home' && (
              <div className="hero">
                <div>
                  <h2>{c.promise}</h2>
                  <p>{c.benefit}</p>
                  <TourLauncher
                    c={c}
                    motion={motion}
                    toggleMotion={() => setMotion(!motion)}
                    explore={() => navigate('simulator')}
                  />
                </div>
                <ol aria-label={c.stepsTitle}>
                  {(['validation', 'scoring', 'deduplication'] as const).map((icon, i) => (
                    <li key={icon}>
                      <Icon name={icon} size={26} />
                      {[c.checkContact, c.rankLead, c.singleLead][i]}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div hidden={space !== 'simulator'} data-static={baseline === state.processed}>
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
                {space === 'simulator' && feedback}
                <Workflow state={state} c={c} />
              </div>

              <Records key={resetCount} state={state} c={c} locale={locale} />
            </div>
            <div hidden={space !== 'lab'}>
              <Playground key={'api-' + resetCount} session={session} state={state} c={c} />
              {space === 'lab' && feedback}
              <Inspector key={state.processed + '-' + Boolean(state.attempt)} state={state} c={c} />
              <History key={'history-' + resetCount} state={state} c={c} locale={locale} />
            </div>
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
