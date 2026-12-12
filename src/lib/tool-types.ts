export type CategorySlug =
  | "utilities"
  | "documents"
  | "image"
  | "writing"
  | "productivity"
  | "developers"
  | "education"
  | "calculators"
  | "finance"
  | "health";

export type Tool = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: CategorySlug;
  keywords: string[];
  how: string[];
  privacy: string;
  component: string;
  /** Icon name resolved through `src/lib/tool-icons.ts`. */
  icon?: string;
  signature?: boolean;
  phase?: 1 | 2 | 3;
};

export type Category = {
  slug: CategorySlug;
  name: string;
  path: string;
  blurb: string;
};

export const BROWSER_PRIVACY =
  "Your file never leaves your device. All processing happens in your browser, so nothing is uploaded to a server.";
