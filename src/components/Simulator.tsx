import { choices, fields, guided, scenarios, type Field } from '../application/scenarios';
import type { Snapshot, Session } from '../application/session';
import { display, type Copy } from '../i18n/messages';
import { Icon } from './Icon';

export type View = { state: Snapshot; c: Copy };
export function Simulator({
  state,
  c,
  session,
  run,
}: { session: Session; run: () => void } & View) {
  const { draft, scenario, prepared, busy, attempt } = state;
  const locked = guided(scenario);
  const issues = attempt?.result?.httpStatus === 400 ? attempt.result.response.details : [];
  function fieldControl(field: Field) {
    const value = draft[field];
    const error = issues.some((i) => i.field === (field === 'key' ? 'Idempotency-Key' : field));
    const required = ['name', 'email', 'service'].includes(field);
    const props = {
      id: 'field-' + field,
      value,
      'aria-invalid': error,
      'aria-required': required,
      'aria-describedby': error ? 'error-' + field : undefined,
      disabled: locked,
    };
    function edit(v: string) {
      session.edit({ ...draft, [field]: v });
    }
    return (
      <div key={field} className={'field ' + field}>
        <label htmlFor={props.id}>
          {c[field]}
          {required && <span aria-label={c.required}> *</span>}
        </label>
        {field === 'budget' ? (
          <input
            {...props}
            type="number"
            step="any"
            placeholder={c.unknown}
            onChange={(e) => edit(e.target.value)}
          />
        ) : (
          <select {...props} onChange={(e) => edit(e.target.value)}>
            {Array.from(new Set([...choices[field], value])).map((option) => (
              <option key={option} value={option}>
                {option ? display(option, c) : c.none}
              </option>
            ))}
          </select>
        )}
        {error && (
          <small className="error" id={props['aria-describedby']}>
            {field === 'email' ? c.badEmail : field === 'key' ? c.badKey : c.badBudget}
          </small>
        )}
      </div>
    );
  }
  return (
    <form
      className="panel simulator"
      id="simulator"
      tabIndex={-1}
      onSubmit={(e) => {
        e.preventDefault();
        run();
      }}
      noValidate
      autoComplete="off"
    >
      <h2>
        <Icon name="lead" />
        {c.lead}
      </h2>
      <fieldset disabled={busy}>
        <div className="scenario">
          <label htmlFor="scenario">{c.scenario}</label>
          <div className="line">
            <select
              id="scenario"
              value={scenario}
              onChange={(e) => {
                const next = scenarios.find((s) => s === e.target.value);
                if (next) session.choose(next);
              }}
            >
              {scenarios.map((s) => (
                <option key={s} value={s}>
                  {c[s]}
                </option>
              ))}
            </select>
            <button
              type="button"
              title={c.reload}
              aria-label={c.reload}
              onClick={() => session.choose(scenario)}
            >
              <Icon name="replays" />
            </button>
          </div>
          <p aria-live="polite">
            {locked && <b>{prepared ? c.second : c.first} </b>}
            {state.edited ? c.custom : c[`${scenario}Help`]}
          </p>
        </div>
        <div className="fields">{fields.map(fieldControl)}</div>
        <button className="primary" type="submit">
          <Icon name={busy ? 'processing' : 'play'} />
          {busy ? c.busy : locked && !prepared ? c.prepare : c.run}
          <Icon name="arrow" />
        </button>
      </fieldset>
      <small>{c.privacy}</small>
    </form>
  );
}
