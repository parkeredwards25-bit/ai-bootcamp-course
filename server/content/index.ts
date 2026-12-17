import type { Block } from "../../shared/blocks.ts";
import { m1 } from "./m1.ts";
import { m2 } from "./m2.ts";
import { m3 } from "./m3.ts";
import { m4 } from "./m4.ts";
import { m5 } from "./m5.ts";
import { m6 } from "./m6.ts";

const LESSONS: Record<string, Block[]> = { ...m1, ...m2, ...m3, ...m4, ...m5, ...m6 };

export function getLessonContent(slug: string): Block[] | null {
  return LESSONS[slug] ?? null;
}

export function lessonSlugsWithContent(): string[] {
  return Object.keys(LESSONS);
}
