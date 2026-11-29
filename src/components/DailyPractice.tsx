"use client";

import { Fragment, useState } from "react";
import { PRACTICE_LEVELS } from "@/data/practice";
import { formatStudyDate, useToday } from "@/lib/dates";
import { useI18n } from "@/lib/i18n";
import {
  PER_DAY,
  PRACTICE_DAYS,
  PRACTICE_START,
  clampPracticeDay,
  daysOfLevel,
  doneOnDay,
  doneTotal,
  practiceActions,
  practiceDayFor,
  problem,
  problemsOfDay,
  usePracticeProgress,
  type Problem,
} from "@/lib/practice";
import { rewardAt } from "@/lib/rewards";
import { XP, currentLevel } from "@/lib/xp";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

/** Titles mark Rust names with backticks: show them as code. */
function ProblemTitle({ title }: { title: string }) {
  return title.split("`").map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>));
}

/** The daily 20: one checklist per day for the 1000 problems, any day can be ticked. */
export default function DailyPractice() {
  const { lang, t } = useI18n();
  const progress = usePracticeProgress();
  const today = useToday();
  const [picked, setPicked] = useState<number | null>(null);

  const todayRaw = today ? practiceDayFor(today) : null;
  const todayDay = todayRaw !== null && todayRaw >= 1 && todayRaw <= PRACTICE_DAYS ? todayRaw : null;
  const day = picked ?? (todayRaw === null ? 1 : clampPracticeDay(todayRaw));
  const problems = problemsOfDay(day).map(problem);
  const done = doneOnDay(day, progress);
  const first = problems[0];
  const last = problems[problems.length - 1];

  function toggle(item: Problem, checked: boolean, origin: Element) {
    const levelBefore = currentLevel().level;
    practiceActions.setDone(item.n, checked);
    if (!checked) return;
    const big: string[] = [];
    if (done + 1 === PER_DAY) big.push(t.practice.dayComplete);
    if (doneTotal(progress) + 1 === PER_DAY * PRACTICE_DAYS) big.push(t.practice.allComplete);
    rewardAt(origin, XP.problem, levelBefore, t, big);
  }

  return (
    <section id="daily" className="card practice" aria-labelledby="practice-title">
      <p className="eyebrow">
        {t.practice.eyebrow}
        <span className="count">· {t.practice.overall(doneTotal(progress), PER_DAY * PRACTICE_DAYS)}</span>
      </p>

      <div className="practice-nav">
        <button
          type="button"
          className="icon-button"
          onClick={() => setPicked(day - 1)}
          disabled={day === 1}
          aria-label={t.practice.prev}
        >
          <ChevronLeftIcon />
        </button>
        <div className="practice-heading">
          <h2 id="practice-title">
            {t.practice.title(day, PRACTICE_DAYS)}
            {day === todayDay && <span className="badge">{t.common.today}</span>}
          </h2>
          <p className="count">{formatStudyDate(PRACTICE_START, day - 1, lang)}</p>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={() => setPicked(day + 1)}
          disabled={day === PRACTICE_DAYS}
          aria-label={t.practice.next}
        >
          <ChevronRightIcon />
        </button>
      </div>

      <p className="practice-level">{t.practice.level(first.level.level, first.level.title, first.code, last.code)}</p>
      <div
        className="bar"
        role="progressbar"
        aria-label={t.practice.progressLabel}
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={PER_DAY}
      >
        <span style={{ width: `${(done / PER_DAY) * 100}%` }} />
      </div>
      <div className="practice-status">
        <span className="count">{t.practice.done(done, PER_DAY)}</span>
        {todayDay !== null && day !== todayDay && (
          <button type="button" className="link-button" onClick={() => setPicked(todayDay)}>
            {t.practice.backToToday}
          </button>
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
                        onClick={() => setPicked(d)}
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
          return (
            <li key={item.n} className={`problem-row${checked ? " is-done" : ""}`}>
              <label className="check-hit">
                <input
                  type="checkbox"
                  className="check"
                  checked={checked}
                  onChange={(event) => toggle(item, event.target.checked, event.target)}
                  aria-label={t.practice.markDone(item.code, item.title.replaceAll("`", ""))}
                />
              </label>
              <div className="problem-main">
                <a className="problem-title" href={item.url} target="_blank" rel="noreferrer">
                  <ProblemTitle title={item.title} />
                </a>
                <span className="problem-meta">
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
            </li>
          );
        })}
      </ol>

      <div className="practice-how">
        <p className="count">{t.practice.how}</p>
        <pre>
          <code>
            cd learn_11_leetcode_practice/{first.level.dir}
            {"\n"}cargo test practice::p{first.code}
          </code>
        </pre>
      </div>
    </section>
  );
}
