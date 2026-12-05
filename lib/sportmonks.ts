import type {
  Match,
  MatchesResponse,
  MatchStage,
  MatchStatus,
  ScorePair,
  Team,
} from "./domain";

type ProviderEntity = Record<string, unknown>;

const statusMap: Record<string, MatchStatus> = {
  NS: "SCHEDULED",
  TBA: "SCHEDULED",
  LIVE: "IN_PLAY",
  HT: "PAUSED",
  FT: "FINISHED",
  AET: "FINISHED",
  PEN_LIVE: "PENALTY_SHOOTOUT",
  FT_PEN: "FINISHED",
  POSTP: "POSTPONED",
  SUSP: "SUSPENDED",
  CANCL: "CANCELLED",
  AWARDED: "AWARDED",
};

function array(value: unknown): ProviderEntity[] {
  return Array.isArray(value) ? (value as ProviderEntity[]) : [];
}

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function number(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function participant(raw: ProviderEntity): Team {
  const meta = (raw.meta ?? {}) as ProviderEntity;
  return {
    id: String(raw.id),
    name: text(raw.name, "Seleção a definir"),
    shortName: text(raw.short_code, text(raw.name, "A definir")),
    code: text(raw.short_code, "---"),
    flag: text(meta.flag_emoji, "⚑"),
  };
}

function scorePair(
  scores: ProviderEntity[],
  description: string,
): ScorePair | null {
  const entry = scores.find((score) => score.description === description);
  if (!entry) return null;
  const score = (entry.score ?? {}) as ProviderEntity;
  const home = number(score.goals ?? score.home);
  const away = number(score.away);
  return home === null || away === null ? null : { home, away };
}

function stageFrom(raw: ProviderEntity): MatchStage {
  const label = text(((raw.stage ?? {}) as ProviderEntity).name).toLowerCase();
  if (label.includes("round of 32")) return "ROUND_OF_32";
  if (label.includes("round of 16")) return "ROUND_OF_16";
  if (label.includes("quarter")) return "QUARTER_FINALS";
  if (label.includes("semi")) return "SEMI_FINALS";
  if (label.includes("third")) return "THIRD_PLACE";
  if (label.includes("final")) return "FINAL";
  return "GROUP_STAGE";
}

function normalizeMatch(raw: ProviderEntity, index: number): Match {
  const participants = array(raw.participants);
  const homeRaw =
    participants.find(
      (item) => ((item.meta ?? {}) as ProviderEntity).location === "home",
    ) ?? participants[0];
  const awayRaw =
    participants.find(
      (item) => ((item.meta ?? {}) as ProviderEntity).location === "away",
    ) ?? participants[1];
  const state = (raw.state ?? {}) as ProviderEntity;
  const venue = (raw.venue ?? {}) as ProviderEntity;
  const scores = array(raw.scores);
  const stage = stageFrom(raw);
  const homeTeam = homeRaw ? participant(homeRaw) : null;
  const awayTeam = awayRaw ? participant(awayRaw) : null;
  const regularTime =
    scorePair(scores, "CURRENT") ??
    scorePair(scores, "2ND_HALF") ??
    scorePair(scores, "FULLTIME");
  const penalties = scorePair(scores, "PENALTIES");
  const matchNumber =
    number(((raw.metadata ?? {}) as ProviderEntity).match_number) ??
    number(raw.round_id) ??
    index + 1;

  return {
    id: `sm-${String(raw.id)}`,
    providerMatchId: String(raw.id),
    matchNumber,
    kickoffAt: text(raw.starting_at, new Date().toISOString()).replace(" ", "T") + (text(raw.starting_at).includes("Z") ? "" : "Z"),
    stage,
    group:
      stage === "GROUP_STAGE"
        ? text(((raw.group ?? {}) as ProviderEntity).name).replace(/^Group\s+/i, "") || null
        : null,
    status: statusMap[text(state.short_name)] ?? "UNKNOWN",
    homeTeam,
    awayTeam,
    homePlaceholder: homeTeam ? null : "Participante a definir",
    awayPlaceholder: awayTeam ? null : "Participante a definir",
    score: {
      halfTime: scorePair(scores, "1ST_HALF"),
      regularTime,
      extraTime: scorePair(scores, "EXTRA_TIME"),
      penalties,
    },
    venue: {
      name: text(venue.name, "Local a definir"),
      city: text(venue.city_name, "Cidade a definir"),
      countryCode: "USA",
      timezone: text(venue.timezone, "America/New_York"),
    },
    minute: number(raw.minute),
    winnerTeamId:
      regularTime && homeTeam && awayTeam
        ? regularTime.home > regularTime.away
          ? homeTeam.id
          : regularTime.away > regularTime.home
            ? awayTeam.id
            : penalties
              ? penalties.home > penalties.away
                ? homeTeam.id
                : awayTeam.id
              : null
        : null,
    providerUpdatedAt: text(raw.updated_at, new Date().toISOString()),
  };
}

export async function fetchWorldCupMatches(): Promise<MatchesResponse | null> {
  const token = process.env.SPORTMONKS_API_TOKEN;
  if (!token) return null;
  const league = process.env.SPORTMONKS_LEAGUE_ID || "732";
  const url = new URL("https://api.sportmonks.com/v3/football/fixtures");
  url.searchParams.set("api_token", token);
  url.searchParams.set("filters", `fixtureLeagues:${league}`);
  url.searchParams.set(
    "include",
    "participants;scores;state;venue;stage;group;metadata",
  );
  url.searchParams.set("per_page", "150");

  const response = await fetch(url, {
    signal: AbortSignal.timeout(5000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`SPORTMONKS_${response.status}`);
  }
  const payload = (await response.json()) as ProviderEntity;
  const matches = array(payload.data)
    .map(normalizeMatch)
    .sort(
      (a, b) =>
        Date.parse(a.kickoffAt) - Date.parse(b.kickoffAt) ||
        a.matchNumber - b.matchNumber,
    );
  if (matches.length === 0) throw new Error("SPORTMONKS_EMPTY");
  return {
    data: matches,
    meta: {
      count: matches.length,
      expectedCount: 104,
      competition: "Copa do Mundo FIFA 2026",
      source: "Sportmonks Football API",
      lastSuccessfulSyncAt: new Date().toISOString(),
      stale: false,
      configured: true,
    },
  };
}

