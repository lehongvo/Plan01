import { COURSE_SEEDS, course } from "@/data/course";
import { createLocalStore, isRecord, readFlags, readTexts, withFlag } from "./local-store";

export const PLAYBACK_RATES = [1, 1.25, 1.5, 1.75, 2, 3, 4, 8];

/** Progress through the 85-video Rust course. */
export type CourseProgress = {
  watched: Record<string, true>;
  /** Keys are `${courseDay}:${taskIndex}`. */
  tasks: Record<string, true>;
  notes: Record<string, string>;
  rate: number;
  /** Ids of COURSE_SEEDS already applied. */
  seeded: Record<string, true>;
};

function parseCourseProgress(value: unknown): CourseProgress {
  if (!isRecord(value)) throw new Error("Course progress must be a JSON object");
  const { rate } = value;
  return {
    watched: readFlags(value.watched),
    tasks: readFlags(value.tasks),
    notes: readTexts(value.notes),
    rate: typeof rate === "number" && PLAYBACK_RATES.includes(rate) ? rate : 1,
    seeded: readFlags(value.seeded),
  };
}

const VIDEO_OF_LESSON = new Map(course.days.flatMap((day) => day.videos.map((video) => [video.lesson, video.id])));

/** Ticks the work of every seed this progress has not seen yet. */
function withSeeds(progress: CourseProgress): CourseProgress {
  let next = progress;
  for (const seed of COURSE_SEEDS) {
    if (next.seeded[seed.id]) continue;
    const watched = { ...next.watched };
    for (const lesson of seed.lessons) {
      const id = VIDEO_OF_LESSON.get(lesson);
      if (id) watched[id] = true;
    }
    const tasks = { ...next.tasks };
    for (const key of seed.tasks) tasks[key] = true;
    next = { ...next, watched, tasks, seeded: { ...next.seeded, [seed.id]: true } };
  }
  return next;
}

const NO_PROGRESS: CourseProgress = { watched: {}, tasks: {}, notes: {}, rate: 1, seeded: {} };

export const courseStore = createLocalStore<CourseProgress>("plan01:rust-course:v5", withSeeds(NO_PROGRESS), (value) =>
  withSeeds(parseCourseProgress(value)),
);

/** A full reset: nothing ticked, and the seeds stay used up so they don't come back. */
export const COURSE_RESET: CourseProgress = {
  ...NO_PROGRESS,
  seeded: Object.fromEntries(COURSE_SEEDS.map((seed) => [seed.id, true as const])),
};

export const useCourseProgress = courseStore.useValue;

export const courseTaskKey = (day: number, index: number) => `${day}:${index}`;

export const courseActions = {
  setWatched(videoId: string, watched: boolean) {
    const current = courseStore.get();
    courseStore.set({ ...current, watched: withFlag(current.watched, videoId, watched) });
  },
  setTaskDone(key: string, done: boolean) {
    const current = courseStore.get();
    courseStore.set({ ...current, tasks: withFlag(current.tasks, key, done) });
  },
  setNote(day: number, text: string) {
    const current = courseStore.get();
    courseStore.set({ ...current, notes: { ...current.notes, [day]: text } });
  },
  setRate(rate: number) {
    courseStore.set({ ...courseStore.get(), rate });
  },
};
