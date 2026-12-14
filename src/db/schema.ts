import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Driflare stores very little data. Everything is keyed to an anonymous
 * session id held in a first-party cookie, so the productivity tools work
 * without an account and can be wiped at any time.
 */

export const plannerItems = pgTable(
  "planner_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    kind: text("kind").notNull().default("task"), // task | reminder | event
    title: text("title").notNull(),
    notes: text("notes").notNull().default(""),
    day: text("day").notNull(), // YYYY-MM-DD
    time: text("time"), // HH:MM
    priority: text("priority").notNull().default("normal"), // low | normal | high
    done: boolean("done").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("planner_items_session_day_idx").on(table.sessionId, table.day)],
);

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    title: text("title").notNull().default("Untitled note"),
    content: text("content").notNull().default(""),
    pinned: boolean("pinned").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("notes_session_idx").on(table.sessionId)],
);

/** Money is stored in minor units (cents) to avoid floating point drift. */
export const expenses = pgTable(
  "expenses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    label: text("label").notNull(),
    amountCents: integer("amount_cents").notNull(),
    category: text("category").notNull().default("Other"),
    spentOn: text("spent_on").notNull(), // YYYY-MM-DD
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("expenses_session_idx").on(table.sessionId, table.spentOn)],
);

export const budgets = pgTable(
  "budgets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    category: text("category").notNull(),
    monthlyLimitCents: integer("monthly_limit_cents").notNull().default(0),
  },
  (table) => [
    uniqueIndex("budgets_session_category_idx").on(table.sessionId, table.category),
  ],
);

export const pulseChecks = pgTable(
  "pulse_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    url: text("url").notNull(),
    ok: boolean("ok").notNull(),
    statusCode: integer("status_code"),
    responseMs: integer("response_ms"),
    error: text("error"),
    checkedAt: timestamp("checked_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("pulse_checks_session_idx").on(table.sessionId, table.url)],
);

export const toolUsage = pgTable(
  "tool_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("tool_usage_slug_idx").on(table.slug, table.createdAt)],
);

export type PlannerItem = typeof plannerItems.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type Budget = typeof budgets.$inferSelect;
export type PulseCheck = typeof pulseChecks.$inferSelect;

export const habits = pgTable(
  "habits",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("habits_session_idx").on(table.sessionId)],
);

export const habitChecks = pgTable(
  "habit_checks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    habitId: uuid("habit_id").notNull(),
    day: text("day").notNull(),
  },
  (table) => [uniqueIndex("habit_checks_unique_idx").on(table.habitId, table.day)],
);

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    topic: text("topic").notNull().default("General"),
    message: text("message").notNull(),
    delivered: boolean("delivered").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("contact_messages_created_idx").on(table.createdAt)],
);

export type Habit = typeof habits.$inferSelect;
export type HabitCheck = typeof habitChecks.$inferSelect;

export const pageViews = pgTable(
  "page_views",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    visitId: text("visit_id"),
    path: text("path").notNull(),
    toolSlug: text("tool_slug"),
    referrer: text("referrer"),
    country: text("country"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("page_views_created_idx").on(table.createdAt),
    index("page_views_tool_idx").on(table.toolSlug),
    index("page_views_country_idx").on(table.country, table.createdAt),
    index("page_views_session_created_idx").on(table.sessionId, table.createdAt),
    index("page_views_visit_created_idx").on(table.visitId, table.createdAt),
  ],
);

export const activeVisitors = pgTable(
  "active_visitors",
  {
    sessionId: text("session_id").primaryKey(),
    country: text("country"),
    lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("active_visitors_last_seen_idx").on(table.lastSeen)],
);

export const toolLoves = pgTable(
  "tool_loves",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id").notNull(),
    slug: text("slug").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("tool_loves_unique_idx").on(table.sessionId, table.slug)],
);

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: text("session_id"),
    kind: text("kind").notNull().default("problem"),
    toolSlug: text("tool_slug"),
    rating: integer("rating"),
    message: text("message").notNull(),
    email: text("email"),
    status: text("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("feedback_created_idx").on(table.createdAt)],
);

export type PageView = typeof pageViews.$inferSelect;
export type ToolLove = typeof toolLoves.$inferSelect;
export type Feedback = typeof feedback.$inferSelect;
