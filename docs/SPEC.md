# Spec — Tabela Interativa da Copa do Mundo FIFA 2026

**Status:** pronta para implementação  
**Versão:** 1.0.0  
**Última revisão:** 26 de julho de 2026  
**Idioma principal:** português do Brasil (`pt-BR`)  
**Fuso padrão de exibição:** `America/Fortaleza`  

---

## 1. Resumo

Construir uma aplicação web responsiva que reúna as 104 partidas da Copa do Mundo FIFA 2026, com placares reais, situação de cada jogo, classificação dos 12 grupos e chave do mata-mata.

A experiência principal é uma tabela cronológica pesquisável e filtrável. Os dados devem vir de uma fonte esportiva confiável, passar pelo backend da aplicação e informar ao usuário quando foram atualizados. Nenhum placar fictício pode ser apresentado como real.

A competição tem 48 seleções, 104 jogos e 16 cidades-sede, com partidas entre 11 de junho e 19 de julho de 2026. A página oficial da FIFA é a referência editorial para conferência de calendário, locais e resultados.

## 2. Objetivos

- Exibir todos os jogos da competição em uma única experiência navegável.
- Manter placares e estados das partidas sincronizados com dados reais.
- Permitir que o usuário encontre rapidamente jogos por seleção, fase, grupo, data, cidade ou status.
- Mostrar horários no fuso do usuário, com opção de alternar para o horário da sede.
- Exibir classificação dos grupos e chave eliminatória coerentes com os resultados.
- Ser rápida, acessível e útil em telas pequenas.
- Continuar exibindo a última versão válida dos dados durante falhas temporárias do provedor.

## 3. Não objetivos do MVP

- Transmitir vídeo ou áudio das partidas.
- Exibir odds, apostas ou previsões.
- Permitir edição pública de resultados.
- Criar contas, bolões, comentários ou notificações push.
- Reproduzir textos, marcas, fotos ou escudos sem licença.
- Calcular classificação como fonte primária quando o provedor já entrega classificação oficial; o cálculo local serve para validação e contingência.

## 4. Público e principais necessidades

### 4.1 Torcedor casual

Quer saber quando é o próximo jogo, o placar e onde assistir à progressão da competição.

### 4.2 Torcedor de uma seleção

Quer filtrar todos os jogos de seu país e acompanhar a posição no grupo ou caminho no mata-mata.

### 4.3 Usuário acompanhando ao vivo

Quer ver placar, minuto/status e atualização automática sem recarregar a página.

### 4.4 Usuário consultando o histórico

Quer navegar por datas e fases, conferir placares finais e entender resultados após prorrogação ou pênaltis.

## 5. Escopo funcional

### 5.1 Navegação principal

A aplicação deve ter três visões:

1. **Jogos** — lista/tabela completa das 104 partidas.
2. **Grupos** — classificação dos grupos A a L.
3. **Mata-mata** — chave da fase de 32 até a final e disputa de terceiro lugar.

No celular, as visões aparecem como abas roláveis. Em desktop, ficam no topo e permanecem visíveis durante a rolagem.

### 5.2 Cabeçalho

Deve conter:

- nome do produto;
- competição e edição;
- resumo contextual, por exemplo “104 jogos · 48 seleções”;
- indicador global de atualização;
- alternância de fuso horário;
- botão “Atualizar”;
- seletor de tema, caso tema escuro seja implementado.

O indicador de atualização deve usar texto completo, como “Atualizado há 35 segundos”, sem depender apenas de cor ou ícone.

### 5.3 Visão Jogos

#### 5.3.1 Organização

Por padrão, os jogos são agrupados por data local e ordenados por horário crescente. Um cabeçalho de data informa dia da semana e data completa.

A ordenação deve ser estável:

1. `kickoffAt`;
2. número oficial da partida;
3. identificador interno.

O estado da navegação deve ser refletido na URL para permitir compartilhamento, por exemplo:

```text
/?view=matches&team=BRA&stage=GROUP_STAGE&status=FINISHED&date=2026-06-19
```

#### 5.3.2 Colunas no desktop

| Coluna | Conteúdo |
|---|---|
| Nº | Número oficial da partida, de 1 a 104 |
| Data/hora | Data e hora no fuso selecionado |
| Fase | Grupo A–L ou fase eliminatória |
| Mandante | Bandeira licenciada/emoji acessível, nome e código |
| Placar/status | Placar real ou horário, com status |
| Visitante | Bandeira licenciada/emoji acessível, nome e código |
| Local | estádio e cidade |
| Ação | abrir detalhes |

