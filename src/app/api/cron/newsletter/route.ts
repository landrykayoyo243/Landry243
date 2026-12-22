import { NextResponse } from "next/server";
import {
  getPublicBaseUrl,
  processDueScheduledCampaigns,
} from "@/lib/newsletter";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization") || "";

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const processed = await processDueScheduledCampaigns(
    getPublicBaseUrl(request.url)
  );
  return NextResponse.json({ ok: true, processed });
}
