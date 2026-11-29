"use client";

import { useI18n, type Messages } from "@/lib/i18n";
import {
  PER_DAY,
  TOTAL_PROBLEMS,
  doneInLevel,
  levelOf,
  problem,
  type Pace,
  type PracticeProgress,
} from "@/lib/practice";
import { stagger } from "@/lib/style";
import type { FerrisMood } from "./Ferris";
import FerrisQuote from "./FerrisQuote";
import { Flame } from "./icons";
import ProgressRing from "./ProgressRing";
import { GearField } from "./TrackIcon";

type Props = {
  progress: PracticeProgress;
  /** Problems ticked today. */
  solvedToday: number;
  /** Length of the done run, 0001 to this number. */
  solved: number;
  next: number | null;
  pace: Pace | null;
  streak: number;
};

function paceText(t: Messages, pace: Pace) {
  switch (pace.kind) {
    case "before":
      return t.practice.pace.before(pace.days);
    case "ahead":
      return t.practice.pace.ahead(pace.by);
    case "onTrack":
      return t.practice.pace.onTrack(pace.left);
    case "behind":
      return t.practice.pace.behind(pace.by);
    case "finished":
      return t.practice.pace.finished;
  }
}

/** What Ferris says: cheers on today's count, and nudges gently when behind. */
function ferrisLine(t: Messages, solvedToday: number, next: number | null, pace: Pace | null) {
  const say = t.practice.say;
  const left = PER_DAY - solvedToday;
  if (next === null) return say.finished;
  if (solvedToday >= PER_DAY) return say.goal;
  if (solvedToday >= 15) return say.almost(left);
  if (solvedToday >= 10) return say.half(left);
  if (solvedToday >= 1) return say.started(solvedToday, left);
  if (pace?.kind === "behind") return say.behind(pace.by);
  return say.fresh(problem(next).code);
}

/** Ferris, today's goal ring, the overall count and the streak. */
export default function PracticeHero({ progress, solvedToday, solved, next, pace, streak }: Props) {
  const { t } = useI18n();
  const finished = next === null;
  const mood: FerrisMood = finished || solvedToday >= PER_DAY ? "party" : solvedToday > 0 ? "work" : "wave";
  const level = levelOf(Math.min(next ?? TOTAL_PROBLEMS, TOTAL_PROBLEMS));

  return (
    <>
      <section className="forge practice-hero rise">
        <GearField />
        <div className="forge-head">
          <p className="eyebrow">{t.practice.eyebrow}</p>
          <h2 className="practice-headline">
            {finished ? t.practice.allComplete : t.practice.heading(solvedToday, PER_DAY)}
          </h2>
          {pace && <span className={`pace-chip is-${pace.kind}`}>{paceText(t, pace)}</span>}
        </div>
        <FerrisQuote quote={ferrisLine(t, solvedToday, next, pace)} mood={mood} />
      </section>

      <section className="stat-grid rise" style={stagger(1)}>
        <div className="card ring-card">
          <ProgressRing value={solvedToday / PER_DAY} label={t.practice.ringLabel(solvedToday, PER_DAY)}>
            <strong>{solvedToday}</strong>
            <small>/ {PER_DAY}</small>
          </ProgressRing>
          <p className="count">{t.practice.goal}</p>
        </div>
        <div className="card practice-total">
          <p className="count">{t.practice.solved}</p>
          <p className="practice-big">
            {solved}
            <small> / {TOTAL_PROBLEMS}</small>
          </p>
          <div className="bar" aria-hidden="true">
            <span style={{ width: `${(solved / TOTAL_PROBLEMS) * 100}%` }} />
          </div>
          <p className="count">{t.practice.levelLine(level.level, doneInLevel(level.level, progress))}</p>
        </div>
        <div className="card practice-streak">
          <Flame lit={streak > 0} />
          <div>
            <strong>{t.practice.streak(streak)}</strong>
            <p className="count">{t.practice.streakNote(streak)}</p>
          </div>
        </div>
      </section>
    </>
  );
}