No celular, cada linha vira um card. Ordem do conteúdo: status, seleções e placar, data/hora, fase e local.

#### 5.3.3 Filtros

Os filtros devem ser combináveis:

- busca textual por seleção, cidade ou estádio;
- seleção;
- fase;
- grupo;
- data;
- cidade-sede;
- status: agendado, ao vivo, encerrado, adiado/cancelado;
- opção “Somente favoritos” fica fora do MVP.

Regras:

- aplicar sem recarregar a página;
- mostrar quantidade de resultados;
- exibir filtros ativos como chips removíveis;
- oferecer “Limpar filtros”;
- manter os filtros na URL;
- não alterar a ordem cronológica padrão;
- busca deve ignorar caixa e acentos;
- grupo só fica habilitado quando a fase de grupos estiver no escopo.

#### 5.3.4 Status da partida

Mapeamento visual canônico:

| Estado interno | Rótulo `pt-BR` | Comportamento |
|---|---|---|
| `SCHEDULED` | Agendado | mostra horário |
| `TIMED` | Confirmado | mostra horário |
| `WARMUP` | Em breve | atualiza em frequência de jogo |
| `IN_PLAY` | Ao vivo | mostra minuto/período quando disponível |
| `PAUSED` | Intervalo | mantém placar |
| `EXTRA_TIME` | Prorrogação | mostra placar e período |
| `PENALTY_SHOOTOUT` | Pênaltis | mostra placar e disputa |
| `FINISHED` | Encerrado | mostra resultado final |
| `POSTPONED` | Adiado | não mostra resultado inventado |
| `SUSPENDED` | Suspenso | mantém último placar confirmado |
| `CANCELLED` | Cancelado | não computa classificação |
| `AWARDED` | Resultado administrativo | identifica explicitamente |

Estados desconhecidos recebidos do provedor devem ser persistidos no payload bruto, registrados em observabilidade e apresentados como “Status indisponível”, nunca convertidos silenciosamente em “Encerrado”.

#### 5.3.5 Placar

- Durante tempo regulamentar, exibir `home.regular` × `away.regular`.
- Após prorrogação, o placar principal deve ser o total após prorrogação e incluir “após prorrogação”.
- Em decisão por pênaltis, exibir o placar do jogo e, em linha secundária, `Pênaltis X–Y`.
- Não somar cobranças de pênaltis ao placar do jogo.
- Partida agendada não deve exibir `0–0`; deve exibir horário ou “A definir”.
- Resultado administrativo deve ser identificado e computado conforme o dado oficial.
- Se o provedor corrigir um placar, a correção substitui o valor anterior e gera registro de auditoria.

#### 5.3.6 Detalhes da partida

Ao abrir uma partida, usar página ou painel lateral com URL própria:

```text
/jogos/{matchNumber}-{homeSlug}-{awaySlug}
```

Exibir:

- fase, grupo e número;
- status e última atualização;
- seleções e placar;
- placar no intervalo, tempo regulamentar, prorrogação e pênaltis quando disponíveis;
- data/hora no fuso escolhido e fuso da sede;
- estádio, cidade e país;
- linha do tempo de gols, cartões e substituições apenas se contratados e disponíveis;
- fonte do dado;
- mensagem clara quando detalhes adicionais não estiverem disponíveis.

### 5.4 Visão Grupos

Exibir 12 tabelas, de A a L, com quatro seleções por grupo.

Colunas:

| Sigla | Significado |
|---|---|
| P | pontos |
| J | jogos |
| V | vitórias |
| E | empates |
| D | derrotas |
| GP | gols pró |
| GC | gols contra |
| SG | saldo de gols |

Requisitos:

- classificação oficial do provedor é a fonte de exibição preferencial;
- destacar visualmente as posições classificadas;
- identificar terceiros colocados que avançaram;
- incluir legenda textual para os destaques;
- permitir filtrar jogos ao selecionar uma equipe;
- não recalcular partidas canceladas, suspensas ou ainda não encerradas;
- conferir a tabela oficial da FIFA quando houver empate que dependa de critérios além dos campos disponíveis.

#### 5.4.1 Validação local da classificação

O backend calcula uma tabela de conferência a partir de jogos `FINISHED` e `AWARDED`:

```text
pontos = vitórias × 3 + empates
saldo = gols_pró - gols_contra
```

Ordenação de conferência:

1. pontos;
2. saldo de gols;
3. gols pró;
4. critérios oficiais de desempate restantes, na ordem definida pelo regulamento vigente.

Se a classificação calculada divergir da oficial:

