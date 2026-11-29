import { PRACTICE_LEVELS, PROBLEM_ROWS } from "@/data/practice";
import { daysBetween } from "./dates";
import { createLocalStore, isRecord, readFlags, withFlag } from "./local-store";

/** The 1000 Rust problems in github.com/lehongvo/Caramen, 20 a day for 50 days. */
export const PRACTICE_REPO = "https://github.com/lehongvo/Caramen/blob/main/learn_11_leetcode_practice";
/** Day 1 of the daily 20: Monday 30/11/2026. Day 50 is Monday 18/01/2027. */
export const PRACTICE_START = "2026-11-30";
export const PER_DAY = 20;
export const PRACTICE_DAYS = PROBLEM_ROWS.length / PER_DAY;

export type Difficulty = "E" | "M" | "H";

export type Problem = {
  n: number;
  /** "0001" */
  code: string;
  title: string;
  difficulty: Difficulty;
  level: (typeof PRACTICE_LEVELS)[number];
  /** The exercise on GitHub: statement, hints and the answer at the end. */
  url: string;
  leetcode: { id: number; url: string; adapted: boolean } | null;
};

const levelOf = (n: number) => PRACTICE_LEVELS[Math.ceil(n / 100) - 1];

export function problem(n: number): Problem {
  const [title, stem, difficulty, id, slug, adapted] = PROBLEM_ROWS[n - 1];
  const code = String(n).padStart(4, "0");
  const level = levelOf(n);
  return {
    n,
    code,
    title,
    difficulty,
    level,
    url: `${PRACTICE_REPO}/${level.dir}/exercises/p${code}_${stem}.md`,
    leetcode: id && slug ? { id, url: `https://leetcode.com/problems/${slug}/`, adapted: adapted === 1 } : null,
  };
}

/** Problem numbers of a practice day: day 1 is 1–20, day 50 is 981–1000. */
export const problemsOfDay = (day: number) => Array.from({ length: PER_DAY }, (_, i) => (day - 1) * PER_DAY + i + 1);

/** Practice day for a date: may be < 1 before the start or > 50 after the end. */
export const practiceDayFor = (today: string) => daysBetween(PRACTICE_START, today) + 1;

export const PRACTICE_DAY_LIST = Array.from({ length: PRACTICE_DAYS }, (_, i) => i + 1);

/** Practice days whose problems belong to a level: 5 per level. */
export const daysOfLevel = (level: number) => PRACTICE_DAY_LIST.filter((day) => levelOf(problemsOfDay(day)[0]).level === level);

export type PracticeProgress = { done: Record<string, true> };

function parsePracticeProgress(value: unknown): PracticeProgress {
  if (!isRecord(value)) throw new Error("Practice progress must be a JSON object");
  return { done: readFlags(value.done) };
}

export const practiceStore = createLocalStore<PracticeProgress>("plan01:practice:v1", { done: {} }, parsePracticeProgress);

export const usePracticeProgress = practiceStore.useValue;

export const TOTAL_PROBLEMS = PROBLEM_ROWS.length;

/** Problems are done in order: the first one not done yet, or null when all 1000 are done. */
export function nextProblem(progress: PracticeProgress) {
  for (let n = 1; n <= TOTAL_PROBLEMS; n++) if (!progress.done[n]) return n;
  return null;
}

/** The last problem of the done run, the only one that can be unticked; 0 if none. */
export const lastDone = (progress: PracticeProgress) => (nextProblem(progress) ?? TOTAL_PROBLEMS + 1) - 1;

export const dayOfProblem = (n: number) => Math.ceil(n / PER_DAY);

export const practiceActions = {
  /** Ticks only the next problem and unticks only the last done one, so the order always holds. */
  setDone(n: number, done: boolean) {
    const current = practiceStore.get();
    if (done ? n !== nextProblem(current) : n !== lastDone(current)) return;
    practiceStore.set({ ...current, done: withFlag(current.done, String(n), done) });
  },
};

export const doneOnDay = (day: number, progress: PracticeProgress) =>
  problemsOfDay(day).filter((n) => progress.done[n]).length;

export const doneTotal = (progress: PracticeProgress) => Object.keys(progress.done).length;
