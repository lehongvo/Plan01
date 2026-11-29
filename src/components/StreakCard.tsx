"use client";

import { TOTAL_DAYS } from "@/data/plan";
import { useI18n } from "@/lib/i18n";
import type { PlanProgress } from "@/lib/plan-progress";
import { dayMinutes } from "@/lib/schedule";
import { Flame } from "./icons";

type Props = {
  progress: PlanProgress;
  /** Today's plan day; < 1 before the start. */
  todayDay: number;
  streak: number;
};

type LinkState = "done" | "partial" | "today" | "missed" | "future";

/** Streak flame plus a 7-link chain: one link per plan day around today. */
export default function StreakCard({ progress, todayDay, streak }: Props) {
  const { t } = useI18n();
  const end = Math.min(Math.max(todayDay, 1), TOTAL_DAYS);
  const first = Math.max(1, Math.min(end - 6, TOTAL_DAYS - 6));
  const links = Array.from({ length: 7 }, (_, i) => {
    const day = first + i;
    const minutes = dayMinutes(day, progress);
    let state: LinkState = "missed";
    if (day > todayDay) state = "future";
    else if (minutes.complete) state = "done";
    else if (day === todayDay) state = "today";
    else if (minutes.done > 0) state = "partial";
    return { day, state };
  });

  return (
    <div className="card streak-card">
      <div className="streak-top">
        <Flame lit={streak > 0} />
        <strong>{t.today.streakDays(streak)}</strong>
      </div>
      <ol className="chain" aria-label={t.today.chain}>
        {links.map(({ day, state }) => (
          <li key={day} className={`chain-link is-${state}`} title={t.common.day(day)} />
        ))}
      </ol>
      <p className="count">{todayDay < 1 ? t.today.chainNotStarted : t.today.chain}</p>
    </div>
  );
}
