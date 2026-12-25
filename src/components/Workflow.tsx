import { useRef, useState, type CSSProperties } from 'react';
import { stages, stageStatus, type Stage } from '../application/session';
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
      <div className="scoreBody" data-scored={!!scored}>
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
  const [selected, select] = useState<Stage>();
  const flow = useRef<HTMLOListElement>(null);
  const path = motionPath(state);

  function inspect(stage: Stage) {
    // Direct interaction takes precedence over the illustrative trace.
    flow.current?.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    select(selected === stage ? undefined : stage);
  }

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
        <ol ref={flow} className="flow" key={state.processed}>
          {stages.map((stage) => {
            const status = stageStatus(stage, state);
            return (
              <li
                key={stage}
                className={status}
                style={{ '--step': path.indexOf(stage) } as CSSProperties}
              >
                <button
                  className="stageButton"
                  aria-expanded={selected === stage}
                  aria-label={c[stage] + ' · ' + c[status]}
                  onClick={() => inspect(stage)}
                />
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
        <small>
          {c.traceNote} {c.inspectStage}
        </small>
        {selected && <StageDetails state={state} c={c} stage={selected} />}
      </section>
      {!diagramOnly && <Score key={state.processed} state={state} c={c} />}
    </div>
  );
}

export function motionPath(state: View['state']) {
  return stages.filter((stage) => {
    const status = stageStatus(stage, state);
    return status === 'completed' || status === 'failed';
  });
}

export function StageDetails({ state, c, stage }: View & { stage: Stage }) {
  const status = stageStatus(stage, state);
  const attempt = state.attempt;
  const result = attempt?.result;
  const failed = stages
    .slice(0, stages.indexOf(stage))
    .find((s) => stageStatus(s, state) === 'failed');
  const request = attempt?.request;
  const key = request && ('raw' in request ? request.key : request.idempotencyKey);
  const response = result?.response;
  const row = state.records.find((r) => r.request_id === response?.request_id);
  const input =
    stage === 'receive' || (stage === 'validation' && !attempt?.rejection)
      ? request
      : stage === 'idempotency'
        ? key || undefined
        : undefined;
  const output =
    stage === 'response'
      ? result
        ? { httpStatus: result.httpStatus, response }
        : attempt?.rejection
      : stage === 'scoring' && result && 'breakdown' in result
        ? result.breakdown
        : stage === 'fingerprint'
          ? row?.payload_hash
          : stage === 'storage'
            ? row
            : stage === 'validation' && result?.httpStatus === 400
              ? result.response.details
              : undefined;
  const reason = attempt?.rejection ? c.malformed : result ? outcome(result, c) : c.unavailable;
  return (
    <section className="stageInfo" aria-label={c.stageInfo}>
      <h3>
        {c[stage]} · {c[status]}
      </h3>
      <p>{c[`${stage}Purpose`]}</p>
      {status === 'failed' && <p className="error">{reason}</p>}
      {status === 'skipped' && (
        <p>
          {failed
            ? c.stopped + ' ' + c[failed] + ' · ' + reason
            : stage === 'idempotency' && !key
              ? c.noKey
              : result?.httpStatus === 200
                ? c.replayed
                : c.whySkip}
        </p>
      )}
      {(
        [
          [c.input, input],
          [c.output, output],
        ] as const
      ).map(([label, value]) => (
        <div key={label}>
          <b>{label}</b>
          {value === undefined ? (
            <p>{c.missing}</p>
          ) : (
            <pre tabIndex={0}>{JSON.stringify(value, null, 2)}</pre>
          )}
        </div>
      ))}
    </section>
  );
}
