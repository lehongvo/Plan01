export type PracticeLevel = { level: number; title: string; dir: string };

/** [title, file stem, difficulty, LeetCode id, LeetCode slug, 1 if only adapted from LeetCode] */
export type ProblemRow =
  | [string, string, "E" | "M" | "H"]
  | [string, string, "E" | "M" | "H", number, string]
  | [string, string, "E" | "M" | "H", number, string, 1];
