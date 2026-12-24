import { stages, stageStatus } from '../application/session';
import { rules } from '../domain/scoring';
import type { SimulationResult } from '../application/contracts';
import type { Copy } from '../i18n/messages';
import { Icon } from './Icon';
import type { View } from './Simulator';

export function outcome(result: SimulationResult, c: Copy) {
  const r = result.response;
  return r.status === 'error' ? c[r.error_code] : c[r.status];
}
export function Score({ state, c }: View) {
  const result = state.attempt?.result;
  const scored = result && 'breakdown' in result ? result.breakdown : undefined;
  const lead = result && result.response.status !== 'error' ? result.response.lead : null;
  return (
    <section className="panel score">
      <h2>
        <Icon name="score" />
        {c.scoreTitle}
      </h2>
      <div className="scoreBody">
        <div className="dial">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" />
            <circle
              cx="60"
              cy="60"
              r="52"
              pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={100 - (lead?.score ?? 0)}
            />
          </svg>
          <strong>{lead?.score ?? '—'}</strong>
          <small>/ 100</small>
        </div>
        <div className="factors">
          {(['budget', 'company', 'message', 'source'] as const).map((f) => (
            <div key={f}>
              <span>{c[f]}</span>
              <strong>
                {scored ? '+' + scored[f] : '—'} {c.points}
              </strong>
            </div>
          ))}
        </div>
        {lead && <b className={'pill ' + lead.priority}>{c[lead.priority]}</b>}
      </div>
      <p>{lead ? c.explain : scored ? c.candidate : c.noScore}</p>
      <details>
        <summary>{c.scoringRules}</summary>
        <p>{c.tier}</p>
        <ul>
          {rules.budget.map(({ minimum, points }) => (
            <li key={minimum}>
              {c.budget} ≥ {minimum} · +{points}
            </li>
          ))}
          <li>
            {c.company} ({c.present}) · +{rules.company}
          </li>
          <li>
            {c.message} ≥ {rules.messageLength} {c.units} · +{rules.message}
          </li>
          <li>
            {c.source} ({c.present}) · +{rules.source}
          </li>
          <li>
            {c.high} ≥ {rules.high} · {c.medium} ≥ {rules.medium} · {c.low} &lt; {rules.medium}
          </li>
        </ul>
      </details>
    </section>
  );
}

export function Workflow({ state, c, diagramOnly = false }: View & { diagramOnly?: boolean }) {
  const { attempt, busy } = state;
  const result = attempt?.result;
  return (
    <div className="visuals">
      <section className="panel workflow">
        <div className="panelHeading">
          <h2>
            <Icon name="workflow" />
            {c.workflow}
          </h2>
          <span
            className={
              'pill ' +
              (result?.response.status === 'error' || (attempt && !busy && !result) ? 'warn' : '')
            }
          >
            {result
              ? 'HTTP ' + result.httpStatus
              : attempt?.rejection
                ? 'HTTP 422'
                : busy
                  ? c.processing
                  : attempt
                    ? c.failed
                    : c.ready}
          </span>
        </div>
        <ol className="flow" key={state.processed}>
          {stages.map((stage, i) => {
            const status = stageStatus(stage, state);
            return (
              <li key={stage} className={status} style={{ animationDelay: i * 55 + 'ms' }}>
                <span className="node">
                  <Icon name={stage} size={20} />
                </span>
                <span>{c[stage]}</span>
                <small>
                  <Icon name={status} size={13} />
                  {c[status]}
                </small>
              </li>
            );
          })}
        </ol>
        <small>{c.traceNote}</small>
      </section>
      {!diagramOnly && <Score key={state.processed} state={state} c={c} />}
    </div>
  );
}
