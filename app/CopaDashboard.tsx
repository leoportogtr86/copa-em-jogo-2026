"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  Match,
  MatchesResponse,
} from "@/lib/domain";
import { stageLabels, statusLabels } from "@/lib/domain";

type View = "matches" | "groups" | "bracket";
type TimeMode = "mine" | "venue";

function initialParam(name: string) {
  if (typeof window === "undefined") return "";
  return new URL(window.location.href).searchParams.get(name) ?? "";
}

const roster: Record<string, Array<[string, string, string]>> = {
  A: [["MEX", "México", "🇲🇽"], ["RSA", "África do Sul", "🇿🇦"], ["KOR", "Coreia do Sul", "🇰🇷"], ["CZE", "Tchéquia", "🇨🇿"]],
  B: [["CAN", "Canadá", "🇨🇦"], ["BIH", "Bósnia", "🇧🇦"], ["QAT", "Catar", "🇶🇦"], ["SUI", "Suíça", "🇨🇭"]],
  C: [["BRA", "Brasil", "🇧🇷"], ["MAR", "Marrocos", "🇲🇦"], ["SCO", "Escócia", "🏴󠁧󠁢󠁳󠁣󠁴󠁿"], ["HAI", "Haiti", "🇭🇹"]],
  D: [["USA", "Estados Unidos", "🇺🇸"], ["PAR", "Paraguai", "🇵🇾"], ["AUS", "Austrália", "🇦🇺"], ["TUR", "Turquia", "🇹🇷"]],
  E: [["GER", "Alemanha", "🇩🇪"], ["CIV", "Costa do Marfim", "🇨🇮"], ["ECU", "Equador", "🇪🇨"], ["CUW", "Curaçao", "🇨🇼"]],
  F: [["SWE", "Suécia", "🇸🇪"], ["NED", "Países Baixos", "🇳🇱"], ["JPN", "Japão", "🇯🇵"], ["TUN", "Tunísia", "🇹🇳"]],
  G: [["BEL", "Bélgica", "🇧🇪"], ["EGY", "Egito", "🇪🇬"], ["IRN", "Irã", "🇮🇷"], ["NZL", "Nova Zelândia", "🇳🇿"]],
  H: [["ESP", "Espanha", "🇪🇸"], ["URU", "Uruguai", "🇺🇾"], ["CPV", "Cabo Verde", "🇨🇻"], ["KSA", "Arábia Saudita", "🇸🇦"]],
  I: [["FRA", "França", "🇫🇷"], ["SEN", "Senegal", "🇸🇳"], ["NOR", "Noruega", "🇳🇴"], ["IRQ", "Iraque", "🇮🇶"]],
  J: [["ARG", "Argentina", "🇦🇷"], ["AUT", "Áustria", "🇦🇹"], ["ALG", "Argélia", "🇩🇿"], ["JOR", "Jordânia", "🇯🇴"]],
  K: [["COL", "Colômbia", "🇨🇴"], ["POR", "Portugal", "🇵🇹"], ["COD", "RD Congo", "🇨🇩"], ["UZB", "Uzbequistão", "🇺🇿"]],
  L: [["ENG", "Inglaterra", "🏴󠁧󠁢󠁥󠁮󠁧󠁿"], ["CRO", "Croácia", "🇭🇷"], ["GHA", "Gana", "🇬🇭"], ["PAN", "Panamá", "🇵🇦"]],
};

const bracketRounds = [
  {
    title: "Fase de 32",
    games: [
      ["África do Sul", "Canadá", "0", "1"],
      ["Alemanha", "Paraguai", "", ""],
      ["Países Baixos", "Marrocos", "", ""],
      ["Brasil", "Japão", "", ""],
      ["França", "Suécia", "", ""],
      ["Costa do Marfim", "Noruega", "", ""],
      ["México", "Equador", "", ""],
      ["Inglaterra", "RD Congo", "", ""],
    ],
  },
  {
    title: "Oitavas",
    games: Array.from({ length: 4 }, () => ["A definir", "A definir", "", ""]),
  },
  {
    title: "Quartas",
    games: Array.from({ length: 2 }, () => ["A definir", "A definir", "", ""]),
  },
  {
    title: "Semifinal",
    games: [["A definir", "A definir", "", ""]],
  },
  {
    title: "Final",
    games: [["A definir", "A definir", "", ""]],
  },
];

