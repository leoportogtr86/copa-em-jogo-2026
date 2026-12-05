# Runbook — Copa em Jogo

## Configuração

1. Configure `SPORTMONKS_API_TOKEN` no ambiente server-side.
2. Confirme `SPORTMONKS_LEAGUE_ID=732` ou substitua pelo ID contratado.
3. Valide `GET /api/v1/metadata`.
4. Valide que `GET /api/v1/matches` retorna `meta.configured=true`.
5. Antes de publicar, confirme `meta.count=104`.

## Provedor indisponível

- A aplicação serve o snapshot editorial marcado com `meta.stale=true`.
- Confirme status, latência e cota do provedor.
- Não remova o aviso de desatualização.
- Nunca converta o snapshot em “ao vivo”.

## Dados incompletos

- Não publique um lote que regrida de 104 partidas.
- Compare números ausentes ou duplicados.
- Preserve o último lote completo.
- Consulte a página oficial da FIFA antes de qualquer correção.

## Correção de resultado

- Confirme que `providerUpdatedAt` é mais recente.
- Registre valores anteriores e posteriores.
- Revalide grupo e chave dependentes.
- Invalide o cache somente após a atualização atômica.

## Segurança

- Nunca inclua tokens em logs, URLs públicas ou código do cliente.
- Revogue imediatamente uma credencial exposta.
- O endpoint interno de sincronização deve usar `INTERNAL_SYNC_TOKEN`.

## Rollback

- Desative o job de sincronização.
- Mantenha snapshots e auditoria.
- Reverta a versão da aplicação sem apagar dados.
- Reative somente após validar o provedor em homologação.
