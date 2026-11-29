import { PRACTICE_LEVELS, PROBLEM_ROWS } from "@/data/practice";
import { daysBetween } from "./dates";
import { createLocalStore, isRecord, readFlags, readTexts, withFlag } from "./local-store";

/** The 1000 Rust problems in github.com/lehongvo/Caramen, 20 a day for 50 days. */
export const PRACTICE_REPO = "https://github.com/lehongvo/Caramen/blob/main/learn_11_leetcode_practice";
/** Day 1 of the daily 20: Monday 30/11/2026. Day 50 is Monday 18/01/2027. */
export const PRACTICE_START = "2026-11-30";
export const PER_DAY = 20;
export const PER_LEVEL = 100;
export const TOTAL_PROBLEMS = PROBLEM_ROWS.length;
export const PRACTICE_DAYS = TOTAL_PROBLEMS / PER_DAY;

export type Difficulty = "E" | "M" | "H";
export type Level = (typeof PRACTICE_LEVELS)[number];

export type Problem = {
  n: number;
  /** "0001" */
  code: string;
  title: string;
  difficulty: Difficulty;
  /** What the problem practises, with Rust names in backticks. */
  topics: string;
  level: Level;
  /** The exercise on GitHub: statement, hints and the answer at the end. */
  url: string;
  leetcode: { id: number; url: string; adapted: boolean } | null;
};

export const levelOf = (n: number) => PRACTICE_LEVELS[Math.ceil(n / PER_LEVEL) - 1];

export function problem(n: number): Problem {
  const [title, stem, difficulty, topics, id, slug, adapted] = PROBLEM_ROWS[n - 1];
  const code = String(n).padStart(4, "0");
  const level = levelOf(n);
  return {
    n,
    code,
    title,
    difficulty,
    topics,
    level,
    url: `${PRACTICE_REPO}/${level.dir}/exercises/p${code}_${stem}.md`,
    leetcode: id && slug ? { id, url: `https://leetcode.com/problems/${slug}/`, adapted: adapted === 1 } : null,
  };
}

/** Problem numbers of a practice day: day 1 is 1–20, day 50 is 981–1000. */
export const problemsOfDay = (day: number) => Array.from({ length: PER_DAY }, (_, i) => (day - 1) * PER_DAY + i + 1);

export const dayOfProblem = (n: number) => Math.ceil(n / PER_DAY);

/** Practice day for a date: may be < 1 before the start or > 50 after the end. */
export const practiceDayFor = (today: string) => daysBetween(PRACTICE_START, today) + 1;

export const PRACTICE_DAY_LIST = Array.from({ length: PRACTICE_DAYS }, (_, i) => i + 1);

/** Practice days whose problems belong to a level: 5 per level. */
export const daysOfLevel = (level: number) => PRACTICE_DAY_LIST.filter((day) => levelOf(problemsOfDay(day)[0]).level === level);

export type PracticeProgress = {
  done: Record<string, true>;
  /** Local date (YYYY-MM-DD) each problem was ticked on, for the daily goal and the streak. */
  doneOn: Record<string, string>;
};

function parsePracticeProgress(value: unknown): PracticeProgress {
  if (!isRecord(value)) throw new Error("Practice progress must be a JSON object");
  return { done: readFlags(value.done), doneOn: readTexts(value.doneOn) };
}

export const practiceStore = createLocalStore<PracticeProgress>(
  "plan01:practice:v1",
  { done: {}, doneOn: {} },
  parsePracticeProgress,
);

export const usePracticeProgress = practiceStore.useValue;

/** Problems are done in order: the first one not done yet, or null when all 1000 are done. */
export function nextProblem(progress: PracticeProgress) {
  for (let n = 1; n <= TOTAL_PROBLEMS; n++) if (!progress.done[n]) return n;
  return null;
}

/** The last problem of the done run, the only one that can be unticked; 0 if none. */
export const lastDone = (progress: PracticeProgress) => (nextProblem(progress) ?? TOTAL_PROBLEMS + 1) - 1;

export const practiceActions = {
  /** Ticks only the next problem and unticks only the last done one, so the order always holds. */
  setDone(n: number, done: boolean, today: string) {
    const current = practiceStore.get();
    if (done ? n !== nextProblem(current) : n !== lastDone(current)) return;
    const doneOn = { ...current.doneOn };
    if (done) doneOn[n] = today;
    else delete doneOn[n];
    practiceStore.set({ done: withFlag(current.done, String(n), done), doneOn });
  },
};

export const doneOnDay = (day: number, progress: PracticeProgress) =>
  problemsOfDay(day).filter((n) => progress.done[n]).length;

export const doneTotal = (progress: PracticeProgress) => Object.keys(progress.done).length;

export function doneInLevel(level: number, progress: PracticeProgress) {
  let count = 0;
  for (let n = (level - 1) * PER_LEVEL + 1; n <= level * PER_LEVEL; n++) if (progress.done[n]) count += 1;
  return count;
}

/** How many problems were ticked on each date. */
function solvedByDate(progress: PracticeProgress) {
  const counts = new Map<string, number>();
  for (const [n, date] of Object.entries(progress.doneOn)) {
    if (progress.done[n]) counts.set(date, (counts.get(date) ?? 0) + 1);
  }
  return counts;
}

export const solvedOn = (date: string, progress: PracticeProgress) => solvedByDate(progress).get(date) ?? 0;

function shiftDate(date: string, days: number) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

/** Days in a row with the daily 20 reached, ending today, or yesterday while today is still open. */
export function goalStreak(today: string, progress: PracticeProgress) {
  const counts = solvedByDate(progress);
  let date = (counts.get(today) ?? 0) >= PER_DAY ? today : shiftDate(today, -1);
  let streak = 0;
  while ((counts.get(date) ?? 0) >= PER_DAY) {
    streak += 1;
    date = shiftDate(date, -1);
  }
  return streak;
}

export type Pace =
  | { kind: "before"; days: number }
  | { kind: "ahead"; by: number }
  | { kind: "onTrack"; left: number }
  | { kind: "behind"; by: number }
  | { kind: "finished" };

/** Where the done run stands against the calendar: 20 × day problems are due by the end of each day. */
export function paceFor(today: string, progress: PracticeProgress): Pace {
  const solved = lastDone(progress);
  if (solved >= TOTAL_PROBLEMS) return { kind: "finished" };
  const day = practiceDayFor(today);
  if (day < 1) return { kind: "before", days: 1 - day };
  const dueByTonight = Math.min(TOTAL_PROBLEMS, day * PER_DAY);
  const dueByThisMorning = Math.min(TOTAL_PROBLEMS, (day - 1) * PER_DAY);
  if (solved >= dueByTonight) return { kind: "ahead", by: solved - dueByTonight };
  if (solved >= dueByThisMorning) return { kind: "onTrack", left: dueByTonight - solved };
  return { kind: "behind", by: dueByThisMorning - solved };
}
