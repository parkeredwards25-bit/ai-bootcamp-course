export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; tone: "tip" | "example" | "watch"; title: string; text: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] };

export interface LessonContent {
  slug: string;
  blocks: Block[];
}
