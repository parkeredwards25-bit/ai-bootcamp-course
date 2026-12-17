import type { Block } from "../../shared/blocks.ts";

export const p = (text: string): Block => ({ type: "p", text });
export const h = (text: string): Block => ({ type: "h2", text });
export const ul = (items: string[]): Block => ({ type: "ul", items });
export const ol = (items: string[]): Block => ({ type: "ol", items });
export const example = (title: string, text: string): Block => ({ type: "callout", tone: "example", title, text });
export const tip = (title: string, text: string): Block => ({ type: "callout", tone: "tip", title, text });
export const watch = (title: string, text: string): Block => ({ type: "callout", tone: "watch", title, text });
export const table = (headers: string[], rows: string[][], caption?: string): Block => ({
  type: "table",
  headers,
  rows,
  caption,
});
