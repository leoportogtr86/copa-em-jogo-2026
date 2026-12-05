## Why

Torcedores precisam consultar as 104 partidas da Copa do Mundo FIFA 2026 em uma experiência única, confiável e adequada a celulares, sem confundir horários, estados ou placares. O produto deve usar dados esportivos reais e rastreáveis, permanecer útil durante falhas temporárias do provedor e representar corretamente grupos, prorrogação, pênaltis e progressão eliminatória.

## What Changes

- Introduzir uma tabela cronológica responsiva com todas as 104 partidas.
- Permitir busca e filtros combináveis por seleção, fase, grupo, data, cidade e status, persistidos na URL.
- Exibir horários no fuso do usuário ou no fuso da sede.
- Exibir placares e estados reais com atualização automática e indicação da idade dos dados.
- Exibir as classificações oficiais dos 12 grupos, com validação local para detectar divergências.
- Exibir a chave da fase de 32 até a final e a disputa de terceiro lugar.
- Adicionar detalhes de partida para placares por período, local e eventos contratados.
- Criar uma camada server-side de ingestão, normalização, validação, persistência, cache e auditoria.
- Manter o último snapshot válido durante indisponibilidade ou rejeição de dados inválidos.
- Atender WCAG 2.2 AA, requisitos de responsividade, desempenho, segurança e observabilidade.

## Capabilities

### New Capabilities

- `match-schedule`: Consulta das 104 partidas, detalhes, busca, filtros, fusos e estados responsivos/acessíveis.
- `live-results`: Ingestão e apresentação de placares e status reais, atualização automática, integridade, cache, fallback e auditoria.
- `group-standings`: Classificações oficiais dos grupos A a L e validação local de consistência.
- `knockout-bracket`: Chave eliminatória acessível, participantes definidos ou pendentes e progressão até o título.

### Modified Capabilities

Nenhuma. O projeto ainda não possui capabilities OpenSpec existentes.

## Impact

- Criação de frontend responsivo, API server-side e job de sincronização.
- Introdução de banco de dados e cache opcional.
- Integração com um provedor esportivo licenciado; Sportmonks Football API v3 é a opção recomendada, sujeita à contratação e validação.
- Uso da página oficial da FIFA como referência editorial de conferência, sem scraping de produção não autorizado.
- Necessidade de segredos server-side, políticas de cache, logs, métricas e alertas.
- Novos contratos de API para partidas, equipes, grupos, chave e metadados de sincronização.