function formatTime(match: Match, mode: TimeMode) {
  const timezone =
    mode === "venue"
      ? match.venue.timezone
      : Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Fortaleza";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(match.kickoffAt));
}

function formatDate(match: Match, mode: TimeMode) {
  const timezone =
    mode === "venue"
      ? match.venue.timezone
      : Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Fortaleza";
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: timezone,
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date(match.kickoffAt));
}

function normalizeSearch(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

function scoreText(match: Match) {
  const score = match.score.extraTime ?? match.score.regularTime;
  if (!score) return formatTime(match, "mine");
  return `${score.home} — ${score.away}`;
}

function MatchCard({
  match,
  mode,
  onOpen,
}: {
  match: Match;
  mode: TimeMode;
  onOpen: (match: Match) => void;
}) {
  const live = ["IN_PLAY", "PAUSED", "EXTRA_TIME", "PENALTY_SHOOTOUT"].includes(
    match.status,
  );
  const score = match.score.extraTime ?? match.score.regularTime;
  return (
    <button className="match-row" onClick={() => onOpen(match)}>
      <span className="match-no">#{match.matchNumber}</span>
      <span className="match-stage">
        {match.group ? `Grupo ${match.group}` : stageLabels[match.stage]}
      </span>
      <span className="team home-team">
        <span>{match.homeTeam?.shortName ?? match.homePlaceholder}</span>
        <span aria-hidden="true">{match.homeTeam?.flag ?? "⚑"}</span>
      </span>
      <span className="result">
        <strong>{score ? `${score.home}  ${score.away}` : formatTime(match, mode)}</strong>
        <small className={live ? "live" : ""}>
          {live && match.minute ? `${match.minute}′ · ` : ""}
          {statusLabels[match.status]}
        </small>
        {match.score.penalties && (
          <small>
            Pên. {match.score.penalties.home}–{match.score.penalties.away}
          </small>
        )}
      </span>
      <span className="team away-team">
        <span aria-hidden="true">{match.awayTeam?.flag ?? "⚑"}</span>
        <span>{match.awayTeam?.shortName ?? match.awayPlaceholder}</span>
      </span>
      <span className="venue">
        <strong>{match.venue.city}</strong>
        <small>{match.venue.name}</small>
      </span>
      <span className="chevron" aria-hidden="true">›</span>
    </button>
  );
}

function calculateStandings(matches: Match[], group: string) {
  const table = new Map(
    roster[group].map(([code, name, flag]) => [
      code,
      { code, name, flag, p: 0, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0 },
    ]),
  );
  matches
    .filter(
      (match) =>
        match.group === group &&
        ["FINISHED", "AWARDED"].includes(match.status) &&
        match.score.regularTime,
    )
    .forEach((match) => {
      const home = match.homeTeam && table.get(match.homeTeam.code);
      const away = match.awayTeam && table.get(match.awayTeam.code);
      const score = match.score.regularTime;
      if (!home || !away || !score) return;
      home.j += 1; away.j += 1;
      home.gp += score.home; home.gc += score.away;
      away.gp += score.away; away.gc += score.home;
      if (score.home > score.away) { home.v += 1; home.p += 3; away.d += 1; }
      else if (score.away > score.home) { away.v += 1; away.p += 3; home.d += 1; }
      else { home.e += 1; away.e += 1; home.p += 1; away.p += 1; }
      home.sg = home.gp - home.gc; away.sg = away.gp - away.gc;
    });
  return [...table.values()].sort(
    (a, b) => b.p - a.p || b.sg - a.sg || b.gp - a.gp || a.name.localeCompare(b.name),
  );
}

export default function CopaDashboard({
  fallback,
}: {
  fallback: MatchesResponse;
}) {
  const [payload, setPayload] = useState(fallback);
  const [view, setView] = useState<View>(() => {
    const value = initialParam("view");
    return ["matches", "groups", "bracket"].includes(value)
      ? (value as View)
      : "matches";
  });
  const [query, setQuery] = useState(() => initialParam("q"));
  const [team, setTeam] = useState(() => initialParam("team"));
  const [stage, setStage] = useState(() => initialParam("stage"));
  const [status, setStatus] = useState(() => initialParam("status"));
  const [mode, setMode] = useState<TimeMode>(() => {
    if (typeof window === "undefined") return "mine";
    return (localStorage.getItem("copa-time-mode") as TimeMode | null) ?? "mine";
  });
  const [selected, setSelected] = useState<Match | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/v1/matches", { cache: "no-store" });
      if (response.ok) setPayload((await response.json()) as MatchesResponse);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    const values = { view, q: query, team, stage, status };
    Object.entries(values).forEach(([key, value]) =>
      value ? url.searchParams.set(key, value) : url.searchParams.delete(key),
    );
    window.history.replaceState({}, "", url);
  }, [view, query, team, stage, status]);

  useEffect(() => {
    localStorage.setItem("copa-time-mode", mode);
  }, [mode]);

  useEffect(() => {
    const live = payload.data.some((match) =>
      ["IN_PLAY", "PAUSED", "EXTRA_TIME", "PENALTY_SHOOTOUT"].includes(match.status),
    );
    const interval = window.setInterval(
      () => {
        if (document.visibilityState === "visible") void load();
      },
      live ? 15_000 : 60_000,
    );
    return () => window.clearInterval(interval);
  }, [payload]);

  const filtered = useMemo(() => {
    const needle = normalizeSearch(query);
    return payload.data.filter((match) => {
      if (team && match.homeTeam?.code !== team && match.awayTeam?.code !== team) return false;
      if (stage && match.stage !== stage) return false;
      if (status && match.status !== status) return false;
      if (!needle) return true;
      return normalizeSearch([
        match.homeTeam?.name,
        match.awayTeam?.name,
        match.homeTeam?.code,
        match.awayTeam?.code,
        match.venue.city,
        match.venue.name,
      ].join(" ")).includes(needle);
    });
  }, [payload, query, team, stage, status]);

  const grouped = useMemo(() => {
    const map = new Map<string, Match[]>();
    filtered.forEach((match) => {
      const date = formatDate(match, mode);
      map.set(date, [...(map.get(date) ?? []), match]);
    });
    return [...map.entries()];
  }, [filtered, mode]);

  const clearFilters = () => {
    setQuery(""); setTeam(""); setStage(""); setStatus("");
  };

  const allTeams = Object.values(roster).flat().sort((a, b) => a[1].localeCompare(b[1]));

  return (
    <main>
      <header className="hero">
        <nav className="topbar" aria-label="Navegação principal">
          <a className="brand" href="#" aria-label="Copa 26 — início">
            <span className="brand-ball">26</span>
            <span>COPA<br /><b>EM JOGO</b></span>
          </a>
          <div className="hero-actions">
            <label className="time-control">
              <span>Horário</span>
              <select value={mode} onChange={(event) => setMode(event.target.value as TimeMode)}>
                <option value="mine">Meu horário</option>
                <option value="venue">Horário da sede</option>
              </select>
            </label>
            <button className="refresh" onClick={() => void load()} disabled={refreshing}>
              <span aria-hidden="true" className={refreshing ? "spin" : ""}>↻</span>
              {refreshing ? "Atualizando" : "Atualizar"}
            </button>
          </div>
        </nav>

        <div className="hero-copy">
          <p className="eyebrow">CANADÁ · MÉXICO · ESTADOS UNIDOS</p>
          <h1>Todos os jogos.<br /><em>Um só lugar.</em></h1>
          <p className="intro">
            Acompanhe placares, classificação e o caminho até a final da maior Copa da história.
          </p>
          <div className="stats" aria-label="Resumo da competição">
            <div><strong>104</strong><span>jogos</span></div>
            <div><strong>48</strong><span>seleções</span></div>
            <div><strong>16</strong><span>cidades</span></div>
            <div><strong>39</strong><span>dias</span></div>
          </div>
        </div>
        <div className="hero-orbit orbit-one" aria-hidden="true" />
        <div className="hero-orbit orbit-two" aria-hidden="true" />
        <span className="giant-number" aria-hidden="true">26</span>
      </header>

      <section className="dashboard">
        {payload.meta.stale && (
          <div className="data-notice" role="status">
            <span className="notice-dot" />
            <div>
              <strong>Snapshot oficial de referência</strong>
              <p>
                Exibindo {payload.meta.count} resultados publicados pela FIFA. Configure o provedor para sincronizar os 104 jogos.
              </p>
            </div>
            {payload.meta.sourceUrl && (
              <a href={payload.meta.sourceUrl} target="_blank" rel="noreferrer">Ver fonte ↗</a>
            )}
          </div>
        )}

        <div className="tabs" role="tablist" aria-label="Visões da competição">
          {([
            ["matches", "Jogos", "104"],
            ["groups", "Grupos", "A–L"],
            ["bracket", "Mata-mata", "32 → 1"],
          ] as Array<[View, string, string]>).map(([id, label, count]) => (
            <button
              key={id}
              role="tab"
              aria-selected={view === id}
              className={view === id ? "active" : ""}
              onClick={() => setView(id)}
            >
              {label}<span>{count}</span>
            </button>
          ))}
        </div>

        {view === "matches" && (
          <div className="view-panel" role="tabpanel">
            <div className="section-heading">
              <div>
                <p className="kicker">CALENDÁRIO COMPLETO</p>
                <h2>Jogos e resultados</h2>
              </div>
              <p>{filtered.length} exibidos <span>de 104 jogos</span></p>
            </div>

            <div className="filters">
              <label className="search">
                <span aria-hidden="true">⌕</span>
                <span className="sr-only">Buscar seleção, cidade ou estádio</span>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar seleção, cidade ou estádio" />
              </label>
              <label>
                <span className="sr-only">Seleção</span>
                <select value={team} onChange={(event) => setTeam(event.target.value)}>
                  <option value="">Todas as seleções</option>
                  {allTeams.map(([code, name, flag]) => <option key={code} value={code}>{flag} {name}</option>)}
                </select>
              </label>
              <label>
                <span className="sr-only">Fase</span>
                <select value={stage} onChange={(event) => setStage(event.target.value)}>
                  <option value="">Todas as fases</option>
                  {Object.entries(stageLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              <label>
                <span className="sr-only">Status</span>
                <select value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="">Todos os status</option>
                  {Object.entries(statusLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </label>
              {(query || team || stage || status) && <button className="clear" onClick={clearFilters}>Limpar</button>}
            </div>

            <div className="match-list">
              {grouped.length ? grouped.map(([date, matches]) => (
                <section key={date} className="date-group">
                  <h3><span>{date}</span><small>{matches.length} {matches.length === 1 ? "jogo" : "jogos"}</small></h3>
                  <div className="match-table" role="table" aria-label={`Jogos de ${date}`}>
                    {matches.map((match) => <MatchCard key={match.id} match={match} mode={mode} onOpen={setSelected} />)}
                  </div>
                </section>
              )) : (
                <div className="empty">
                  <span>Ø</span>
                  <h3>Nenhum jogo encontrado</h3>
                  <p>Tente remover alguns filtros para ampliar a busca.</p>
                  <button onClick={clearFilters}>Limpar filtros</button>
                </div>
              )}
            </div>
          </div>
        )}

        {view === "groups" && (
          <div className="view-panel" role="tabpanel">
            <div className="section-heading">
              <div><p className="kicker">48 SELEÇÕES</p><h2>Classificação dos grupos</h2></div>
              <p><i className="qualification" /> classificação <span>parcial do snapshot</span></p>
            </div>
            <div className="groups-grid">
              {Object.keys(roster).map((group) => (
                <article className="group-card" key={group}>
                  <h3><span>GRUPO</span> {group}</h3>
                  <table>
                    <caption className="sr-only">Classificação do Grupo {group}</caption>
                    <thead><tr><th scope="col">#</th><th scope="col">Seleção</th><th scope="col">J</th><th scope="col">SG</th><th scope="col">P</th></tr></thead>
                    <tbody>
                      {calculateStandings(payload.data, group).map((row, index) => (
                        <tr key={row.code} className={index < 2 ? "qualified" : ""}>
                          <td>{index + 1}</td>
                          <th scope="row"><span>{row.flag}</span>{row.name}</th>
                          <td>{row.j}</td><td>{row.sg > 0 ? `+${row.sg}` : row.sg}</td><td><b>{row.p}</b></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </article>
              ))}
            </div>
          </div>
        )}

        {view === "bracket" && (
          <div className="view-panel" role="tabpanel">
            <div className="section-heading">
              <div><p className="kicker">32 SELEÇÕES · 1 CAMPEÃ</p><h2>O caminho até a final</h2></div>
              <p>Role para explorar <span>→</span></p>
            </div>
            <div className="bracket-scroll" tabIndex={0} aria-label="Chave eliminatória, role horizontalmente">
              <div className="bracket">
                {bracketRounds.map((round) => (
                  <section className="round" key={round.title}>
                    <h3>{round.title}</h3>
                    <div className="round-games">
                      {round.games.map((game, index) => (
                        <button className="bracket-game" key={`${round.title}-${index}`}>
                          <span><i>{game[0] === "A definir" ? "·" : "⚑"}</i>{game[0]}<b>{game[2]}</b></span>
                          <span><i>{game[1] === "A definir" ? "·" : "⚑"}</i>{game[1]}<b>{game[3]}</b></span>
                          <small>Jogo {73 + index}</small>
                        </button>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </div>
            <div className="bracket-note">Participantes pendentes são mostrados como “A definir”; o sistema nunca infere classificados.</div>
          </div>
        )}
      </section>

      <footer>
        <div className="brand footer-brand"><span className="brand-ball">26</span><span>COPA<br /><b>EM JOGO</b></span></div>
        <p>Dados operacionais preparados para Sportmonks · Referência editorial FIFA</p>
        <p>Feito para quem vive futebol.</p>
      </footer>

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelected(null)}>
          <section className="match-modal" role="dialog" aria-modal="true" aria-labelledby="match-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)} aria-label="Fechar detalhes">×</button>
            <p className="kicker">JOGO {selected.matchNumber} · {selected.group ? `GRUPO ${selected.group}` : stageLabels[selected.stage].toUpperCase()}</p>
            <h2 id="match-title">{selected.homeTeam?.name} × {selected.awayTeam?.name}</h2>
            <div className="modal-score">
              <span>{selected.homeTeam?.flag}<b>{selected.homeTeam?.shortName}</b></span>
              <strong>{scoreText(selected)}</strong>
              <span>{selected.awayTeam?.flag}<b>{selected.awayTeam?.shortName}</b></span>
            </div>
            <dl>
              <div><dt>Status</dt><dd>{statusLabels[selected.status]}</dd></div>
              <div><dt>Data</dt><dd>{formatDate(selected, mode)}, {formatTime(selected, mode)}</dd></div>
              <div><dt>Local</dt><dd>{selected.venue.name}, {selected.venue.city}</dd></div>
              <div><dt>Fonte</dt><dd>{payload.meta.source}</dd></div>
            </dl>
            <p className="modal-source">Última atualização: {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(payload.meta.lastSuccessfulSyncAt))}</p>
          </section>
        </div>
      )}
    </main>
  );
}
