const SECTION_STYLES = [
  "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:text-blue-400",
  "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400",
  "border-purple-500/30 bg-purple-500/15 text-purple-700 dark:text-purple-400",
  "border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-400",
  "border-cyan-500/30 bg-cyan-500/15 text-cyan-700 dark:text-cyan-400",
  "border-indigo-500/30 bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  "border-teal-500/30 bg-teal-500/15 text-teal-700 dark:text-teal-400",
  "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-400",
  "border-pink-500/30 bg-pink-500/15 text-pink-700 dark:text-pink-400",
  "border-violet-500/30 bg-violet-500/15 text-violet-700 dark:text-violet-400",
  "border-lime-500/30 bg-lime-500/15 text-lime-700 dark:text-lime-400",
  "border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-400",
  "border-fuchsia-500/30 bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-400",
] as const;

function hashString(value: string): number {
  let hash = 2166136261;

  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

export function getSectionStyle(title: string): string {
  const index = hashString(title.trim().toLowerCase()) % SECTION_STYLES.length;

  return SECTION_STYLES[index];
}
