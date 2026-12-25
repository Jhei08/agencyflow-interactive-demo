import { useState } from 'react';
import type { Locale } from '../i18n/messages';
import { display } from '../i18n/messages';
import type { View } from './Simulator';
import { Icon } from './Icon';

export function Records({ state, c, locale }: View & { locale: Locale }) {
  const [selected, select] = useState<string>();
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');
  const rows = state.records.filter((row) => filter === 'all' || row.priority === filter).reverse();
  if (sort === 'highest') rows.sort((a, b) => b.score - a.score);
  const record = rows.find((r) => r.lead_id === selected);
  return (
    <section className="panel records" id="records" tabIndex={-1}>
      <div className="panelHeading">
        <h2>
          <Icon name="table" />
          {c.records} <span className="count">{state.records.length}</span>
        </h2>
        <div className="line">
          <select
            aria-label={c.priority}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {(['all', 'high', 'medium', 'low'] as const).map((v) => (
              <option key={v} value={v}>
                {c[v]}
              </option>
            ))}
          </select>
          <select aria-label={c.sort} value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">{c.newest}</option>
            <option value="highest">{c.highest}</option>
          </select>
        </div>
      </div>
      {rows.length ? (
        <div className="scroll" role="region" aria-label={c.records} tabIndex={0}>
          <table>
            <thead>
              <tr>
                {(
                  [
                    'name',
                    'company',
                    'service',
                    'scoreTitle',
                    'priority',
                    'identifier',
                    'date',
                  ] as const
                ).map((key) => (
                  <th scope="col" key={key}>
                    {c[key]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.lead_id}>
                  <td>
                    <button
                      aria-pressed={record === r}
                      onClick={() => select(record === r ? undefined : r.lead_id)}
                    >
                      {r.name}
                    </button>
                  </td>
                  <td>{r.company || '—'}</td>
                  <td>{display(r.service, c)}</td>
                  <td>{r.score}</td>
                  <td>
                    <b className={'pill ' + r.priority}>{c[r.priority]}</b>
                  </td>
                  <td>
                    <code>{r.lead_id}</code>
                  </td>
                  <td>
                    <time dateTime={r.created_at}>
                      {new Date(r.created_at).toLocaleString(locale)}
                    </time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p role="status">{state.records.length ? c.filtered : c.empty}</p>
      )}
      {record && (
        <div className="stageInfo" role="status">
          <h3>
            {record.name} · {record.email}
          </h3>
          <span>
            {record.company} · {record.service} · {c[record.priority]}
          </span>
          <blockquote>{record.message}</blockquote>
        </div>
      )}
    </section>
  );
}
