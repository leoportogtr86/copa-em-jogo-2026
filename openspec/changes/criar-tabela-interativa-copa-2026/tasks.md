## 1. Fundação e decisões

- [x] 1.1 Escolher a stack de frontend, API, persistência, cache e hospedagem
- [ ] 1.2 Validar provedor, plano, licença, cota, SLA, ID da competição/temporada e cobertura das 104 partidas
- [ ] 1.3 Registrar política aprovada para bandeiras, marcas, imagens, payload bruto e auditoria
- [ ] 1.4 Configurar TypeScript, lint, formatação, testes e CI
- [x] 1.5 Documentar variáveis de ambiente e configurar secrets fora do repositório

## 2. Domínio e persistência

- [x] 2.1 Implementar tipos e enums canônicos de competição, fase, status, seleção, local, partida e placar
- [ ] 2.2 Criar schema e migrações para competições, seleções, locais, partidas, placares e classificações
- [ ] 2.3 Criar schema e migrações para auditoria e execuções de sincronização
- [ ] 2.4 Implementar repositórios transacionais e controle de versão por `providerUpdatedAt`
- [ ] 2.5 Criar constraints para número de partida, relações, placares não negativos e unicidade externa

## 3. Integração de dados reais

- [ ] 3.1 Definir a interface `FootballDataProvider`
- [x] 3.2 Implementar o adaptador do provedor contratado sem expor credenciais
- [x] 3.3 Implementar normalização de equipes, locais, fases, grupos e placeholders
- [x] 3.4 Implementar mapeamento de todos os estados canônicos e tratamento explícito de estado desconhecido
- [x] 3.5 Implementar normalização separada de intervalo, tempo regulamentar, prorrogação e pênaltis
- [ ] 3.6 Criar fixtures sintéticas de contrato para estados futuros, ao vivo, finais, administrativos e corrigidos
- [ ] 3.7 Validar o adaptador em homologação com amostras reais de todas as fases

## 4. Sincronização, integridade e cache

- [ ] 4.1 Implementar job idempotente com lock contra execução sobreposta
- [ ] 4.2 Implementar timeout, três tentativas, backoff com jitter, `Retry-After` e circuit breaker
- [ ] 4.3 Implementar polling adaptativo e endpoint incremental quando disponível
- [ ] 4.4 Validar 104 partidas, números 1–104, referências, datas, status, placares e pênaltis
- [ ] 4.5 Publicar lote válido e auditoria em uma única transação
- [ ] 4.6 Rejeitar updates inválidos ou fora de ordem preservando o último snapshot válido
- [x] 4.7 Implementar cache, invalidação, `ETag` e políticas `stale-while-revalidate`
- [x] 4.8 Implementar metadados `source`, `lastSuccessfulSyncAt`, `stale` e `timezone`
- [ ] 4.9 Executar importação inicial e conferir as 104 partidas contra a referência oficial

## 5. API da aplicação

- [x] 5.1 Implementar `GET /api/v1/matches` com filtros, busca sem acento e ordenação estável
- [ ] 5.2 Implementar `GET /api/v1/matches/{id}` com períodos, local, fonte e eventos opcionais
- [ ] 5.3 Implementar `GET /api/v1/teams`
- [ ] 5.4 Implementar `GET /api/v1/groups`
- [ ] 5.5 Implementar `GET /api/v1/bracket`
- [x] 5.6 Implementar `GET /api/v1/metadata`
- [ ] 5.7 Implementar `POST /api/v1/internal/sync` autenticado, idempotente e com rate limit
- [ ] 5.8 Validar parâmetros, aplicar CORS/CSP e sanitizar textos externos

## 6. Agenda e detalhes no frontend

