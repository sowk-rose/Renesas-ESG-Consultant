import { NextResponse } from "next/server";
import { getSiteReviewReport } from "@/lib/renesas-site-review";

/** Same cadence as the page: weekly ISR for headless / cron pings. */
export const revalidate = 604800;

export async function GET() {
  const report = await getSiteReviewReport();
  return NextResponse.json(report);
}
