import type { Match, MatchesResponse, Team } from "./domain";

const teams: Record<string, Team> = {
  MEX: { id: "mex", name: "México", shortName: "México", code: "MEX", flag: "🇲🇽" },
  RSA: { id: "rsa", name: "África do Sul", shortName: "África do Sul", code: "RSA", flag: "🇿🇦" },
  KOR: { id: "kor", name: "Coreia do Sul", shortName: "Coreia", code: "KOR", flag: "🇰🇷" },
  CZE: { id: "cze", name: "Tchéquia", shortName: "Tchéquia", code: "CZE", flag: "🇨🇿" },
  CAN: { id: "can", name: "Canadá", shortName: "Canadá", code: "CAN", flag: "🇨🇦" },
  BIH: { id: "bih", name: "Bósnia e Herzegovina", shortName: "Bósnia", code: "BIH", flag: "🇧🇦" },
  USA: { id: "usa", name: "Estados Unidos", shortName: "EUA", code: "USA", flag: "🇺🇸" },
  PAR: { id: "par", name: "Paraguai", shortName: "Paraguai", code: "PAR", flag: "🇵🇾" },
  HAI: { id: "hai", name: "Haiti", shortName: "Haiti", code: "HAI", flag: "🇭🇹" },
  SCO: { id: "sco", name: "Escócia", shortName: "Escócia", code: "SCO", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿" },
  AUS: { id: "aus", name: "Austrália", shortName: "Austrália", code: "AUS", flag: "🇦🇺" },
  TUR: { id: "tur", name: "Turquia", shortName: "Turquia", code: "TUR", flag: "🇹🇷" },
  BRA: { id: "bra", name: "Brasil", shortName: "Brasil", code: "BRA", flag: "🇧🇷" },
  MAR: { id: "mar", name: "Marrocos", shortName: "Marrocos", code: "MAR", flag: "🇲🇦" },
  QAT: { id: "qat", name: "Catar", shortName: "Catar", code: "QAT", flag: "🇶🇦" },
  SUI: { id: "sui", name: "Suíça", shortName: "Suíça", code: "SUI", flag: "🇨🇭" },
  CIV: { id: "civ", name: "Costa do Marfim", shortName: "C. do Marfim", code: "CIV", flag: "🇨🇮" },
  ECU: { id: "ecu", name: "Equador", shortName: "Equador", code: "ECU", flag: "🇪🇨" },
  GER: { id: "ger", name: "Alemanha", shortName: "Alemanha", code: "GER", flag: "🇩🇪" },
  CUW: { id: "cuw", name: "Curaçao", shortName: "Curaçao", code: "CUW", flag: "🇨🇼" },
  NED: { id: "ned", name: "Países Baixos", shortName: "Países Baixos", code: "NED", flag: "🇳🇱" },
  JPN: { id: "jpn", name: "Japão", shortName: "Japão", code: "JPN", flag: "🇯🇵" },
  SWE: { id: "swe", name: "Suécia", shortName: "Suécia", code: "SWE", flag: "🇸🇪" },
  TUN: { id: "tun", name: "Tunísia", shortName: "Tunísia", code: "TUN", flag: "🇹🇳" },
};

const result = (
  matchNumber: number,
  date: string,
  group: string,
  home: string,
  away: string,
  homeScore: number,
  awayScore: number,
  venue: string,
  city: string,
  countryCode: "CAN" | "MEX" | "USA",
  timezone: string,
): Match => ({
  id: `snapshot-${matchNumber}`,
  providerMatchId: `fifa-snapshot-${matchNumber}`,
  matchNumber,
  kickoffAt: date,
  stage: "GROUP_STAGE",
  group,
  status: "FINISHED",
  homeTeam: teams[home],
  awayTeam: teams[away],
  score: {
    halfTime: null,
    regularTime: { home: homeScore, away: awayScore },
    extraTime: null,
    penalties: null,
  },
  venue: { name: venue, city, countryCode, timezone },
  minute: null,
  winnerTeamId:
    homeScore === awayScore
      ? null
      : homeScore > awayScore
        ? teams[home].id
        : teams[away].id,
  providerUpdatedAt: "2026-06-22T12:00:00Z",
});

// Snapshot editorial de resultados publicados pela FIFA. Serve como fallback
// transparente; nunca é rotulado como ao vivo ou como calendário completo.
export const officialSnapshot: MatchesResponse = {
  data: [
    result(1, "2026-06-11T19:00:00Z", "A", "MEX", "RSA", 2, 0, "Estádio Cidade do México", "Cidade do México", "MEX", "America/Mexico_City"),
    result(2, "2026-06-12T02:00:00Z", "A", "KOR", "CZE", 2, 1, "Estádio Guadalajara", "Guadalajara", "MEX", "America/Mexico_City"),
    result(3, "2026-06-12T19:00:00Z", "B", "CAN", "BIH", 1, 1, "Estádio Toronto", "Toronto", "CAN", "America/Toronto"),
    result(4, "2026-06-13T01:00:00Z", "D", "USA", "PAR", 4, 1, "Estádio Los Angeles", "Los Angeles", "USA", "America/Los_Angeles"),
    result(5, "2026-06-13T19:00:00Z", "C", "HAI", "SCO", 0, 1, "Estádio Boston", "Boston", "USA", "America/New_York"),
    result(6, "2026-06-13T22:00:00Z", "D", "AUS", "TUR", 2, 0, "BC Place Vancouver", "Vancouver", "CAN", "America/Vancouver"),
    result(7, "2026-06-14T01:00:00Z", "C", "BRA", "MAR", 1, 1, "Estádio Nova York/Nova Jersey", "Nova York/Nova Jersey", "USA", "America/New_York"),
    result(8, "2026-06-14T04:00:00Z", "B", "QAT", "SUI", 1, 1, "Estádio San Francisco Bay Area", "San Francisco", "USA", "America/Los_Angeles"),
    result(9, "2026-06-14T17:00:00Z", "E", "CIV", "ECU", 1, 0, "Estádio Filadélfia", "Filadélfia", "USA", "America/New_York"),
    result(10, "2026-06-14T20:00:00Z", "E", "GER", "CUW", 7, 1, "Estádio Houston", "Houston", "USA", "America/Chicago"),
    result(11, "2026-06-14T23:00:00Z", "F", "NED", "JPN", 2, 2, "Estádio Dallas", "Dallas", "USA", "America/Chicago"),
    result(12, "2026-06-15T02:00:00Z", "F", "SWE", "TUN", 5, 1, "Estádio Monterrey", "Monterrey", "MEX", "America/Monterrey"),
  ],
  meta: {
    count: 12,
    expectedCount: 104,
    competition: "Copa do Mundo FIFA 2026",
    source: "Snapshot editorial FIFA",
    sourceUrl:
      "https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/match-schedule-fixtures-results-teams-stadiums",
    lastSuccessfulSyncAt: "2026-06-22T12:00:00Z",
    stale: true,
    configured: false,
  },
};

