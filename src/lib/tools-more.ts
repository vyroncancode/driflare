import type { Tool } from "./tool-types";
import { BROWSER_PRIVACY } from "./tool-types";

type Mini = {
  slug: string;
  name: string;
  summary: string;
  category: Tool["category"];
  component: string;
  icon: string;
  keywords?: string[];
  description?: string;
  how?: string[];
  privacy?: string;
  phase?: 1 | 2 | 3;
};

function make(mini: Mini): Tool {
  return {
    slug: mini.slug,
    name: mini.name,
    summary: mini.summary,
    description: mini.description ?? mini.summary,
    category: mini.category,
    keywords: mini.keywords ?? [],
    icon: mini.icon,
    how: mini.how ?? [
      "Choose the values or the file you want to work with.",
      "Adjust the settings that matter for this task.",
      "Copy or download the result.",
    ],
    privacy: mini.privacy ?? BROWSER_PRIVACY,
    component: mini.component,
    phase: mini.phase ?? 2,
  };
}

export const moreTools: Tool[] = [
  /* ------------------------------------------------------------ calculators */
  make({
    slug: "fraction-calculator",
    name: "Fraction calculator",
    summary: "Add, subtract, multiply and divide a sheet of fractions, column by column.",
    category: "calculators",
    component: "FractionSheet",
    icon: "sigma",
    description:
      "A column-based fraction worksheet: add as many fraction rows as you need, enter numerators and denominators in their own boxes, and calculate the combined result with full working.",
    keywords: ["fraction calculator", "add fractions", "simplify fraction", "mixed number"],
    how: [
      "Enter each fraction in its numerator and denominator boxes.",
      "Add a column for each operation using the + button.",
      "Press Calculate to see the simplified result and the working.",
    ],
    phase: 2,
  }),
  make({
    slug: "quadratic-solver",
    name: "Quadratic solver",
    summary: "Solve ax² + bx + c = 0 with roots, discriminant and vertex.",
    category: "calculators",
    component: "QuadraticSolver",
    icon: "sigma",
    keywords: ["quadratic formula", "roots", "discriminant", "vertex"],
  }),
  make({
    slug: "gcd-lcm",
    name: "GCD and LCM calculator",
    summary: "Greatest common divisor and lowest common multiple for a list of numbers.",
    category: "calculators",
    component: "GcdLcmCalculator",
    icon: "numbers",
    keywords: ["gcd", "lcm", "hcf", "greatest common divisor"],
  }),
  make({
    slug: "standard-deviation",
    name: "Statistics calculator",
    summary: "Mean, median, mode, range, variance and standard deviation for a data set.",
    category: "calculators",
    component: "StatisticsTool",
    icon: "chart",
    keywords: ["standard deviation", "mean median mode", "variance", "statistics"],
  }),
  make({
    slug: "prime-checker",
    name: "Prime checker and factoriser",
    summary: "Test whether a number is prime and list its prime factorisation.",
    category: "calculators",
    component: "PrimeChecker",
    icon: "hash",
    keywords: ["prime number", "factorisation", "factors", "is prime"],
  }),
  make({
    slug: "average-calculator",
    name: "Average calculator",
    summary: "Paste a list of numbers to get the mean, median and a live count.",
    category: "calculators",
    component: "AverageCalculator",
    icon: "chart",
    keywords: ["average calculator", "mean", "median"],
  }),
  make({
    slug: "triangle-calculator",
    name: "Triangle calculator",
    summary: "Find area, perimeter and missing sides using Heron's formula and trigonometry.",
    category: "calculators",
    component: "TriangleCalculator",
    icon: "ratio",
    keywords: ["triangle area", "heron formula", "hypotenuse", "geometry"],
  }),
  make({
    slug: "matrix-calculator",
    name: "Matrix calculator",
    summary: "Add, subtract and multiply two matrices, with dimensions checked.",
    category: "calculators",
    component: "MatrixCalculator",
    icon: "grid",
    keywords: ["matrix calculator", "matrix multiplication", "determinant"],
  }),

  /* ---------------------------------------------------------------- finance */
  make({
    slug: "compound-interest",
    name: "Compound interest calculator",
    summary: "See how savings grow with monthly contributions and compounding.",
    category: "finance",
    component: "CompoundInterest",
    icon: "chart",
    keywords: ["compound interest", "savings growth", "investment calculator"],
  }),
  make({
    slug: "savings-goal",
    name: "Savings goal calculator",
    summary: "Work out how long a goal takes, or how much to save each month.",
    category: "finance",
    component: "SavingsGoal",
    icon: "target",
    keywords: ["savings goal", "how much to save", "monthly saving"],
  }),
  make({
    slug: "salary-calculator",
    name: "Salary calculator",
    summary: "Convert between hourly, weekly, monthly and yearly pay.",
    category: "finance",
    component: "SalaryCalculator",
    icon: "briefcase",
    keywords: ["salary calculator", "hourly to annual", "take home"],
  }),
  make({
    slug: "inflation-calculator",
    name: "Inflation calculator",
    summary: "See what an amount is worth after years of inflation, or in the past.",
    category: "finance",
    component: "InflationCalculator",
    icon: "percent",
    keywords: ["inflation calculator", "purchasing power", "cost of living"],
  }),

  /* ----------------------------------------------------------------- health */
  make({
    slug: "water-intake",
    name: "Water intake calculator",
    summary: "Estimate a sensible daily water target from weight and activity.",
    category: "health",
    component: "WaterIntake",
    icon: "droplet",
    keywords: ["water intake", "hydration", "daily water"],
  }),
  make({
    slug: "calorie-calculator",
    name: "Calorie calculator",
    summary: "Basal metabolic rate and daily energy needs from age, size and activity.",
    category: "health",
    component: "CalorieCalculator",
    icon: "flame",
    keywords: ["calorie calculator", "bmr", "tdee", "energy needs"],
  }),
  make({
    slug: "heart-rate-zones",
    name: "Heart rate zones",
    summary: "Training zones from an age-based maximum heart rate.",
    category: "health",
    component: "HeartRateZones",
    icon: "heart",
    keywords: ["heart rate zones", "max heart rate", "training zones"],
  }),
  make({
    slug: "pace-calculator",
    name: "Pace calculator",
    summary: "Convert between pace, speed, distance and finish time.",
    category: "health",
    component: "PaceCalculator",
    icon: "timer",
    keywords: ["running pace", "pace calculator", "min per km", "race time"],
  }),

  /* ------------------------------------------------------------- developers */
  make({
    slug: "json-to-typescript",
    name: "JSON to TypeScript",
    summary: "Turn a JSON sample into TypeScript interfaces or a Zod-style shape.",
    category: "developers",
    component: "JsonToTypescript",
    icon: "braces",
    keywords: ["json to typescript", "types from json", "interface generator"],
  }),
  make({
    slug: "sql-formatter",
    name: "SQL formatter",
    summary: "Format SQL queries with clear keywords, indentation and line breaks.",
    category: "developers",
    component: "SqlFormatter",
    icon: "database",
    keywords: ["sql formatter", "format query", "beautify sql"],
  }),
  make({
    slug: "http-status-codes",
    name: "HTTP status codes",
    summary: "Searchable reference for every HTTP status code and what it means.",
    category: "developers",
    component: "HttpStatusCodes",
    icon: "http",
    keywords: ["http status", "404", "500", "status code reference"],
  }),
  make({
    slug: "mime-types",
    name: "MIME type lookup",
    summary: "Look up file extensions, MIME types and the matching content headers.",
    category: "developers",
    component: "MimeTypes",
    icon: "files",
    keywords: ["mime type", "content type", "file extension"],
  }),
  make({
    slug: "git-reference",
    name: "Git command reference",
    summary: "Searchable Git commands with plain-English explanations.",
    category: "developers",
    component: "GitReference",
    icon: "terminal",
    keywords: ["git commands", "git cheatsheet", "version control"],
  }),
  make({
    slug: "css-flexbox",
    name: "Flexbox playground",
    summary: "Change flex properties visually and copy the finished CSS.",
    category: "developers",
    component: "FlexboxPlayground",
    icon: "grid",
    keywords: ["flexbox", "css flex", "justify content"],
  }),
  make({
    slug: "aspect-video-embed",
    name: "Embed code generator",
    summary: "Build a responsive iframe embed with the right attributes.",
    category: "developers",
    component: "EmbedGenerator",
    icon: "external",
    keywords: ["iframe embed", "responsive embed", "video embed"],
  }),

  /* ---------------------------------------------------------------- writing */
  make({
    slug: "essay-outline",
    name: "Essay outline builder",
    summary: "Structure an argument into introduction, points, evidence and conclusion.",
    category: "writing",
    component: "EssayOutline",
    icon: "book",
    keywords: ["essay outline", "essay structure", "argument planning"],
  }),
  make({
    slug: "name-generator",
    name: "Name and word generator",
    summary: "Generate project, character or placeholder names with real combinations.",
    category: "writing",
    component: "NameGenerator",
    icon: "pen",
    keywords: ["name generator", "project names", "character names"],
  }),
  make({
    slug: "acronym-generator",
    name: "Acronym generator",
    summary: "Turn a phrase into an acronym, or expand an acronym into words.",
    category: "writing",
    component: "AcronymGenerator",
    icon: "text",
    keywords: ["acronym", "initialism", "abbreviation"],
  }),

  /* ----------------------------------------------------------- productivity */
  make({
    slug: "invoice-generator",
    name: "Invoice generator",
    summary: "Create a numbered invoice with line items and export it as a PDF.",
    category: "productivity",
    component: "InvoiceGenerator",
    icon: "receipt",
    keywords: ["invoice generator", "invoice pdf", "billing"],
  }),
  make({
    slug: "timesheet-calculator",
    name: "Timesheet calculator",
    summary: "Log start and end times per day to total hours and pay.",
    category: "productivity",
    component: "TimesheetCalculator",
    icon: "clock",
    keywords: ["timesheet", "hours worked", "overtime", "payroll"],
  }),
  make({
    slug: "eisenhower-matrix",
    name: "Eisenhower matrix",
    summary: "Sort tasks into do, schedule, delegate and delete quadrants.",
    category: "productivity",
    component: "EisenhowerMatrix",
    icon: "target",
    keywords: ["eisenhower matrix", "urgent important", "priority grid"],
  }),

  /* ------------------------------------------------------------------ image */
  make({
    slug: "image-collage",
    name: "Image collage",
    summary: "Combine several images into one tidy grid with padding and background.",
    category: "image",
    component: "ImageCollage",
    icon: "images",
    keywords: ["collage maker", "photo grid", "combine images"],
  }),
  make({
    slug: "avatar-generator",
    name: "Initials avatar",
    summary: "Create a clean initials avatar in your brand colours and download a PNG.",
    category: "image",
    component: "AvatarGenerator",
    icon: "star",
    keywords: ["avatar generator", "initials avatar", "profile picture"],
  }),

  /* -------------------------------------------------------------- utilities */
  make({
    slug: "team-generator",
    name: "Random team generator",
    summary: "Split a list of names into fair, randomly assigned teams.",
    category: "utilities",
    component: "TeamGenerator",
    icon: "target",
    keywords: ["team generator", "split into groups", "random teams"],
  }),
  make({
    slug: "list-shuffler",
    name: "List shuffler",
    summary: "Shuffle, sort or de-duplicate a list of lines with one click.",
    category: "utilities",
    component: "ListShuffler",
    icon: "list",
    keywords: ["shuffle list", "randomise list", "dedupe lines"],
  }),
  make({
    slug: "read-aloud",
    name: "Read text aloud",
    summary: "Have your browser read text aloud with speed and voice controls.",
    category: "utilities",
    component: "ReadAloud",
    icon: "book",
    keywords: ["text to speech", "read aloud", "screen reader"],
  }),
  make({
    slug: "password-strength",
    name: "Password strength checker",
    summary: "Estimate password strength, entropy and the time to crack it.",
    category: "utilities",
    component: "PasswordStrength",
    icon: "lock",
    keywords: ["password strength", "how strong is my password", "entropy"],
  }),

  /* -------------------------------------------------------------- education */
  make({
    slug: "times-table",
    name: "Times table grid",
    summary: "A full multiplication grid with highlighting for practice.",
    category: "education",
    component: "TimesTable",
    icon: "grid",
    keywords: ["times tables", "multiplication grid", "maths practice"],
  }),
  make({
    slug: "spelling-practice",
    name: "Spelling practice",
    summary: "Practise a custom word list with immediate corrections and a score.",
    category: "education",
    component: "SpellingPractice",
    icon: "vocabulary",
    keywords: ["spelling practice", "spelling test", "word practice"],
  }),

  /* -------------------------------------------------------------- documents */
  make({
    slug: "pdf-page-numbers",
    name: "Add page numbers to PDF",
    summary: "Stamp page numbers on an existing PDF with position and format options.",
    category: "documents",
    component: "PdfPageNumbers",
    icon: "file",
    keywords: ["pdf page numbers", "number pdf pages", "stamp pdf"],
  }),
];
