"use client";

import { PRACTICE_LEVELS } from "@/data/practice";
import { formatStudyDate } from "@/lib/dates";
import { useI18n } from "@/lib/i18n";
import {
  PER_DAY,
  PRACTICE_DAYS,
  PRACTICE_START,
  dayOfProblem,
  daysOfLevel,
  doneOnDay,
  problem,
  problemsOfDay,
  type PracticeProgress,
} from "@/lib/practice";
import { stagger } from "@/lib/style";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, LockIcon } from "./icons";
import RustText from "./RustText";

type Props = {
  day: number;
  todayDay: number | null;
  progress: PracticeProgress;
  next: number | null;
  undoable: number;
  onPick: (day: number) => void;
  onDone: (n: number, done: boolean, origin: Element) => void;
};

/** One practice day: a 20-step path, the problem list and a picker for all 50 days. */
export default function PracticeDay({ day, todayDay, progress, next, undoable, onPick, onDone }: Props) {
  const { lang, t } = useI18n();
  const problems = problemsOfDay(day).map(problem);
  const done = doneOnDay(day, progress);
  const first = problems[0];
  const last = problems[problems.length - 1];
  const nextDay = next === null ? null : dayOfProblem(next);
  const nextCode = next === null ? "" : problem(next).code;

  return (
    <section id="practice-day" className="card practice-day rise" style={stagger(3)} aria-labelledby="practice-title">
      <div className="practice-nav">
        <button
          type="button"
          className="icon-button"
          onClick={() => onPick(day - 1)}
          disabled={day === 1}
          aria-label={t.practice.prev}
        >
          <ChevronLeftIcon />
        </button>
        <div className="practice-heading">
          <h3 id="practice-title">
            {t.practice.title(day, PRACTICE_DAYS)}
            {day === todayDay && <span className="badge">{t.common.today}</span>}
          </h3>
          <p className="count">{formatStudyDate(PRACTICE_START, day - 1, lang)}</p>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={() => onPick(day + 1)}
          disabled={day === PRACTICE_DAYS}
          aria-label={t.practice.next}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <p className="practice-level">{t.practice.level(first.level.level, first.level.title, first.code, last.code)}</p>

      <ol className="node-path" role="img" aria-label={t.practice.done(done, PER_DAY)}>
        {problems.map((item, i) => {
          const state = progress.done[item.n] ? "done" : item.n === next ? "next" : "locked";
          return (
            <li key={item.n} className={`node is-${state}`} style={{ ["--n" as string]: i }}>
              {state === "done" ? <CheckIcon /> : i + 1}
            </li>
          );
        })}
      </ol>

      <div className="practice-status">
        <span className="count">{t.practice.done(done, PER_DAY)}</span>
        {next !== null && nextDay !== null && day !== nextDay ? (
          <button type="button" className="link-button" onClick={() => onPick(nextDay)}>
            {t.practice.goToNext(nextCode, nextDay)}
          </button>
        ) : (
          next !== null && <span className="count">{t.practice.nextIs(nextCode)}</span>
        )}
      </div>

      <details className="practice-days">
        <summary>{t.practice.allDays}</summary>
        <div className="level-days" role="group" aria-label={t.practice.daysLabel}>
          {PRACTICE_LEVELS.map((level) => (
            <div key={level.level} className="level-row">
              <p className="count">
                {level.level}. {level.title}
              </p>
              <ol className="day-chips level-chips">
                {daysOfLevel(level.level).map((d) => {
                  const count = doneOnDay(d, progress);
                  const state = count === PER_DAY ? " is-done" : count > 0 ? " is-partial" : "";
                  return (
                    <li key={d}>
                      <button
                        type="button"
                        className={`day-chip${state}${d === todayDay ? " is-today" : ""}`}
                        aria-current={d === day ? "true" : undefined}
                        aria-label={`${t.practice.title(d, PRACTICE_DAYS)} · ${t.practice.done(count, PER_DAY)}`}
                        onClick={() => onPick(d)}
                      >
                        {d}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </details>

      <ol className="problem-list">
        {problems.map((item) => {
          const checked = Boolean(progress.done[item.n]);
          const isNext = item.n === next;
          const enabled = isNext || (checked && item.n === undoable);
          const hint = enabled
            ? undefined
            : checked
              ? t.practice.undoOnly(problem(undoable).code)
              : t.practice.locked(nextCode);
          const state = `${checked ? " is-done" : ""}${isNext ? " is-next" : ""}${!checked && !isNext ? " is-locked" : ""}`;
          return (
            <li key={item.n} className={`problem-row${state}`}>
              <label className="check-hit" title={hint}>
                <input
                  type="checkbox"
                  className="check"
                  checked={checked}
                  disabled={!enabled}
                  onChange={(event) => onDone(item.n, event.target.checked, event.target)}
                  aria-label={`${t.practice.markDone(item.code, item.title.replaceAll("`", ""))}${hint ? ` (${hint})` : ""}`}
                />
              </label>
              <div className="problem-main">
                <a className="problem-title" href={item.url} target="_blank" rel="noreferrer">
                  <RustText text={item.title} />
                </a>
                <span className="problem-meta">
                  {isNext && <span className="next-pill">{t.practice.nextBadge}</span>}
                  <span className="problem-code">{item.code}</span>
                  <span className={`difficulty difficulty-${item.difficulty}`}>
                    {t.practice.difficulty[item.difficulty]}
                  </span>
                  {item.leetcode ? (
                    <a href={item.leetcode.url} target="_blank" rel="noreferrer">
                      {item.leetcode.adapted ? t.practice.adapted(item.leetcode.id) : t.practice.leetcode(item.leetcode.id)}
                    </a>
                  ) : (
                    <span>{t.practice.original}</span>
                  )}
                </span>
              </div>
              {!checked && !isNext && (
                <span className="problem-lock" aria-hidden="true">
                  <LockIcon />
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <p className="practice-order">{t.practice.order}</p>
    </section>
  );
}
