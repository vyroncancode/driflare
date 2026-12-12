import type { SVGProps } from "react";

export type IconName =
  | "search" | "sun" | "moon" | "sun-medium" | "arrow-right" | "arrow-left" | "arrow-up-right"
  | "download" | "upload" | "copy" | "check" | "close" | "plus" | "minus" | "trash"
  | "chevron-down" | "chevron-right" | "refresh" | "menu" | "file" | "files" | "image" | "images"
  | "clock" | "timer" | "calculator" | "globe" | "list" | "note" | "wallet" | "calendar"
  | "shield" | "spinner" | "text" | "code" | "play" | "pause" | "reset" | "star" | "mail"
  | "send" | "heart" | "chart" | "target" | "flame" | "book" | "graduation" | "qrcode"
  | "key" | "lock" | "link" | "tags" | "scale" | "percent" | "coins" | "receipt" | "fuel"
  | "bed" | "binary" | "ratio" | "numbers" | "droplet" | "crop" | "rotate" | "flip"
  | "grid" | "palette" | "sliders" | "wand" | "signature" | "briefcase" | "pen" | "markdown"
  | "hash" | "braces" | "terminal" | "database" | "bug" | "regex" | "dns" | "http"
  | "cron" | "chmod" | "entity" | "shadow" | "gradient" | "radius" | "meta" | "robot"
  | "quote" | "flashcard" | "quiz" | "sigma" | "atom" | "vocabulary" | "gpa" | "practice"
  | "x-social" | "github" | "external";

