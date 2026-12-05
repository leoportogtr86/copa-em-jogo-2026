## Context

O repositório contém apenas um projeto Node.js inicial, sem arquitetura de aplicação ou specs existentes. A mudança introduz uma experiência web completa e uma integração externa para as 104 partidas da Copa do Mundo FIFA 2026.

Os dados precisam ser reais, atuais e auditáveis. A página oficial da FIFA será a referência editorial, enquanto um provedor esportivo licenciado será a fonte operacional. O sistema deve lidar com placares ao vivo, atualizações fora de ordem, correções, fusos de três países-sede, classificação de 12 grupos e progressão eliminatória.

Stakeholders: torcedores, produto/design, engenharia frontend e backend, QA, operação e responsável jurídico/licenciamento.

Restrições:

- segredos do provedor não podem chegar ao navegador;
- nenhum dado sintético pode ser apresentado como real em produção;
- o sistema deve continuar útil com o provedor temporariamente indisponível;
- datas devem ser armazenadas em UTC e exibidas em um fuso IANA;
- uso de marcas, imagens e dados está sujeito a licença;
- a interface deve atender WCAG 2.2 AA.

## Goals / Non-Goals

**Goals:**

- Servir as 104 partidas por uma API interna estável e independente do formato do provedor.
- Atualizar placares ao vivo dentro de limites explícitos de atualidade.
- Preservar e sinalizar o último snapshot válido durante falhas.
- Oferecer agenda filtrável, grupos e mata-mata com comportamento responsivo e acessível.
- Detectar dados inválidos, regressões e divergências de classificação.
- Permitir trocar o provedor sem reescrever o domínio ou o frontend.
- Operar com cache, auditoria, métricas, logs e alertas.

**Non-Goals:**

- Transmissão audiovisual.
- Odds, apostas ou previsões.
- Contas, bolões, comentários ou notificações push no MVP.
- Edição pública ou manual de placares.
- Scraping não autorizado da FIFA.
- Inferência client-side de classificados futuros.

## Decisions

### 1. Provedor atrás de um adaptador server-side

O domínio consumirá uma interface `FootballDataProvider`; o primeiro adaptador recomendado é Sportmonks Football API v3, condicionado à licença e cobertura confirmadas. A FIFA será usada para conferência editorial, não como endpoint raspado.

**Por quê:** protege credenciais, permite cache e normalização, reduz acoplamento e facilita trocar de fornecedor.

**Alternativas consideradas:** acesso direto do navegador expõe chave e cota; scraping da FIFA tem risco técnico e jurídico; dataset estático não atende atualização real.

### 2. Modelo normalizado persistido com payload bruto auditável

Partidas, seleções, locais, placares e classificações serão persistidos em entidades próprias. A última representação bruta e alterações materiais ficarão disponíveis para auditoria conforme política de retenção.

**Por quê:** o frontend recebe um contrato estável, correções podem ser rastreadas e uma falha externa não remove dados válidos.

**Alternativa considerada:** proxy sem persistência é mais simples, mas perde resiliência, auditoria e controle de integridade.

### 3. Publicação transacional após validação

Cada sincronização normaliza e valida o lote antes de publicá-lo. O conjunto completo deve convergir para 104 partidas numeradas sem duplicidade. Atualizações fora de ordem serão descartadas com base em `providerUpdatedAt`.

**Por quê:** evita publicar lotes parciais, placares regressivos ou relações quebradas.

**Alternativa considerada:** atualizar registro a registro reduz latência marginalmente, mas pode expor um estado inconsistente.

### 4. Classificação oficial como autoridade

A classificação entregue pelo provedor será mostrada ao usuário. Um cálculo local baseado em partidas encerradas servirá somente para conferência e alerta.

**Por quê:** critérios oficiais podem depender de confrontos e regras não representadas integralmente no payload.

**Alternativa considerada:** cálculo exclusivamente local reduz dependência, mas aumenta o risco de uma classificação incorreta.

### 5. Polling adaptativo

O ingestor consultará atualizações a cada 10 segundos durante uma janela de jogo, 60 segundos em dias de partida sem jogo ao vivo, 5 minutos nos demais momentos do torneio e com frequência reduzida após o término. O navegador consultará a API interna a cada 15 segundos quando houver jogo ao vivo e estiver visível, reduzindo em segundo plano.

**Por quê:** equilibra atualidade, cota e custo. Endpoints incrementais serão preferidos quando disponíveis.

**Alternativas consideradas:** WebSocket/SSE adiciona infraestrutura e não elimina polling no provedor; polling fixo desperdiça cota fora dos jogos.

### 6. Cache em múltiplas camadas

A API interna emitirá `ETag` e políticas `stale-while-revalidate`. Um cache compartilhado é opcional inicialmente, mas a persistência do último snapshot válido é obrigatória.

**Por quê:** 104 partidas formam um dataset pequeno e muito lido; cache reduz latência e dependência externa.

### 7. Estado de navegação na URL

Visão, busca e filtros serão serializados em query parameters. A preferência de fuso será persistida localmente e também poderá ser enviada à API.

**Por quê:** permite compartilhamento, restauração e navegação previsível.

### 8. UTC no domínio, IANA na apresentação

O backend armazenará instantes UTC. O cliente formatará usando `Intl.DateTimeFormat` e um identificador IANA detectado ou escolhido; o fallback é `America/Fortaleza`.

