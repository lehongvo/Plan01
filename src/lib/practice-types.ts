export type PracticeLevel = { level: number; title: string; dir: string };

type Difficulty = "E" | "M" | "H";

/** [title, file stem, difficulty, topics, LeetCode id, LeetCode slug, 1 if only adapted from LeetCode] */
export type ProblemRow =
  | [string, string, Difficulty, string]
  | [string, string, Difficulty, string, number, string]
  | [string, string, Difficulty, string, number, string, 1];
