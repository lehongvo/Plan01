import { COURSE_RESET, courseStore } from "./course-progress";
import { isRecord } from "./local-store";
import { planStore } from "./plan-progress";
import { practiceStore } from "./practice";

/** One JSON file holding both the 100-day plan and the Rust course progress. */
export function exportBackup() {
  return JSON.stringify(
    { app: "plan01", version: 1, exportedAt: new Date().toISOString(), plan: planStore.get(), course: courseStore.get(), practice: practiceStore.get() },
    null,
    2,
  );
}

/** Restores a file made by exportBackup. Throws, changing nothing, if the file is invalid. */
export function importBackup(text: string) {
  const data: unknown = JSON.parse(text);
  if (!isRecord(data) || data.app !== "plan01") throw new Error("Not a Plan01 backup");
  const plan = planStore.parse(data.plan);
  const course = courseStore.parse(data.course);
  // Backups made before the daily practice existed have no practice section.
  const practice = data.practice === undefined ? practiceStore.empty : practiceStore.parse(data.practice);
  planStore.set(plan);
  courseStore.set(course);
  practiceStore.set(practice);
}

/** Clears all progress and notes. */
export function resetAll() {
  planStore.set(planStore.empty);
  courseStore.set(COURSE_RESET);
  practiceStore.set(practiceStore.empty);
}