- [x] 6.1 Criar shell responsivo, cabeçalho, navegação por abas e indicador de atualização
- [x] 6.2 Implementar tabela semântica desktop e cards equivalentes em telas compactas
- [x] 6.3 Implementar agrupamento por data e renderização de fase, participantes, status, placar e local
- [x] 6.4 Implementar busca, filtros combináveis, chips, contagem, limpeza e estado vazio
- [x] 6.5 Sincronizar visão e filtros com a URL e restaurar links compartilhados
- [x] 6.6 Implementar seleção de fuso, conversão IANA e persistência da preferência
- [ ] 6.7 Implementar rota canônica e painel/página de detalhes de partida
- [ ] 6.8 Implementar skeleton, erro parcial, retry, offline e banner de dados desatualizados
- [x] 6.9 Implementar polling do cliente por visibilidade, estado ao vivo e reconexão
- [x] 6.10 Preservar filtros, foco e rolagem durante atualizações automáticas

## 7. Grupos e mata-mata

- [ ] 7.1 Implementar as 12 tabelas de grupos com todas as estatísticas oficiais
- [ ] 7.2 Implementar rótulos e legenda acessíveis para classificados e melhores terceiros
- [ ] 7.3 Implementar cálculo local de conferência e alerta de divergência sem substituir a tabela oficial
- [ ] 7.4 Implementar navegação de grupo/seleção para a agenda filtrada
- [x] 7.5 Implementar a chave visual da fase de 32 até final e terceiro lugar
- [x] 7.6 Implementar placeholders oficiais e atualização validada de participantes
- [ ] 7.7 Implementar resultados de prorrogação/pênaltis e destaque do vencedor
- [ ] 7.8 Implementar alternativa linear acessível da chave por rodada
- [x] 7.9 Confinar rolagem horizontal da chave em telas compactas

## 8. Acessibilidade, localização e desempenho

- [ ] 8.1 Garantir operação completa por teclado, foco visível e ordem previsível
- [x] 8.2 Adicionar captions, headings, nomes acessíveis e relações semânticas de tabela
- [ ] 8.3 Anunciar mudanças de placar com `aria-live="polite"` sem roubar foco
- [x] 8.4 Garantir que status e classificação não dependam apenas de cor
- [ ] 8.5 Respeitar `prefers-reduced-motion`, contraste AA, zoom de 200% e reflow em 320 px
- [x] 8.6 Localizar datas, horários, estados e nomes para `pt-BR`
- [ ] 8.7 Medir e otimizar LCP, INP, CLS, tamanho do bundle e latência p95 da API
- [ ] 8.8 Carregar detalhes, eventos e chave sob demanda

## 9. Testes

- [ ] 9.1 Cobrir normalização de estados, placares, fusos, busca, filtros e ordenação com testes unitários
- [ ] 9.2 Cobrir cálculo de grupos, divergência, desatualização e update fora de ordem com testes unitários
- [ ] 9.3 Testar integração do provedor, sincronização idempotente, transação, rollback, cache e auditoria
- [ ] 9.4 Testar contratos e autenticação de todos os endpoints
- [ ] 9.5 Criar testes E2E de agenda, filtros, URL, fuso, detalhes, grupos e chave
- [ ] 9.6 Criar testes E2E de jogo ao vivo, prorrogação, pênaltis, correção, falha externa e reconexão
- [ ] 9.7 Executar testes automatizados e manuais de acessibilidade
- [ ] 9.8 Executar regressão responsiva em 320 px, 768 px e 1440 px
- [x] 9.9 Confirmar que fixtures sintéticas não podem ser carregadas em produção

## 10. Operação e lançamento

- [ ] 10.1 Emitir logs estruturados com correlation ID e sem segredos
- [ ] 10.2 Publicar métricas de sync, provedor, idade, contagem, validação, divergência e latência
- [ ] 10.3 Configurar alertas para dados ao vivo antigos, falhas consecutivas, cota, lote incompleto e divergência
- [ ] 10.4 Criar interface administrativa protegida ou CLI para saúde, sync, falhas, snapshots e cache
- [x] 10.5 Documentar runbook de indisponibilidade, correção, cota e rollback
- [ ] 10.6 Executar teste de carga, revisão de segurança e revisão jurídica de ativos
- [ ] 10.7 Implantar atrás de feature flag e validar em produção sem tráfego
- [ ] 10.8 Liberar gradualmente, monitorar e registrar a aprovação final dos critérios de aceite
