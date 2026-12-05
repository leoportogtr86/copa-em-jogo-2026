import { NextRequest, NextResponse } from "next/server";
import { fetchWorldCupMatches } from "@/lib/sportmonks";
import { officialSnapshot } from "@/lib/official-snapshot";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const response = (await fetchWorldCupMatches()) ?? officialSnapshot;

    const params = request.nextUrl.searchParams;
    const team = params.get("team")?.toUpperCase();
    const stage = params.get("stage");
    const group = params.get("group")?.toUpperCase();
    const status = params.get("status");
    const search = params
      .get("q")
      ?.normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();

    const data = response.data.filter((match) => {
      if (
        team &&
        match.homeTeam?.code !== team &&
        match.awayTeam?.code !== team
      )
        return false;
      if (stage && match.stage !== stage) return false;
      if (group && match.group !== group) return false;
      if (status && match.status !== status) return false;
      if (search) {
        const haystack = [
          match.homeTeam?.name,
          match.homeTeam?.code,
          match.awayTeam?.name,
          match.awayTeam?.code,
          match.venue.city,
          match.venue.name,
        ]
          .join(" ")
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "")
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const body = JSON.stringify({
      ...response,
      data,
      meta: { ...response.meta, count: data.length },
    });
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(body),
    );
    const etag = `"${Array.from(new Uint8Array(digest))
      .slice(0, 8)
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")}"`;
    if (request.headers.get("if-none-match") === etag) {
      return new NextResponse(null, { status: 304, headers: { ETag: etag } });
    }
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        ETag: etag,
        "Cache-Control":
          "public, max-age=10, stale-while-revalidate=20",
      },
    });
  } catch {
    return NextResponse.json(officialSnapshot, {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        "X-Data-Stale": "true",
      },
    });
  }
}