- exibir a classificação oficial;
- emitir alerta operacional;
- armazenar o snapshot divergente;
- impedir que o cliente “corrija” a tabela por conta própria.

### 5.5 Visão Mata-mata

A chave deve representar:

- fase de 32;
- oitavas de final;
- quartas de final;
- semifinais;
- disputa de terceiro lugar;
- final.

Requisitos:

- mostrar número da partida, seleções, placar e vencedor;
- representar vagas ainda não definidas com o placeholder oficial recebido do provedor;
- atualizar automaticamente os participantes quando confirmados;
- não inferir participantes futuros no cliente;
- permitir selecionar uma partida e abrir seus detalhes;
- oferecer alternativa linear acessível à representação visual;
- permitir rolagem horizontal em telas pequenas sem quebrar o restante da página.

## 6. Estados de interface

### 6.1 Carregamento inicial

- Exibir skeleton compatível com o layout final.
- Não exibir tabela vazia piscando.
- Manter o cabeçalho e os controles não dependentes de dados.

### 6.2 Atualização em segundo plano

- Manter dados atuais visíveis.
- Mostrar atividade discreta no indicador de atualização.
- Não bloquear filtros ou navegação.

### 6.3 Sem resultados para filtros

Mensagem: “Nenhum jogo corresponde aos filtros selecionados.”  
Ação: “Limpar filtros”.

### 6.4 Sem dados válidos

Mensagem: “Não foi possível carregar os jogos agora.”  
Ações: “Tentar novamente” e, quando houver cache, “Ver última atualização disponível”.

### 6.5 Dados desatualizados

Se a última sincronização válida exceder o limite definido na seção 10:

- manter os dados em tela;
- mostrar banner “Dados possivelmente desatualizados”;
- informar data e hora exatas da última sincronização;
- nunca rotular a informação como “ao vivo”.

### 6.6 Fonte parcial

Se jogos carregarem, mas grupos ou eventos falharem, a aplicação permanece utilizável e identifica apenas a seção afetada.

## 7. Fonte de dados reais

### 7.1 Política

1. **Referência editorial:** página oficial de jogos e resultados da FIFA.
2. **Fonte operacional recomendada:** Sportmonks Football API v3, competição World Cup (`league_id=732`), mediante plano/licença que cubra a Copa 2026.
3. **Fonte operacional alternativa:** football-data.org v4, competição `WC`, somente após validar cobertura, latência, limites e direitos para a temporada 2026.
4. **Fallback controlado:** snapshot interno da última sincronização válida.

O frontend nunca acessa o provedor diretamente. A chave fica apenas no servidor. Scraping da página da FIFA não faz parte da solução de produção sem autorização explícita.

### 7.2 Validação antes do desenvolvimento

O responsável técnico deve concluir e registrar:

- confirmação de que o plano contratado inclui os 104 jogos;
- permissão de armazenamento, cache e exibição pública;
- SLA e limite de requisições;
- disponibilidade de placar ao vivo, fase, grupo, sede e classificação;
- identificadores definitivos da liga e temporada;
- política de uso de imagens, escudos e bandeiras;
- procedimento de suporte para correções.

### 7.3 Endpoints esperados do provedor recomendado

Exemplos conceituais, sujeitos à versão contratada:

```text
GET /v3/football/fixtures?filters=fixtureLeagues:732&include=participants;scores;state;venue;stage;group;round
GET /v3/football/livescores/latest?filters=fixtureLeagues:732&include=participants;scores;state
GET /v3/football/standings/seasons/{seasonId}
GET /v3/football/fixtures/{fixtureId}?include=participants;scores;events;periods;venue;state
```

### 7.4 Reconciliação

- `providerMatchId` é imutável e único por provedor.
- `matchNumber` deve ser validado como inteiro entre 1 e 104 e único na competição.
- Participantes são associados por `providerTeamId`, nunca apenas pelo nome.
- Datas são armazenadas em UTC.
- O payload bruto mais recente fica disponível para auditoria, com retenção definida pela equipe.
- Atualizações fora de ordem são descartadas usando `providerUpdatedAt` ou versão equivalente.
- Alterações de placar, status, horário ou local geram registro de auditoria.
- Uma sincronização só é publicada depois de passar pelas validações de integridade.

### 7.5 Integridade mínima do conjunto

O dataset publicável deve satisfazer:

- exatamente 104 partidas únicas quando o calendário completo estiver disponível;
- números de 1 a 104 sem duplicidade;
- data, fase e status presentes em todas;
- duas referências de participante ou placeholders válidos;
- nenhum placar negativo;
- pênaltis somente em fase eliminatória;
- final e disputa de terceiro lugar representadas;
- datas dentro da janela oficial, salvo adiamento confirmado;
- códigos de equipe consistentes em jogos, grupos e chave.

