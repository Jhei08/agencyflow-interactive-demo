import { useState } from 'react';
import { bodyLimit, keyLimit, failures, withinLimits, type Submission } from '../application/http';
import {
  historyLimit,
  stages,
  stageStatus,
  type Session,
  type Snapshot,
} from '../application/session';
import { example, toRequest } from '../application/scenarios';
import type { Locale } from '../i18n/messages';
import type { View } from './Simulator';

const examples = ['qualified', 'invalid', 'malformed'] as const;
function sample(name: (typeof examples)[number]): Submission {
  return {
    raw:
      name === 'malformed'
        ? '{"name":'
        : JSON.stringify(
            toRequest({
              ...example(name, 1),
              ...(name === 'qualified' ? { email: 'api@example.com' } : {}),
            }).body,
            null,
            2,
          ),
    key: 'api-demo',
    failure: 'none',
  };
}
export function Playground({ state, c, session }: View & { session: Session }) {
  const [name, choose] = useState<(typeof examples)[number]>('qualified');
  const [input, set] = useState(() => sample(name));
  const allowed = withinLimits(input);
  return (
    <form
      id="api"
      className="panel advanced"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        void session.run(input);
      }}
    >
      <h2>{c.playground}</h2>
      <p>
        {c.notice} · {c.privacy}
      </p>
      <fieldset disabled={state.busy}>
        <div className="line">
          <label>
            {c.scenario}
            <select
              value={name}
              onChange={(e) => {
                const next = examples.find((x) => x === e.target.value);
                if (next) {
                  choose(next);
                  set(sample(next));
                }
              }}
            >
              {examples.map((x) => (
                <option key={x} value={x}>
                  {c[x]}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => set(sample(name))}>
            {c.restoreExample}
          </button>
        </div>
        <label>
          JSON ({input.raw.length}/{bodyLimit})
          <textarea
            rows={9}
            maxLength={bodyLimit + 1}
            spellCheck={false}
            value={input.raw}
            aria-invalid={input.raw.length > bodyLimit}
            onChange={(e) => set({ ...input, raw: e.target.value })}
          />
        </label>
        <div className="line">
          <label>
            {c.key} ({input.key.length}/{keyLimit})
            <input
              maxLength={keyLimit + 1}
              value={input.key}
              aria-invalid={input.key.length > keyLimit}
              onChange={(e) => set({ ...input, key: e.target.value })}
            />
          </label>
          <label>
            {c.fault}
            <select
              value={input.failure}
              onChange={(e) => {
                const failure = failures.find((x) => x === e.target.value);
                if (failure) set({ ...input, failure });
              }}
            >
              {failures.map((x) => (
                <option key={x} value={x}>
                  {x === 'none' ? c.normal : c[x]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!allowed && <p role="alert">{c.limit}</p>}
        <button className="primary" disabled={!allowed}>
          {state.busy ? c.busy : c.run}
        </button>
      </fieldset>
    </form>
  );
}
type Entry = Snapshot['history'][number];
function category({ result, rejection }: Entry) {
  const response = result?.response;
  return response
    ? response.status === 'error'
      ? response.error_code
      : response.status
    : rejection
      ? 'malformed'
      : 'unexpected';
}
export function History({ state, c, locale }: View & { locale: Locale }) {
  const [filter, selectFilter] = useState('');
  const [id, select] = useState(0);
  const options = [...new Set(state.history.map(category))];
  const active = options.find((x) => x === filter);
  const entries = state.history.filter((x) => !active || category(x) === active);
  const entry = entries.find((x) => x.id === id) ?? entries[0];
  const result = entry?.result;
  return (
    <section id="history" className="panel advanced">
      <h2>{c.history}</h2>
      <small>
        {c.latest} · {state.history.length}/{historyLimit}
      </small>
      <div className="line">
        <label>
          {c.filterResult}
          <select
            value={active ?? ''}
            onChange={(e) => {
              selectFilter(e.target.value);
              select(0);
            }}
          >
            <option value="">{c.anyResult}</option>
            {options.map((x) => (
              <option key={x} value={x}>
                {c[x]}
              </option>
            ))}
          </select>
        </label>
        {entry && (
          <label>
            {c.selectRun}
            <select value={entry.id} onChange={(e) => select(Number(e.target.value))}>
              {entries.map((x) => (
                <option key={x.id} value={x.id}>
                  #{x.id} · {c[category(x)]} · {new Date(x.date).toLocaleString(locale)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {entry ? (
        <article>
          <strong>
            #{entry.id} · {c[category(entry)]}{' '}
            {result || entry.rejection ? ' · HTTP ' + (result?.httpStatus ?? entry.rejection) : ''}
          </strong>
          <h3>{c.input}</h3>
          <pre tabIndex={0}>{JSON.stringify(entry.request, null, 2)}</pre>
          {result && (
            <>
              <h3>{c.output}</h3>
              <pre tabIndex={0}>{JSON.stringify(result.response, null, 2)}</pre>
            </>
          )}
          <h3>{c.trace}</h3>
          <ol>
            {stages.map((stage) => (
              <li key={stage}>
                {c[stage]} · {c[stageStatus(stage, { ...state, busy: false, attempt: entry })]}
              </li>
            ))}
          </ol>
          {result && 'breakdown' in result && result.breakdown && (
            <>
              <h3>{c.scoreTitle}</h3>
              <pre tabIndex={0}>{JSON.stringify(result.breakdown, null, 2)}</pre>
            </>
          )}
        </article>
      ) : (
        <p>{c.emptyHistory}</p>
      )}
    </section>
  );
}
