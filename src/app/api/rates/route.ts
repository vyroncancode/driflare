import { NextResponse } from "next/server";

export const revalidate = 3600;

export async function GET(request: Request) {
  const base = (new URL(request.url).searchParams.get("base") ?? "USD").toUpperCase().slice(0, 3);

  try {
    const response = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) throw new Error(`Rate service responded ${response.status}`);
    const payload = (await response.json()) as {
      result?: string;
      base_code?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    if (payload.result !== "success" || !payload.rates) {
      throw new Error("The rate service returned no rates");
    }
    return NextResponse.json({
      base: payload.base_code ?? base,
      date: payload.time_last_update_utc ?? new Date().toUTCString(),
      rates: payload.rates,
    });
  } catch (cause) {
    return NextResponse.json(
      {
        error:
          cause instanceof Error
            ? `Could not load rates: ${cause.message}`
            : "Could not load rates",
      },
      { status: 502 },
    );
  }
}