Falha em uma validação não apaga a versão válida anterior.

## 8. Arquitetura proposta

```text
Provedor esportivo
        |
        v
Job de ingestão/polling ----> log e métricas
        |
        v
Normalização + validação ----> payload bruto/auditoria
        |
        v
Banco de dados + cache
        |
        v
API da aplicação
        |
        v
Frontend responsivo
```

### 8.1 Componentes

- **Ingestor:** consulta calendário, placares, status e classificação.
- **Normalizador:** converte o formato externo para o domínio interno.
- **Validador:** protege contra dados incompletos ou regressões.
- **Persistência:** armazena entidades normalizadas e histórico mínimo.
- **Cache:** reduz latência e uso da API externa.
- **API pública da aplicação:** entrega apenas os campos necessários.
- **Frontend:** filtra, ordena e renderiza sem possuir regras de negócio oficiais.

### 8.2 Stack sugerida

A spec não obriga uma stack. Para este repositório Node.js, uma implementação adequada seria:

- TypeScript;
- frontend React/Next.js ou equivalente;
- API server-side;
- PostgreSQL;
- Redis opcional para cache e lock de sincronização;
- job agendado ou função cron;
- testes unitários, integração e ponta a ponta.

Uma versão estática só é aceitável se consumir uma API serverless com segredo protegido e snapshot persistente.

## 9. Contrato da API da aplicação

Base: `/api/v1`

### 9.1 `GET /matches`

Parâmetros opcionais:

```text
team=BRA
stage=GROUP_STAGE
group=A
status=FINISHED
date=2026-06-19
city=Philadelphia
q=brasil
timezone=America/Fortaleza
```

Resposta:

```json
{
  "data": [
    {
      "id": "match_001",
      "providerMatchId": "19600001",
      "matchNumber": 1,
      "stage": "GROUP_STAGE",
      "group": "A",
      "status": "FINISHED",
      "kickoffAt": "2026-06-11T19:00:00Z",
      "homeTeam": {
        "id": "team_mex",
        "name": "México",
        "shortName": "México",
        "code": "MEX",
        "flagUrl": null
      },
      "awayTeam": {
        "id": "team_rsa",
        "name": "África do Sul",
        "shortName": "África do Sul",
        "code": "RSA",
        "flagUrl": null
      },
      "score": {
        "halfTime": { "home": 1, "away": 0 },
        "regularTime": { "home": 2, "away": 0 },
        "extraTime": null,
        "penalties": null
      },
      "venue": {
        "name": "Mexico City Stadium",
        "city": "Cidade do México",
        "countryCode": "MEX",
        "timezone": "America/Mexico_City"
      },
      "minute": null,
      "winnerTeamId": "team_mex",
      "providerUpdatedAt": "2026-06-11T21:05:10Z"
    }
  ],
  "meta": {
    "count": 1,
    "competition": "FIFA World Cup 2026",
    "source": "SPORTMONKS",
    "lastSuccessfulSyncAt": "2026-06-11T21:05:15Z",
    "stale": false,
    "timezone": "America/Fortaleza"
  }
}
```

O exemplo ilustra o contrato; valores reais sempre vêm da sincronização.

### 9.2 Outros endpoints

```text
GET /matches/{id}
GET /teams
GET /groups
GET /bracket
GET /metadata
POST /internal/sync
```

`POST /internal/sync` exige autenticação de serviço, não é exposto no navegador e deve ser idempotente.

### 9.3 Códigos HTTP

- `200`: resposta válida, inclusive cache válido;
- `304`: cliente possui versão atual;
- `400`: filtro ou fuso inválido;
- `404`: entidade inexistente;
- `429`: limite do endpoint interno excedido;
- `500`: erro interno sem cache utilizável;
- `503`: fonte indisponível e nenhum snapshot válido.

### 9.4 Cache HTTP

- Respostas devem incluir `ETag`.
- Durante jogos ao vivo: `Cache-Control: public, max-age=10, stale-while-revalidate=20`.
- Fora de partidas ao vivo: `max-age=60, stale-while-revalidate=300`.
- Após o torneio, sem correções recentes: `max-age=3600, stale-while-revalidate=86400`.

## 10. Sincronização e atualidade

### 10.1 Frequência

| Contexto | Polling recomendado | Considerar desatualizado após |
|---|---:|---:|
| Jogo ao vivo ou janela de ±15 min | 10 s | 45 s |
| Dia com jogos, sem partida ao vivo | 60 s | 5 min |
| Demais dias durante o torneio | 5 min | 30 min |
| Pós-torneio | 1 h por 7 dias; depois diário | 24 h |

