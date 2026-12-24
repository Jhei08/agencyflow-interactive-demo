import { useEffect, useRef, useState } from 'react';
import {
  inquiry,
  prepareTour,
  scenes,
  scheduleScene,
  sceneDuration,
  type Scene,
  type Tour,
} from '../application/tour';
import { display, type Copy } from '../i18n/messages';
import { Icon } from './Icon';
import { Inspector } from './Inspector';
import { Score, Workflow, outcome } from './Workflow';
import '../styles/tour.css';

type Labels = { c: Copy };
type Motion = { motion: boolean; toggleMotion: () => void };
function MotionToggle({ motion, toggleMotion, c }: Labels & Motion) {
  return (
    <button className="motionControl" onClick={toggleMotion}>
      {motion ? c.motionOff : c.motionOn}
    </button>
  );
}
export function TourLauncher({ c, motion, toggleMotion }: Labels & Motion) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, set] = useState(false);
  return (
    <div className="launch" aria-label={c.shortcuts} role="group">
      <button ref={trigger} className="startTour" aria-haspopup="dialog" onClick={() => set(true)}>
        <Icon name="play" />
        {c.tour} · 1 min
      </button>
      <a href="#simulator">{c.explore}</a>
      <a href="#api">
        <Icon name="code" />
        {c.playground}
      </a>
      <a href="#history">{c.history}</a>
      <MotionToggle c={c} motion={motion} toggleMotion={toggleMotion} />
      {open && (
        <Studio
          motion={motion}
          toggleMotion={toggleMotion}
          c={c}
          leave={() => {
            set(false);
            trigger.current?.focus();
          }}
        />
      )}
    </div>
  );
}
function Studio({ c, leave, motion, toggleMotion }: Labels & Motion & { leave: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [wide, expand] = useState(false);
  const [full, setFull] = useState(false);
  const [failed, fail] = useState(false);
  const [version, reset] = useState(0);
  const owned = useRef(false);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    function changed() {
      setFull(!!document.fullscreenElement);
      if (!document.fullscreenElement) owned.current = false;
    }
    changed();
    document.addEventListener('fullscreenchange', changed);
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      node.close();
      if (owned.current && document.fullscreenElement)
        void document.exitFullscreen().catch(() => {});
    };
  }, []);
  function close() {
    dialog.current?.close();
    leave();
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        owned.current = true;
        await document.documentElement.requestFullscreen();
        if (!dialog.current && document.fullscreenElement) await document.exitFullscreen();
      }
    } catch {
      fail(true);
    }
  }
  return (
    <dialog
      ref={dialog}
      className={'tour' + (wide ? ' studio' : '')}
      aria-label={c.tour}
      onCancel={(e) => {
        e.preventDefault();
        if (wide) expand(false);
        else close();
      }}
    >
      <div className="tourBar">
        <strong>
          Agency<span>Flow</span>
        </strong>
        <small>{c.notice}</small>
        <button aria-pressed={wide} onClick={() => expand(!wide)}>
          {c.studio}
        </button>
        <button onClick={() => void fullscreen()}>{full ? c.windowed : c.full}</button>
        <MotionToggle c={c} motion={motion} toggleMotion={toggleMotion} />
        <button onClick={close}>{c.exit} ×</button>
      </div>
      {failed && <p role="status">{c.noFull}</p>}
      <Story key={version} c={c} restart={() => reset((v) => v + 1)} />
    </dialog>
  );
}
function Story({ c, restart }: Labels & { restart: () => void }) {
  const [data, load] = useState<Tour>();
  const [failed, fail] = useState(false);
  const [scene, setScene] = useState<Scene>('inbox');
  const clock = useRef({ scene, remaining: sceneDuration });
  const [playing, play] = useState(false);
  const [speed, setSpeed] = useState(1);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = scenes.indexOf(scene);
  useEffect(() => {
    const controller = new AbortController();
    prepareTour(controller.signal)
      .then((t) => {
        if (!controller.signal.aborted) {
          if (
            t.created.attempt?.result?.httpStatus === 201 &&
            Object.values(t).every((s) => s.attempt?.result)
          )
            load(t);
          else fail(true);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (clock.current.scene !== scene) clock.current = { scene, remaining: sceneDuration };
    if (!playing) return undefined;
    const start = performance.now();
    const cancel = scheduleScene(
      scene,
      speed,
      (next) => {
        setScene(next);
        if (next === 'follow') play(false);
      },
      clock.current.remaining,
    );
    return () => {
      cancel();
      clock.current.remaining = Math.max(
        0,
        clock.current.remaining - (performance.now() - start) * speed,
      );
    };
  }, [playing, scene, speed]);
  useEffect(() => {
    if (
      document.activeElement?.matches(':disabled') ||
      !document.activeElement?.closest('.transport,.steps,.tourBar')
    )
      heading.current?.focus({ preventScroll: true });
    heading.current?.closest('dialog')?.scrollTo(0, 0);
  }, [scene, data]);
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.altKey || e.ctrlKey || e.metaKey) return;
      const next = scenes[index + (e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0)];
      if (next && next !== scene) {
        e.preventDefault();
        play(false);
        setScene(next);
      }
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [index, scene]);
  if (!data)
    return (
      <p role="status">
        {failed ? c.unexpected : c.busy} <button onClick={restart}>{c.restart}</button>
      </p>
    );
  function go(next: Scene | undefined) {
    if (next) {
      play(false);
      setScene(next);
    }
  }
  return (
    <>
      <span className="srTour" role="status">
        {c[scene]}
      </span>
      <div className="steps" role="group" aria-label={c.scene}>
        {scenes.map((s, i) => (
          <button
            key={s}
            aria-current={scene === s ? 'step' : undefined}
            aria-label={c[s]}
            onClick={() => go(s)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div
        className="story"
        key={scene}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('button, summary')) play(false);
        }}
      >
        <div className="pitch">
          <small>
            {c.scene} 0{index + 1} / 05
          </small>
          <h2 ref={heading} tabIndex={-1}>
            {c[scene]}
          </h2>
          <p>{c[`${scene}Text`]}</p>
        </div>
        <SceneView scene={scene} data={data} c={c} pause={() => play(false)} />
      </div>
      <div className="transport">
        <small className="compactNotice">{c.notice}</small>
        <button disabled={!index} onClick={() => go(scenes[index - 1])}>
          ← {c.back}
        </button>
        <button
          className="startTour"
          disabled={scene === 'follow'}
          onClick={() => go(scenes[index + 1])}
        >
          {c.next} →
        </button>
        <button disabled={scene === 'follow'} onClick={() => play(!playing)}>
          {playing ? c.pause : c.auto}
        </button>
        <select
          aria-label={c.speed}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          {[0.75, 1, 1.5, 2].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
        <button onClick={restart}>
          <Icon name="replays" />
          {c.restart}
        </button>
        <small>{c.hint}</small>
      </div>
    </>
  );
}
function SceneView({
  scene,
  data,
  c,
  pause,
}: Labels & { scene: Scene; data: Tour; pause: () => void }) {
  const [invalid, toggle] = useState(false);
  const [kind, choose] = useState<'replay' | 'duplicate' | 'conflict'>('replay');
  const state = scene === 'repeat' ? data[kind] : invalid ? data.invalid : data.created;
  const result = state.attempt?.result;
  const row = data.created.records[0]!;
  return (
    <div className="evidence">
      {scene === 'inbox' ? (
        <div className="letter">
          <small>
            <Icon name="receive" /> {c.incoming}
          </small>
          <h3>{row.name}</h3>
          <span>{inquiry.email}</span>
          <blockquote>{display(row.message, c)}</blockquote>
          <b>
            {row.company} · {row.service} · {c.budget} {row.budget}
          </b>
        </div>
      ) : (
        <>
          {scene === 'clean' && (
            <>
              <div className="compare normalize" key={String(invalid)}>
                <b>{c.before}</b>
                <b>{invalid ? c.failed : c.after}</b>
                <span>{inquiry.name}</span>
                <strong>{invalid ? '—' : row.name}</strong>
                <span>{invalid ? 'avery@' : inquiry.email}</span>
                <strong>{invalid ? c.badEmail : row.email}</strong>
              </div>
              <button
                onClick={() => {
                  pause();
                  toggle(!invalid);
                }}
              >
                {invalid ? c.validEmail : c.showError}
              </button>
            </>
          )}
          {scene === 'rank' && <Score c={c} state={state} />}
          {scene === 'repeat' && (
            <>
              <div className="choices">
                {(['replay', 'duplicate', 'conflict'] as const).map((k) => (
                  <button
                    key={k}
                    aria-pressed={k === kind}
                    onClick={() => {
                      pause();
                      choose(k);
                    }}
                  >
                    {c[k]}
                  </button>
                ))}
              </div>
              <p>{c[`${kind}Help`]}</p>
              <div className="compare" key={kind}>
                {[data.created, state].map((s, i) => (
                  <div key={s.processed}>
                    <small>{i ? c.secondRequest : c.firstRequest}</small>
                    <h3>HTTP {s.attempt?.result?.httpStatus}</h3>
                    {s.attempt?.result ? outcome(s.attempt.result, c) : c.unavailable}
                  </div>
                ))}
              </div>
              <b>
                {c.stored} · {state.records.length}
              </b>
            </>
          )}
          {scene === 'follow' && (
            <>
              <strong>
                {row.name} · {row.service} · {row.score}/100 · {c[row.priority]}
              </strong>
              <p>
                {row.email} · {row.company}
              </p>
              <Workflow state={state} c={c} diagramOnly />
            </>
          )}
          {scene === 'clean' && result && (
            <p role="status">
              HTTP {result.httpStatus} · {outcome(result, c)}
            </p>
          )}
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) pause();
            }}
          >
            <summary>{c.tech}</summary>
            <Inspector c={c} state={state} id="tour-inspector" key={state.processed} />
          </details>
        </>
      )}
    </div>
  );
}
