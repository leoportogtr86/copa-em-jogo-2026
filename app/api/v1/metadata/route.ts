import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    competition: "Copa do Mundo FIFA 2026",
    expectedMatchCount: 104,
    providerConfigured: Boolean(process.env.SPORTMONKS_API_TOKEN),
    timezoneFallback: "America/Fortaleza",
    capabilities: ["matches", "groups", "bracket"],
  });
}