Se o contrato do provedor oferecer endpoint de “últimos atualizados”, ele deve ser preferido no polling ao vivo.

### 10.2 Fluxo do job

1. Adquirir lock distribuído.
2. Consultar o provedor com timeout e correlação.
3. Validar resposta e versão.
4. Normalizar campos.
5. Executar verificações de integridade.
6. Salvar transação e auditoria.
7. Invalidar/revalidar cache.
8. Atualizar `lastSuccessfulSyncAt`.
9. Liberar lock.

### 10.3 Resiliência

- timeout por chamada: 5 s, configurável;
- no máximo 3 tentativas;
- backoff exponencial com jitter;
- circuit breaker após falhas consecutivas;
- respeitar `Retry-After`;
- não sobrepor jobs;
- manter último snapshot válido;
- chave de API em secret manager/variável de ambiente;
- modo manual de reconciliação restrito a administradores.

### 10.4 Tempo real no cliente

MVP: polling da API interna.

- Com jogo ao vivo e aba visível: a cada 15 s.
- Aba em segundo plano: a cada 60 s.
- Sem jogo ao vivo: a cada 60 s.
- Pausar polling quando offline.
- Revalidar ao recuperar conexão ou foco.

SSE ou WebSocket pode substituir o polling posteriormente, sem mudar o modelo de domínio.

## 11. Modelo de dados

### 11.1 Competition

```ts
type Competition = {
  id: string;
  providerCompetitionId: string;
  name: string;
  edition: 2026;
  startsAt: string;
  endsAt: string;
  expectedMatchCount: 104;
  defaultTimezone: string;
};
```

### 11.2 Team

```ts
type Team = {
  id: string;
  providerTeamId: string;
  name: string;
  shortName: string;
  code: string;
  group: string | null;
  flagUrl: string | null;
};
```

### 11.3 Match

```ts
type Match = {
  id: string;
  providerMatchId: string;
  competitionId: string;
  matchNumber: number;
  stage: MatchStage;
  group: string | null;
  kickoffAt: string;
  status: MatchStatus;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homePlaceholder: string | null;
  awayPlaceholder: string | null;
  venueId: string;
  minute: number | null;
  period: string | null;
  winnerTeamId: string | null;
  providerUpdatedAt: string;
  syncedAt: string;
};
```

### 11.4 Score

```ts
type ScorePair = { home: number; away: number };

type Score = {
  matchId: string;
  halfTime: ScorePair | null;
  regularTime: ScorePair | null;
  extraTime: ScorePair | null;
  penalties: ScorePair | null;
};
```

### 11.5 Venue

```ts
type Venue = {
  id: string;
  providerVenueId: string;
  name: string;
  city: string;
  countryCode: "CAN" | "MEX" | "USA";
  timezone: string;
};
```

### 11.6 Standing

```ts
type Standing = {
  group: string;
  position: number;
  teamId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  qualified: boolean;
  qualificationLabel: string | null;
  providerUpdatedAt: string;
};
```

### 11.7 Audit

```ts
type MatchAudit = {
  id: string;
  matchId: string;
  changedAt: string;
  source: string;
  changedFields: string[];
  before: unknown;
  after: unknown;
};
```

## 12. Regras de localização

- Interface padrão em `pt-BR`.
- Datas exibidas com `Intl.DateTimeFormat`, sem abreviações ambíguas.
- Horários armazenados em UTC e convertidos apenas na borda.
- Fuso inicial: fuso detectado pelo navegador; fallback `America/Fortaleza`.
- O usuário pode alternar entre “Meu horário” e “Horário da sede”.
- Preferência de fuso persiste em `localStorage`.
- Mostrar abreviação ou offset ao lado do horário.
- Nomes de seleções usam tradução editorial controlada; códigos continuam padronizados.
- Busca encontra tanto “Brasil” quanto `BRA`.

## 13. Design e responsividade

### 13.1 Breakpoints de referência

- compacto: até 639 px;
- intermediário: 640–1023 px;
- amplo: 1024 px ou mais.

### 13.2 Diretrizes

- largura máxima do conteúdo: 1440 px;
- alvo de toque mínimo: 44 × 44 px;
- cabeçalhos de tabela fixos apenas quando não ocultarem conteúdo;
- placar e status são o foco visual;
- cor é apoio, não único transmissor de significado;
- “Ao vivo” pode ter animação somente se respeitar `prefers-reduced-motion`;
- cards e linhas devem preservar alinhamento de nomes e placares;
- textos longos de cidades/estádios podem quebrar, nunca sumir sem alternativa acessível.

