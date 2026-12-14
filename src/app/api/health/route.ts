import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await db.execute(sql`
      SELECT
        to_regclass('planner_items') IS NOT NULL AS planner_items,
        to_regclass('notes') IS NOT NULL AS notes,
        to_regclass('expenses') IS NOT NULL AS expenses,
        to_regclass('budgets') IS NOT NULL AS budgets,
        to_regclass('pulse_checks') IS NOT NULL AS pulse_checks,
        to_regclass('tool_usage') IS NOT NULL AS tool_usage,
        to_regclass('habits') IS NOT NULL AS habits,
        to_regclass('habit_checks') IS NOT NULL AS habit_checks,
        to_regclass('contact_messages') IS NOT NULL AS contact_messages,
        to_regclass('page_views') IS NOT NULL AS page_views,
        to_regclass('active_visitors') IS NOT NULL AS active_visitors,
        to_regclass('tool_loves') IS NOT NULL AS tool_loves,
        to_regclass('feedback') IS NOT NULL AS feedback,
        (
          SELECT count(*) = 2
          FROM information_schema.columns
          WHERE table_schema = current_schema()
            AND table_name = 'page_views'
            AND column_name IN ('visit_id', 'country')
        ) AS analytics_columns
    `);
    const schema = result.rows[0] as Record<string, boolean> | undefined;
    const missing = Object.entries(schema ?? {})
      .filter(([, exists]) => !exists)
      .map(([name]) => name);

    if (missing.length > 0) {
      return Response.json(
        {
          ok: false,
          error: "Database schema is incomplete. Run `npm run db:migrate`.",
          missing,
        },
        { status: 503 },
      );
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { ok: false, error: "Database connection failed." },
      { status: 500 },
    );
  }
}
