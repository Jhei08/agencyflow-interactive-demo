import { useState } from 'react';
import type { View } from './Simulator';
import { Icon } from './Icon';
export function Inspector({ state, c, id = 'inspector' }: View & { id?: string }) {
  const [tab, select] = useState<'input' | 'output' | 'trace'>('output');
  const [feedback, setFeedback] = useState<'copy' | 'copied' | 'copyFailed'>('copy');
  const [copying, setCopying] = useState(false);
  const result = state.attempt?.result;
  const json = JSON.stringify(
    tab === 'input' ? state.attempt?.request : tab === 'trace' ? result?.trace : result?.response,
    null,
    2,
  );
  async function copy() {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(json);
      setFeedback('copied');
    } catch {
      setFeedback('copyFailed');
    } finally {
      setCopying(false);
    }
  }
  return (
    <section className="panel inspector" id="inspector" tabIndex={-1}>
      <div className="panelHeading">
        <h2>
          <Icon name="code" />
          {c.tech}
        </h2>
        {result && (
          <code>
            {c.simulated} HTTP {result.httpStatus}
          </code>
        )}
      </div>
      {state.attempt?.rejection ? (
        <>
          <p>HTTP 422 · {c.malformed}</p>
          <pre tabIndex={0}>{JSON.stringify(state.attempt.request, null, 2)}</pre>
        </>
      ) : !result ? (
        <p>{state.busy ? c.busy : state.attempt ? c.unavailable : c.emptyInspector}</p>
      ) : (
        <>
          <div className="controls">
            {(['input', 'output', 'trace'] as const).map((t) => (
              <button
                key={t}
                aria-pressed={tab === t}
                disabled={copying}
                onClick={() => {
                  select(t);
                  setFeedback('copy');
                }}
              >
                {c[t]}
              </button>
            ))}
            <button disabled={copying} onClick={copy}>
              <Icon name="duplicates" />
              <span aria-live="polite">{c[feedback]}</span>
            </button>
          </div>
          <pre key={tab} tabIndex={0} aria-label={c[tab]}>
            {json}
          </pre>
          <small>{c.memory}</small>
        </>
      )}
    </section>
  );
}