### 13.3 Componentes

```text
AppShell
├── Header
│   ├── TournamentSummary
│   ├── SyncStatus
│   └── TimezoneSelector
├── PrimaryTabs
├── MatchesView
│   ├── MatchFilters
│   ├── ActiveFilterChips
│   ├── DateSection
│   │   └── MatchRow | MatchCard
│   └── EmptyState
├── GroupsView
│   └── GroupTable
├── BracketView
│   ├── Bracket
│   └── AccessibleRoundList
└── MatchDetails
```

## 14. Acessibilidade

Meta: WCAG 2.2 nível AA.

- HTML semântico para navegação, tabelas e botões.
- Tabelas com `caption`, cabeçalhos e escopo correto.
- Cards móveis mantêm uma leitura linear equivalente.
- Toda ação funciona por teclado.
- Foco visível e ordem previsível.
- Atualizações automáticas não roubam foco.
- Região `aria-live="polite"` anuncia mudança de placar, sem repetir toda a página.
- Bandeiras decorativas usam texto alternativo vazio; o nome da seleção permanece em texto.
- Contraste mínimo conforme AA.
- Ícones possuem nome acessível.
- Erros e status não dependem apenas de cor.
- Chave do mata-mata possui alternativa textual por rodada.
- Respeitar preferências de movimento, contraste e esquema de cor.
- Testar zoom de 200% e reflow a 320 px.

## 15. SEO e compartilhamento

- Renderizar conteúdo principal no servidor ou gerar HTML indexável.
- `title` e `description` únicos por visão e partida.
- URL canônica.
- Metadados Open Graph para competição e detalhes de partida.
- Dados estruturados `SportsEvent` apenas com campos confirmados.
- Não marcar jogo futuro como encerrado.
- `sitemap` para páginas de partidas.
- Atualizar `dateModified` após sincronização válida.

## 16. Segurança e privacidade

- Segredos nunca chegam ao bundle do cliente.
- Validar e limitar todos os parâmetros de filtro.
- Rate limit na API pública e mais restritivo no endpoint interno.
- CORS limitado às origens da aplicação.
- Política de conteúdo (`Content-Security-Policy`).
- Sanitizar textos vindos do provedor antes de renderizar.
- Não registrar tokens, cabeçalhos de autorização ou dados pessoais.
- A aplicação não necessita cookies de rastreamento no MVP.
- Telemetria opcional deve respeitar consentimento e legislação aplicável.
- Dependências e imagens externas devem ser aprovadas.

## 17. Performance

Metas no percentil 75 em dispositivo móvel intermediário:

- LCP ≤ 2,5 s;
- INP ≤ 200 ms;
- CLS ≤ 0,1;
- resposta da API interna em cache: p95 ≤ 300 ms;
- resposta sem cache: p95 ≤ 1,5 s, excluindo indisponibilidade externa;
- bundle JavaScript inicial preferencialmente ≤ 200 kB comprimidos;
- interação de filtro ≤ 100 ms para 104 partidas.

Técnicas:

- enviar conjunto normalizado compacto;
- cache HTTP e revalidação;
- carregar detalhes/eventos sob demanda;
- reservar espaço de bandeiras/ícones;
- evitar virtualização prematura: 104 itens são gerenciáveis;
- dividir código da chave e dos detalhes.

## 18. Observabilidade e operação

### 18.1 Métricas

- `sync_attempt_total`;
- `sync_success_total`;
- `sync_failure_total`;
- `sync_duration_ms`;
- `provider_request_total`;
- `provider_rate_limit_total`;
- `data_age_seconds`;
- `matches_loaded_count`;
- `live_matches_count`;
- `integrity_validation_failure_total`;
- `standings_divergence_total`;
- latência e erros por endpoint.

### 18.2 Logs

Logs estruturados com:

- `correlationId`;
- job/endpoint;
- provedor;
- status HTTP;
- duração;
- contagem de partidas;
- identificadores afetados;
- tipo de validação;
- sem segredos ou payload excessivo.

### 18.3 Alertas

- jogo ao vivo e dados sem atualização por 45 s;
- três jobs consecutivos com falha;
- resposta sem 104 jogos após calendário completo;
- placar regredindo sem justificativa;
- divergência entre classificação oficial e calculada;
- consumo acima de 80% da cota;
- erro 5xx acima de 2% por 5 min.

### 18.4 Painel administrativo mínimo

Pode ser CLI ou página protegida:

