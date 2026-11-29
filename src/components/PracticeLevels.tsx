"use client";

import { PRACTICE_LEVELS } from "@/data/practice";
import { useI18n } from "@/lib/i18n";
import { PER_LEVEL, daysOfLevel, doneInLevel, levelOf, type PracticeProgress } from "@/lib/practice";
import { stagger } from "@/lib/style";
import { CheckIcon } from "./icons";

type Props = {
  progress: PracticeProgress;
  next: number | null;
  onOpen: (day: number) => void;
};

/** The 10 levels as a map: cleared, current (with its progress) and still locked. */
export default function PracticeLevels({ progress, next, onOpen }: Props) {
  const { t } = useI18n();
  const current = next === null ? null : levelOf(next).level;

  return (
    <section className="card level-map rise" style={stagger(4)} aria-labelledby="levels-title">
      <div className="card-head">
        <h3 id="levels-title">{t.practice.levels}</h3>
        <span className="count">{t.practice.levelsLead}</span>
      </div>
      <ol className="level-tiles">
        {PRACTICE_LEVELS.map((level) => {
          const done = doneInLevel(level.level, progress);
          const state = done === PER_LEVEL ? "cleared" : level.level === current ? "current" : "locked";
          const label =
            state === "cleared" ? t.practice.cleared : state === "current" ? t.practice.here : t.practice.lockedLevel;
          return (
            <li key={level.level}>
              <button
                type="button"
                className={`level-tile is-${state}`}
                onClick={() => onOpen(daysOfLevel(level.level)[0])}
                aria-label={`${t.practice.openLevel(level.level, level.title)} · ${done}/${PER_LEVEL} · ${label}`}
              >
                <span className="level-num">{state === "cleared" ? <CheckIcon /> : level.level}</span>
                <span className="level-text">
                  <span className="tile-name">{level.title}</span>
                  <span className="level-bar" aria-hidden="true">
                    <span style={{ width: `${done}%` }} />
                  </span>
                  <span className="count">
                    {done}/{PER_LEVEL} · {label}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
