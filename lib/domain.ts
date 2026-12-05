export type MatchStatus =
  | "SCHEDULED"
  | "TIMED"
  | "WARMUP"
  | "IN_PLAY"
  | "PAUSED"
  | "EXTRA_TIME"
  | "PENALTY_SHOOTOUT"
  | "FINISHED"
  | "POSTPONED"
  | "SUSPENDED"
  | "CANCELLED"
  | "AWARDED"
  | "UNKNOWN";

export type MatchStage =
  | "GROUP_STAGE"
  | "ROUND_OF_32"
  | "ROUND_OF_16"
  | "QUARTER_FINALS"
  | "SEMI_FINALS"
  | "THIRD_PLACE"
  | "FINAL";

export type Team = {
  id: string;
  name: string;
  shortName: string;
  code: string;
  flag: string;
};

export type ScorePair = { home: number; away: number };

export type Match = {
  id: string;
  providerMatchId: string;
  matchNumber: number;
  kickoffAt: string;
  stage: MatchStage;
  group: string | null;
  status: MatchStatus;
  homeTeam: Team | null;
  awayTeam: Team | null;
  homePlaceholder?: string | null;
  awayPlaceholder?: string | null;
  score: {
    halfTime: ScorePair | null;
    regularTime: ScorePair | null;
    extraTime: ScorePair | null;
    penalties: ScorePair | null;
  };
  venue: {
    name: string;
    city: string;
    countryCode: "CAN" | "MEX" | "USA";
    timezone: string;
  };
  minute: number | null;
  winnerTeamId: string | null;
  providerUpdatedAt: string;
};

export type MatchesResponse = {
  data: Match[];
  meta: {
    count: number;
    expectedCount: 104;
    competition: string;
    source: string;
    sourceUrl?: string;
    lastSuccessfulSyncAt: string;
    stale: boolean;
    configured: boolean;
  };
};

export const statusLabels: Record<MatchStatus, string> = {
  SCHEDULED: "Agendado",
  TIMED: "Confirmado",
  WARMUP: "Em breve",
  IN_PLAY: "Ao vivo",
  PAUSED: "Intervalo",
  EXTRA_TIME: "Prorrogação",
  PENALTY_SHOOTOUT: "Pênaltis",
  FINISHED: "Encerrado",
  POSTPONED: "Adiado",
  SUSPENDED: "Suspenso",
  CANCELLED: "Cancelado",
  AWARDED: "Resultado administrativo",
  UNKNOWN: "Status indisponível",
};

export const stageLabels: Record<MatchStage, string> = {
  GROUP_STAGE: "Fase de grupos",
  ROUND_OF_32: "Fase de 32",
  ROUND_OF_16: "Oitavas de final",
  QUARTER_FINALS: "Quartas de final",
  SEMI_FINALS: "Semifinais",
  THIRD_PLACE: "Terceiro lugar",
  FINAL: "Final",
};