- ver última sincronização;
- ver saúde do provedor;
- iniciar sincronização idempotente;
- consultar falhas de integridade;
- comparar snapshot atual e anterior;
- invalidar cache após correção.

Edição manual de placar fica fora do MVP. Se adicionada, exige trilha de auditoria, revisão por duas pessoas e indicação da origem.

## 19. Estratégia de testes

### 19.1 Unitários

- normalização de cada status externo;
- conversão de fusos e mudança de data;
- placar regulamentar, prorrogação e pênaltis;
- busca sem acento;
- composição de filtros;
- ordenação estável;
- cálculo de tabela de conferência;
- detecção de dados desatualizados;
- rejeição de update fora de ordem.

### 19.2 Integração

- contrato do adaptador do provedor com fixtures gravadas;
- sincronização idempotente;
- rollback quando a validação falha;
- fallback para último snapshot;
- `ETag` e cache;
- proteção do endpoint interno;
- persistência da auditoria;
- divergência de classificação.

### 19.3 Ponta a ponta

- abrir e filtrar todos os jogos de uma seleção;
- combinar fase, status e data;
- compartilhar e restaurar URL filtrada;
- alternar fuso e conferir mudança de data;
- abrir detalhes;
- navegar exclusivamente por teclado;
- visualizar pênaltis sem somá-los ao resultado;
- atualizar placar sem perder filtros/rolagem;
- simular provedor offline;
- validar layout em 320, 768 e 1440 px.

### 19.4 Dados de teste obrigatórios

- jogo futuro com horário;
- jogo com horário a definir;
- primeiro e último jogo;
- empate em grupo;
- jogo ao vivo e intervalo;
- prorrogação;
- decisão por pênaltis;
- adiamento;
- resultado administrativo;
- correção de placar;
- participante eliminatório ainda indefinido;
- nome com acento/apóstrofo;
- horário que muda a data no Brasil.

Fixtures de teste devem ser explicitamente marcadas como sintéticas e jamais usadas na produção.

## 20. Critérios de aceite

### CA-01 — Cobertura completa

**Dado** que o provedor disponibiliza o calendário completo  
**Quando** a sincronização termina  
**Então** a API e a visão Jogos contêm 104 partidas únicas, numeradas de 1 a 104.

### CA-02 — Dados reais

**Dado** um placar confirmado pelo provedor  
**Quando** o ciclo de atualização conclui  
**Então** o novo placar aparece dentro do limite de atualidade e a interface informa a última atualização.

### CA-03 — Sem resultado fictício

**Dado** um jogo ainda não iniciado  
**Quando** ele é exibido  
**Então** aparece seu horário ou “A definir”, e não `0–0`.

### CA-04 — Filtros combinados

**Dado** que o usuário seleciona seleção, fase e status  
**Quando** os filtros são aplicados  
**Então** somente jogos que atendem a todos os filtros aparecem e a URL representa o estado.

### CA-05 — Fuso horário

**Dado** que o usuário alterna o fuso  
**Quando** um horário cruza a meia-noite  
**Então** data e hora são atualizadas corretamente e o fuso fica identificado.

### CA-06 — Ao vivo

**Dado** um jogo ao vivo e a aba visível  
**Quando** o provedor altera placar ou status  
**Então** o cliente revalida em até 15 s, mantém a posição da página e anuncia a mudança de modo não intrusivo.

### CA-07 — Pênaltis

**Dado** um jogo decidido nos pênaltis  
**Quando** o resultado é mostrado  
**Então** placar do jogo e placar das cobranças aparecem separados, com vencedor correto.

### CA-08 — Falha do provedor

**Dado** que há um snapshot válido  
**Quando** o provedor fica indisponível  
**Então** a aplicação continua funcionando com o snapshot e informa sua idade.

### CA-09 — Classificação

**Dado** que uma partida de grupo é encerrada  
**Quando** a sincronização termina  
**Então** a classificação oficial atualizada aparece; divergências com o cálculo local geram alerta sem substituir a tabela oficial.

### CA-10 — Mata-mata

**Dado** que um classificado é confirmado  
**Quando** o provedor atualiza a próxima partida  
**Então** a chave mostra a seleção correta sem inferência manual do cliente.

### CA-11 — Acessibilidade

**Dado** um usuário usando apenas teclado e leitor de tela  
**Quando** navega entre visões, filtros, partidas e detalhes  
**Então** todas as informações e ações permanecem disponíveis, com foco visível e nomes acessíveis.

### CA-12 — Responsividade

