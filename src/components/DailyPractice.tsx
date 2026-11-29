"use client";

import { useState } from "react";
import { useToday } from "@/lib/dates";
import { useI18n } from "@/lib/i18n";
import {
  PER_DAY,
  PER_LEVEL,
  PRACTICE_DAYS,
  TOTAL_PROBLEMS,
  dayOfProblem,
  goalStreak,
  lastDone,
  levelOf,
  nextProblem,
  paceFor,
  practiceActions,
  practiceDayFor,
  solvedOn,
  usePracticeProgress,
} from "@/lib/practice";
import { rewardAt } from "@/lib/rewards";
import { XP, currentLevel } from "@/lib/xp";
import PracticeDay from "./PracticeDay";
import PracticeHero from "./PracticeHero";
import PracticeLevels from "./PracticeLevels";
import PracticeQuest from "./PracticeQuest";

/**
 * The daily 20: 1000 problems, 20 a day, ticked strictly in order. Ferris cheers on today's count,
 * the quest card holds the one problem to do now, and the day path and level map show the way.
 */
export default function DailyPractice() {
  const { t } = useI18n();
  const progress = usePracticeProgress();
  const today = useToday();
  const [picked, setPicked] = useState<number | null>(null);

  const next = nextProblem(progress);
  const undoable = lastDone(progress);
  // Open on the day of the next problem: that is where work continues, ahead of or behind the calendar.
  const day = picked ?? (next === null ? PRACTICE_DAYS : dayOfProblem(next));
  const todayRaw = today ? practiceDayFor(today) : null;
  const todayDay = todayRaw !== null && todayRaw >= 1 && todayRaw <= PRACTICE_DAYS ? todayRaw : null;
  const solvedToday = today ? solvedOn(today, progress) : 0;

  function setDone(n: number, done: boolean, origin: Element) {
    if (!today) return;
    const levelBefore = currentLevel().level;
    practiceActions.setDone(n, done, today);
    if (!done) return;
    const big: string[] = [];
    if (solvedToday + 1 === PER_DAY) big.push(t.practice.dayComplete);
    if (n % PER_DAY === 0) big.push(t.practice.setCleared(dayOfProblem(n)));
    if (n % PER_LEVEL === 0) big.push(t.practice.levelCleared(levelOf(n).level, levelOf(n).title));
    if (n === TOTAL_PROBLEMS) big.push(t.practice.allComplete);
    rewardAt(origin, XP.problem, levelBefore, t, big);
  }

  function openDay(target: number) {
    setPicked(target);
    document.getElementById("practice-day")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div id="daily" className="practice">
      <PracticeHero
        progress={progress}
        solvedToday={solvedToday}
        solved={undoable}
        next={next}
        pace={today ? paceFor(today, progress) : null}
        streak={today ? goalStreak(today, progress) : 0}
      />
      <PracticeQuest next={next} undoable={undoable} onDone={setDone} />
      <PracticeDay
        day={day}
        todayDay={todayDay}
        progress={progress}
        next={next}
        undoable={undoable}
        onPick={setPicked}
        onDone={setDone}
      />
      <PracticeLevels progress={progress} next={next} onOpen={openDay} />
    </div>
  );
}