**Por quê:** evita horários ambíguos e suporta mudanças de data entre fusos.

### 9. Progressive enhancement para responsividade e acessibilidade

Desktop usa tabela semântica; celular usa cards com leitura linear equivalente. A chave visual terá uma lista por rodada equivalente. Atualizações usarão `aria-live="polite"` e nunca moverão foco.

**Por quê:** tabelas largas e chaves não são utilizáveis em telas estreitas ou leitores de tela sem representação alternativa.

### 10. API versionada

Os endpoints públicos ficarão sob `/api/v1` e exporão `matches`, `teams`, `groups`, `bracket` e `metadata`. A sincronização será um endpoint interno autenticado e idempotente.

**Por quê:** separa contrato público de integração e permite evolução controlada.

## Data Model

Entidades principais:

- `Competition`: edição, janela, quantidade esperada e fuso padrão.
- `Team`: identificadores interno/externo, nomes, código e grupo.
- `Venue`: nome, cidade, país e fuso IANA.
- `Match`: número 1–104, fase, grupo, participantes/placeholders, horário, status e versão externa.
- `Score`: intervalo, tempo regulamentar, prorrogação e pênaltis em campos separados.
- `Standing`: posição e estatísticas oficiais por grupo.
- `MatchAudit`: antes/depois, campos alterados, fonte e instante.
- `SyncRun`: resultado, duração, contagens, erro e idade dos dados.

Relações usam identificadores do provedor, nunca nomes textuais. Pênaltis não são somados ao placar do jogo.

## API Shape

```text
GET  /api/v1/matches
GET  /api/v1/matches/{id}
GET  /api/v1/teams
GET  /api/v1/groups
GET  /api/v1/bracket
GET  /api/v1/metadata
POST /api/v1/internal/sync
```

Filtros de `/matches`: `team`, `stage`, `group`, `status`, `date`, `city`, `q` e `timezone`.

Toda coleção inclui `meta.source`, `meta.lastSuccessfulSyncAt`, `meta.stale` e `meta.timezone`.

## Synchronization Flow

1. Adquirir lock para impedir jobs sobrepostos.
2. Consultar o provedor com timeout de 5 segundos.
3. Repetir no máximo três vezes, com backoff exponencial, jitter e respeito a `Retry-After`.
4. Normalizar estados, participantes, placares, estádios e fases.
5. Validar contagens, unicidade, relações, placares e versão.
6. Salvar dados e auditoria em uma transação.
7. Invalidar ou revalidar o cache.
8. Atualizar `lastSuccessfulSyncAt` e métricas.
9. Liberar o lock.

Falhas mantêm o snapshot anterior. Circuit breaker interrompe chamadas após falhas consecutivas.

## Performance and Operations

Metas: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 no p75 móvel; API em cache p95 ≤ 300 ms. Detalhes e eventos serão carregados sob demanda.

Métricas incluem sucesso/falha/duração de sync, idade dos dados, partidas carregadas/ao vivo, rate limits, validações e divergências. Alertas cobrem dados ao vivo com mais de 45 segundos, três jobs consecutivos com falha, lote incompleto, divergência e 80% da cota.

## Security

- Tokens somente em secret manager ou variáveis server-side.
- Validação e limite de parâmetros.
- Rate limit e CORS restrito.
- CSP e sanitização de textos externos.
- Logs sem segredos.
- Endpoint interno autenticado e idempotente.

## Risks / Trade-offs

- **[Licença ou cobertura insuficiente]** → validar plano, direitos e os 104 jogos antes da implementação.
- **[Cota externa esgotada]** → polling adaptativo, endpoint incremental, cache e alertas em 80%.
- **[Provedor indisponível]** → snapshot válido, circuit breaker e indicador de dados desatualizados.
- **[Correção ou update fora de ordem]** → versionamento externo, transação e auditoria.
- **[Desempate complexo]** → exibir tabela oficial; cálculo local apenas detecta divergência.
- **[Chave difícil no celular]** → rolagem confinada e alternativa linear por rodada.
- **[Uso indevido de marca/imagem]** → ativos neutros até aprovação jurídica/licenciamento.
- **[Polling menos imediato que push]** → limite conhecido de 15 segundos no cliente; SSE fica como evolução compatível.

## Migration Plan

1. Validar e contratar o provedor.
2. Criar banco, migrações e secrets.
3. Implementar adaptador e fixtures de contrato sintéticas.
4. Fazer importação inicial em ambiente de homologação.
5. Confirmar 104 partidas e amostras contra a FIFA.
6. Publicar API e frontend atrás de feature flag.
7. Habilitar jobs, métricas e alertas.
8. Executar testes de carga, acessibilidade e falha.
9. Liberar gradualmente e monitorar idade dos dados.

Rollback: desabilitar jobs e frontend pela feature flag, mantendo banco e auditoria. A versão anterior permanece disponível; nenhum rollback apaga snapshots.

## Open Questions

- Qual plano/provedor será contratado e qual é o ID definitivo da temporada?
- Eventos de gols, cartões e substituições estarão no MVP?
- Qual stack de frontend/API e hospedagem será adotada?
- PostgreSQL e Redis estarão disponíveis no ambiente escolhido?
- Qual a retenção do payload bruto e da auditoria?
- Quais bandeiras, marcas e imagens estão licenciadas?