const P: Record<IconName, React.ReactNode> = {
  search: (<><circle cx="9" cy="9" r="5.5" /><path d="m13.2 13.2 3.8 3.8" /></>),
  sun: (<><circle cx="10" cy="10" r="3.5" /><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M15.7 4.3l-1.4 1.4M5.7 14.3l-1.4 1.4" /></>),
  "sun-medium": (<><circle cx="10" cy="10" r="4" /><path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2" /></>),
  moon: <path d="M16 12.5A7 7 0 0 1 7.5 4a7 7 0 1 0 8.5 8.5Z" />,
  "arrow-right": (<><path d="M3 10h13" /><path d="m11 5 5 5-5 5" /></>),
  "arrow-left": (<><path d="M17 10H4" /><path d="m9 5-5 5 5 5" /></>),
  "arrow-up-right": (<><path d="M6 14 14 6" /><path d="M7 6h7v7" /></>),
  download: (<><path d="M10 3v10" /><path d="m5.5 9 4.5 4.5L14.5 9" /><path d="M3.5 17h13" /></>),
  upload: (<><path d="M10 14V4" /><path d="m5.5 8 4.5-4.5L14.5 8" /><path d="M3.5 17h13" /></>),
  copy: (<><rect x="8" y="8" width="9" height="9" rx="1.6" /><path d="M12.5 5.5v-.9A1.6 1.6 0 0 0 10.9 3H5.6A1.6 1.6 0 0 0 4 4.6v5.3a1.6 1.6 0 0 0 1.6 1.6h.9" /></>),
  check: <path d="m4 10.5 4 4 8-9" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  plus: <path d="M10 4v12M4 10h12" />,
  minus: <path d="M4 10h12" />,
  trash: (<><path d="M4 6h12" /><path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h3A1.5 1.5 0 0 1 13 4.5V6" /><path d="M6 6l.8 10.2A1.5 1.5 0 0 0 8.3 17.5h3.4a1.5 1.5 0 0 0 1.5-1.3L14 6" /></>),
  "chevron-down": <path d="m5 8 5 5 5-5" />,
  "chevron-right": <path d="m8 5 5 5-5 5" />,
  refresh: (<><path d="M17 10a7 7 0 1 1-2.2-5.1" /><path d="M17 3v4h-4" /></>),
  reset: (<><path d="M3.5 10a6.5 6.5 0 1 0 2.3-5" /><path d="M3 4v4h4" /></>),
  menu: <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />,
  file: (<><path d="M5 3.5h6l4.5 4.5v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z" /><path d="M11 3.5V8h4.5" /></>),
  files: (<><path d="M7 3.5h5l4 4v8.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1" /><path d="M12 3.5V7h4" /><path d="M13 13.5h3.5" /></>),
  image: (<><rect x="3" y="4" width="14" height="12" rx="1.6" /><circle cx="7.2" cy="8.4" r="1.4" /><path d="m4 14.5 4.2-3.6 3.2 2.6 2.4-2 2.2 1.8" /></>),
  images: (<><rect x="6" y="6" width="11" height="10" rx="1.4" /><path d="M14 3.5H4.5A1.5 1.5 0 0 0 3 5v8" /><circle cx="9.5" cy="9.5" r="1" /></>),
  clock: (<><circle cx="10" cy="10" r="7" /><path d="M10 6v4.2l2.8 1.8" /></>),
  timer: (<><circle cx="10" cy="11" r="6" /><path d="M10 11V7.5M7.5 3h5M16 5.5l1.5-1.5" /></>),
  calculator: (<><rect x="4" y="3" width="12" height="14" rx="1.6" /><path d="M7 7h6M7.5 11h.01M10.5 11h.01M13.5 11h.01M7.5 14h.01M10.5 14h.01M13.5 14h.01" /></>),
  globe: (<><circle cx="10" cy="10" r="7" /><path d="M3 10h14M10 3c2.2 2.2 2.2 11.8 0 14M10 3c-2.2 2.2-2.2 11.8 0 14" /></>),
  list: <path d="M4 6.5h12M4 10h12M4 13.5h8" />,
  note: (<><path d="M4.5 4.5h11v8l-3 3h-8z" /><path d="M15.5 12.5h-3v3" /></>),
  wallet: (<><rect x="3" y="5" width="14" height="11" rx="1.8" /><path d="M13.5 10.5h3.5M3 8.5h14" /></>),
  calendar: (<><rect x="3.5" y="5" width="13" height="11.5" rx="1.6" /><path d="M3.5 9h13M7.5 3.5v3M12.5 3.5v3" /></>),
  shield: <path d="M10 3 4.5 5v5c0 3.4 2.3 5.9 5.5 7 3.2-1.1 5.5-3.6 5.5-7V5L10 3Z" />,
  spinner: <path d="M10 3.5a6.5 6.5 0 1 0 6.5 6.5" />,
  text: <path d="M4 5.5h12M4 10h8M4 14.5h5" />,
  code: <path d="m7 7-3 3 3 3M13 7l3 3-3 3" />,
  play: <path d="M6 4.5 15 10l-9 5.5z" />,
  pause: <path d="M7 4.5v11M13 4.5v11" />,
  star: <path d="m10 3 2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.3l5-.7Z" />,
  mail: (<><rect x="3" y="5" width="14" height="10" rx="1.6" /><path d="m3.6 6 6.4 5 6.4-5" /></>),
  send: (<><path d="M17 3 3 9l6 2 2 6z" /><path d="m9 11 4-4" /></>),
  heart: <path d="M10 16s-6-3.6-6-7.4A3.3 3.3 0 0 1 10 6a3.3 3.3 0 0 1 6 2.6C16 12.4 10 16 10 16Z" />,
  chart: (<><path d="M3 16.5h14" /><path d="M6 16V9M10 16V4.5M14 16v-5" /></>),
  target: (<><circle cx="10" cy="10" r="6.5" /><circle cx="10" cy="10" r="3" /><circle cx="10" cy="10" r=".6" /></>),
  flame: <path d="M10 3c3 3.4 4.5 5.5 4.5 8A4.5 4.5 0 0 1 10 15.5 4.5 4.5 0 0 1 5.5 11c0-1.6.7-3 2-4.6.2 1.4.9 2.1 1.7 2.4C9.6 6.9 9.5 5 10 3Z" />,
  book: (<><path d="M4 4.5h5a2 2 0 0 1 2 2v9a2 2 0 0 0-2-1.7H4Z" /><path d="M16 4.5h-3a2 2 0 0 0-2 2v9a2 2 0 0 1 2-1.7h3Z" /></>),
  graduation: (<><path d="m2.5 8 7.5-3.5L17.5 8 10 11.5Z" /><path d="M5.5 9.5V13c0 1.4 2 2.5 4.5 2.5s4.5-1.1 4.5-2.5V9.5" /></>),
  qrcode: (<><rect x="3.5" y="3.5" width="5" height="5" rx=".8" /><rect x="11.5" y="3.5" width="5" height="5" rx=".8" /><rect x="3.5" y="11.5" width="5" height="5" rx=".8" /><path d="M12 12h2v2h-2zM15 15h1.5v1.5H15zM12 16h1M16 12h.5" /></>),
  key: (<><circle cx="7" cy="12" r="3.2" /><path d="m9.4 10.2 6.6-6.4M13 4.2l2.6 2.6M14.6 6.6l1.8 1.8" /></>),
  lock: (<><rect x="4.5" y="9" width="11" height="7.5" rx="1.4" /><path d="M7 9V7a3 3 0 0 1 6 0v2" /></>),
  link: (<><path d="m8.5 11.5 3-3" /><path d="M7.8 13.8 6 15.6a2.8 2.8 0 0 1-4-4l2.4-2.4" /><path d="M12.2 6.2 14 4.4a2.8 2.8 0 0 1 4 4l-2.4 2.4" /></>),
  tags: (<><path d="M3.5 9.5v-5h5L17 13l-4.5 4.5Z" /><circle cx="6.8" cy="6.8" r=".9" /></>),
  scale: (<><path d="M10 3v13M5 5h10" /><path d="M3 11a2.5 2.5 0 0 0 5 0L5.5 5.5Z" /><path d="M12 11a2.5 2.5 0 0 0 5 0L14.5 5.5Z" /><path d="M7 16.5h6" /></>),
  percent: (<><path d="m5 15 10-10" /><circle cx="6.2" cy="6.2" r="1.8" /><circle cx="13.8" cy="13.8" r="1.8" /></>),
  coins: (<><ellipse cx="8" cy="6" rx="4.5" ry="2.2" /><path d="M3.5 6v3c0 1.2 2 2.2 4.5 2.2s4.5-1 4.5-2.2V6" /><path d="M7 13.8c.9 1 2.9 1.7 5 1.7 2.5 0 4.5-1 4.5-2.2v-3" /><ellipse cx="12" cy="10.3" rx="4.5" ry="2.2" /></>),
  receipt: (<><path d="M5 3.5h10v13l-2-1.2-1.3 1.2L10 15.3l-1.7 1.2L7 15.3 5 16.5Z" /><path d="M7.5 7h5M7.5 10h5" /></>),
  fuel: (<><path d="M5 16.5V5.5A1.5 1.5 0 0 1 6.5 4h4A1.5 1.5 0 0 1 12 5.5v11" /><path d="M4 16.5h9M12 8h2.5a2 2 0 0 1 2 2v3.5a1.5 1.5 0 0 0 3 0V8l-2-2" /><path d="M7 8h3" /></>),
  bed: (<><path d="M3 15V7M3 12h14v3M17 15v-3a2 2 0 0 0-2-2H8.5V8.5h5" /><circle cx="5.8" cy="10" r="1.4" /></>),
  binary: (<><rect x="3" y="4" width="4.5" height="5" rx=".8" /><rect x="12.5" y="4" width="4.5" height="5" rx=".8" /><rect x="7.8" y="11.5" width="4.5" height="5" rx=".8" /><path d="M5.2 9v7M14.8 9v7M5.2 16h9.6" /></>),
  ratio: (<><rect x="3" y="4.5" width="14" height="11" rx="1.4" /><path d="M3 10h14M10 4.5v11" /></>),
  numbers: (<><path d="M5 5.5h3l-1.5 9M11 5.5h4l-1 4.5h1.5a2 2 0 0 1 0 4H11" /></>),
  droplet: <path d="M10 3.5c3 3.6 5 6 5 8.4A5 5 0 0 1 5 11.9c0-2.4 2-4.8 5-8.4Z" />,
  crop: (<><path d="M6 2.5v11.5h11" /><path d="M2.5 6H14v11.5" /></>),
  rotate: (<><path d="M16 9a6 6 0 1 1-2-5" /><path d="M16 2.5V6h-3.5" /><path d="m7 4.5 3 3-3 3" /></>),
  flip: (<><path d="M10 3v14" /><path d="M7 5.5 3.5 10 7 14.5Z" /><path d="M13 5.5 16.5 10 13 14.5Z" /></>),
  grid: (<><rect x="3" y="3" width="6" height="6" rx=".8" /><rect x="11" y="3" width="6" height="6" rx=".8" /><rect x="3" y="11" width="6" height="6" rx=".8" /><rect x="11" y="11" width="6" height="6" rx=".8" /></>),
  palette: (<><path d="M10 3.5a6.5 6.5 0 0 0 0 13c1.2 0 1.8-.9 1.8-1.9 0-1.4 1-1.6 2.2-1.6 1.6 0 2.5-1 2.5-2.4C16.5 6.6 13.6 3.5 10 3.5Z" /><circle cx="7" cy="8" r=".9" /><circle cx="10.5" cy="6.5" r=".9" /><circle cx="13.5" cy="8.5" r=".9" /></>),
  sliders: (<><path d="M3 7h9M16 7h1M3 13h4M11 13h6" /><circle cx="14" cy="7" r="2" /><circle cx="9" cy="13" r="2" /></>),
  wand: (<><path d="m4 16 9-9" /><path d="M12.5 3.5 14 6l2.5 1.5L14 9l-1.5 2.5L11 9 8.5 7.5 11 6Z" /><path d="M4 16l1.5 1.5" /></>),
  signature: (<><path d="M3 15c3-1 4-8 6-8s-.5 7 2 7 2.5-4 4-4 1.5 3 2.5 3" /><path d="M3 17.5h14" /></>),
  briefcase: (<><rect x="3" y="6.5" width="14" height="9" rx="1.5" /><path d="M7.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h2A1.5 1.5 0 0 1 12.5 5v1.5M3 10.5h14" /></>),
  pen: (<><path d="m4 16 .8-3.2 8-8a1.8 1.8 0 0 1 2.5 2.5l-8 8Z" /><path d="m11.5 6.5 2.5 2.5" /></>),
  markdown: (<><rect x="2.5" y="5.5" width="15" height="9" rx="1.6" /><path d="M5.5 12V8M5.5 12 7.5 9.5 9.5 12M9.5 8v4M13 8v3.2c0 .6 1 .8 1.6 0l1.4-1.6M15.5 8v4" /></>),
  hash: (<><path d="M7.5 3.5 6 16.5M13.5 3.5 12 16.5M3.5 7.5h13M3 12.5h13" /></>),
  braces: (<><path d="M8 3.5c-2 0-2.5 1-2.5 3s-.8 2.6-2 3c1.2.4 2 1 2 3s.5 3 2.5 3" /><path d="M12 3.5c2 0 2.5 1 2.5 3s.8 2.6 2 3c-1.2.4-2 1-2 3s-.5 3-2.5 3" /></>),
  terminal: (<><rect x="2.5" y="4" width="15" height="12" rx="1.6" /><path d="m6 8 2 2-2 2M10 12.5h4" /></>),
  database: (<><ellipse cx="10" cy="5.5" rx="6" ry="2.4" /><path d="M4 5.5v9c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4v-9M4 10c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4" /></>),
  bug: (<><rect x="6.5" y="6.5" width="7" height="9" rx="3.5" /><path d="M6.5 10H3.5M13.5 10h3M6.5 7 4.5 5M13.5 7l2-2M6.5 13l-2 2M13.5 13l2 2M10 3v3.5" /></>),
  regex: (<><path d="M5 5.5v5M2.7 6.7l4.6 2.6M7.3 6.7 2.7 9.3" /><circle cx="13.5" cy="6.5" r="1.4" /><path d="M3 15h14" /></>),
  dns: (<><circle cx="10" cy="10" r="7" /><path d="M3 8h14M3 12h14M10 3c-2.4 2.6-2.4 11.4 0 14M10 3c2.4 2.6 2.4 11.4 0 14" /></>),
  http: (<><rect x="2.5" y="5" width="15" height="10" rx="2" /><path d="M6 8.5v3M6 10h2.5M8.5 8.5v3M11 8.5v3M13 8.5h2M14 8.5v3" /></>),
  cron: (<><circle cx="10" cy="10" r="7" /><path d="M10 5.5v4.7l3 1.8M7 2.5l1.5 1.5M13 2.5l-1.5 1.5" /></>),
  chmod: (<><rect x="3" y="4.5" width="14" height="11" rx="1.5" /><path d="M6.5 8h1M6.5 12h1M10 8h1M10 12h1M13.5 8h1M13.5 12h1" /></>),
  entity: (<><path d="m7 6-4 4 4 4M13 6l4 4-4 4M11.5 4l-3 12" /></>),
  shadow: (<><rect x="4" y="4" width="9" height="9" rx="1.5" /><path d="M9 17h5.5A1.5 1.5 0 0 0 16 15.5V10" strokeDasharray="2 2" /></>),
  gradient: (<><rect x="3" y="4" width="14" height="12" rx="1.6" /><path d="M3 12.5 17 8M3 15 17 11" opacity=".6" /></>),
  radius: (<><path d="M3 16.5V9a6 6 0 0 1 6-6h8" /><path d="M3 16.5h5" strokeDasharray="2 2" /><path d="M14 3v5" strokeDasharray="2 2" /></>),
  meta: (<><rect x="3" y="4" width="14" height="4" rx="1.2" /><rect x="3" y="10.5" width="9" height="3" rx="1" /><rect x="3" y="15" width="6" height="2.5" rx="1" /><path d="M14 12h3M14 16.5h3" /></>),
  robot: (<><rect x="4" y="7" width="12" height="9" rx="2.2" /><circle cx="8" cy="11.5" r="1" /><circle cx="12" cy="11.5" r="1" /><path d="M10 4v3M7.5 14h5" /></>),
  quote: (<><path d="M8 6c-2.4 0-4 1.8-4 4.2 0 1.9 1.2 3.3 3 3.3 1.5 0 2.5-1 2.5-2.4 0-1.3-.9-2.2-2.1-2.2-.5 0-.9.1-1.2.3M16.5 6c-2.4 0-4 1.8-4 4.2 0 1.9 1.2 3.3 3 3.3 1.5 0 2.5-1 2.5-2.4 0-1.3-.9-2.2-2.1-2.2-.5 0-.9.1-1.2.3" /></>),
  flashcard: (<><rect x="3" y="6" width="12" height="9" rx="1.4" /><path d="M6 3.5h9.5A1.5 1.5 0 0 1 17 5v8" /><path d="M6 10h6M6 12.5h4" /></>),
  quiz: (<><circle cx="10" cy="10" r="7" /><path d="M8 8a2 2 0 1 1 2.8 1.8c-.5.3-.8.8-.8 1.4v.3M10 14.2h.01" /></>),
  sigma: (<><path d="M14.5 4h-9l4.5 6-4.5 6h9" /></>),
  atom: (<><circle cx="10" cy="10" r="1.6" /><ellipse cx="10" cy="10" rx="7" ry="3" /><ellipse cx="10" cy="10" rx="7" ry="3" transform="rotate(60 10 10)" /><ellipse cx="10" cy="10" rx="7" ry="3" transform="rotate(120 10 10)" /></>),
  vocabulary: (<><path d="M4 4.5h9.5a2 2 0 0 1 2 2V16H6a2 2 0 0 0-2 2Z" /><path d="M15.5 6.5H17v11.5" /><path d="M6.5 8h6M6.5 11h4" /></>),
  gpa: (<><path d="M3 16.5h14" /><rect x="4.5" y="10" width="3" height="6" rx=".6" /><rect x="8.8" y="6.5" width="3" height="9.5" rx=".6" /><rect x="13" y="12" width="3" height="4" rx=".6" /></>),
  practice: (<><circle cx="10" cy="10" r="7" /><path d="M7 8h6M7 12h3M12.5 12h.5" /><path d="m12 16 1.5 1.5L16 15" /></>),
  "x-social": <path d="M4 4h3.6l3.2 4.4L15.2 4H17l-5.2 5.9L17.5 16h-3.6l-3.5-4.7L6.4 16H4.6l5.5-6.2Z" />,
  github: (<><path d="M12.5 16.5v-2.2c0-.8-.3-1.3-.8-1.6 2.2-.3 3.6-1.5 3.6-4 0-.9-.3-1.6-.8-2.1.1-.3.4-1.2-.1-2.4 0 0-.9-.3-2.9 1a8.6 8.6 0 0 0-4.4 0C5 4.1 4.1 4.4 4.1 4.4c-.5 1.2-.2 2.1-.1 2.4-.5.5-.8 1.2-.8 2.1 0 2.5 1.4 3.7 3.6 4-.3.3-.6.7-.7 1.3-.7.3-1.9.3-2.6-1 0 0-.5-.9-1.5-1 0 0-1 0-.1.6 0 0 .7.3 1.1 1.5 0 0 .6 1.9 3 1.3v1.9" /></>),
  external: (<><path d="M11 4h5v5" /><path d="M16 4 9 11" /><path d="M14 12v3.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 15.5v-7A1.5 1.5 0 0 1 5.5 7H9" /></>),
};

export function Icon({
  name,
  size = 18,
  ...props
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {P[name] ?? P.grid}
    </svg>
  );
}

const categoryIcons: Record<string, IconName> = {
  utilities: "calculator",
  documents: "file",
  image: "image",
  writing: "pen",
  productivity: "list",
  developers: "code",
  education: "graduation",
  calculators: "sigma",
  finance: "coins",
  health: "heart",
};

export function CategoryGlyph({ category, size = 20 }: { category: string; size?: number }) {
  return <Icon name={categoryIcons[category] ?? "grid"} size={size} />;
}

export function socialLinks() {
  return [
    {
      label: "X",
      handle: "@driflare",
      href: "https://x.com/driflare",
      icon: "x-social" as IconName,
      description: "Product notes and new tools",
    },
    {
      label: "GitHub",
      handle: "@driflare",
      href: "https://github.com/driflare",
      icon: "github" as IconName,
      description: "Source, issues and roadmap",
    },
  ];
}

export function SocialLinks({ size = 16 }: { size?: number }) {
  return (
    <span className="flex items-center gap-1">
      {socialLinks().map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow Driflare on ${item.label} (${item.handle})`}
          title={`Follow ${item.handle} on ${item.label}`}
          className="social-btn"
        >
          <Icon name={item.icon} size={size} />
        </a>
      ))}
    </span>
  );
}