**Dado** um viewport de 320 px  
**Quando** a lista é exibida  
**Então** não há rolagem horizontal na visão Jogos, conteúdo essencial não é truncado e alvos de toque têm ao menos 44 px.

### CA-13 — Correção

**Dado** que o provedor corrige um resultado final  
**Quando** chega uma versão mais nova  
**Então** o resultado é atualizado, grupos/chave são revalidados e a mudança é auditada.

### CA-14 — Integridade

**Dado** um payload inválido ou incompleto  
**Quando** a sincronização o processa  
**Então** a versão válida anterior permanece publicada e a falha gera métrica e log.

## 21. Definição de pronto

Uma versão pode ir a produção quando:

- todos os critérios de aceite aplicáveis passam;
- o contrato/licença da fonte de dados está validado;
- as 104 partidas reais foram importadas e conferidas;
- pelo menos uma amostra de cada fase foi comparada com a FIFA;
- testes unitários, integração e E2E críticos passam no CI;
- não há violações críticas de acessibilidade;
- metas de performance foram medidas;
- alertas e dashboard operacional estão ativos;
- segredos estão fora do repositório;
- estados de erro, cache e desatualização foram exercitados;
- documentação de operação e variáveis de ambiente está disponível;
- revisão de uso de marcas, bandeiras e conteúdo foi concluída.

## 22. Plano de entrega

### Fase 1 — Fundação de dados

- contratar/validar provedor;
- criar modelo e migrações;
- implementar adaptador, normalização e validação;
- importar 104 partidas;
- criar API e cache;
- configurar auditoria e observabilidade.

### Fase 2 — Experiência principal

- criar shell responsivo;
- implementar lista/tabela;
- implementar filtros e URL;
- implementar detalhes;
- incluir estados de carregamento, erro e desatualização;
- completar testes de acessibilidade e responsividade.

### Fase 3 — Competição

- implementar grupos;
- implementar validação local;
- implementar chave acessível;
- testar prorrogação, pênaltis e progressão.

### Fase 4 — Produção

- executar reconciliação com a FIFA;
- validar polling e cotas;
- teste de carga;
- revisão de segurança;
- runbook e alertas;
- lançamento monitorado.

## 23. Riscos e decisões pendentes

| Risco/decisão | Impacto | Mitigação/saída necessária |
|---|---|---|
| Licença do provedor | bloqueia dados reais | contratar e registrar termos antes da implementação |
| Limite de requisições | dados atrasados | cache, endpoint incremental e polling adaptativo |
| Correções pós-jogo | inconsistência | versionamento e auditoria |
| Critérios complexos de desempate | classificação incorreta | usar classificação oficial e cálculo apenas como conferência |
| Uso de marcas e imagens | risco jurídico | revisão jurídica e ativos licenciados |
| Fuso do usuário | data incorreta | UTC no banco e IANA Time Zone no cliente |
| Provedor fora do ar | experiência indisponível | snapshot e banner de desatualização |
| Mudança de endpoint/ID | quebra da ingestão | adaptador isolado e testes de contrato |

Decisões obrigatórias antes do primeiro deploy:

1. Provedor e plano contratado.
2. Stack definitiva e ambiente de hospedagem.
3. Banco/cache.
4. Política de bandeiras e marcas.
5. Retenção do payload bruto e auditoria.
6. Se eventos detalhados fazem parte do MVP contratado.

## 24. Referências

- [FIFA — calendário, jogos, resultados e estádios da Copa 2026](https://www.fifa.com/en/tournaments/mens/worldcup/canadamexicousa2026/articles/match-schedule-fixtures-results-teams-stadiums)
- [FIFA — regulamento da competição](https://img.fifa.com/image/upload/q28gdktklmbx20lrsgyl.pdf)
- [Sportmonks — jogos ao vivo e eventos da Copa 2026](https://docs.sportmonks.com/v3/world-cup-2026/live-matches-livescores-and-events)
- [Sportmonks — endpoint de partidas](https://docs.sportmonks.com/v3/endpoints-and-entities/endpoints/fixtures/get-all-fixtures)
- [football-data.org — API quickstart](https://www.football-data.org/documentation/quickstart)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [IANA Time Zone Database](https://www.iana.org/time-zones)

---

## 25. Resultado esperado

Ao concluir esta spec, qualquer visitante deve conseguir:

1. ver as 104 partidas e seus resultados reais;
2. localizar os jogos relevantes em poucos segundos;
3. entender claramente se um dado está ao vivo, encerrado ou desatualizado;
4. acompanhar classificação e mata-mata sem inconsistências;
5. usar toda a experiência em celular, teclado ou leitor de tela.
