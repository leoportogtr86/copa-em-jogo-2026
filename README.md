# Copa em Jogo

**Site no GitHub Pages:** [Abrir a prévia estática do Copa em Jogo](https://leoportogtr86.github.io/copa-em-jogo-2026/)

A prévia mostra uma amostra de 12 partidas e não tem placares ao vivo. O código principal mantém a integração com o provedor de dados, que exige um servidor e configuração própria.

Tabela interativa da Copa do Mundo 2026 criada a partir da mudança OpenSpec
`criar-tabela-interativa-copa-2026`.

## Executar

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra `http://localhost:3000`.

Sem credenciais, a aplicação exibe um snapshot editorial da FIFA claramente
marcado como desatualizado. Para sincronizar os 104 jogos reais, configure:

```text
SPORTMONKS_API_TOKEN
SPORTMONKS_LEAGUE_ID=732
```

O token é consumido exclusivamente no servidor.

## Verificação

```bash
npm run lint
npm test
npm run build
openspec validate criar-tabela-interativa-copa-2026 --strict
```

## Documentação

- Spec detalhada: `docs/SPEC.md`
- OpenSpec: `openspec/changes/criar-tabela-interativa-copa-2026/`
- Runbook: `docs/RUNBOOK.md`

## Sobre esta cópia

Exportação do código da versão 1 do site. Este repositório não altera nem republica o site hospedado e não inclui credenciais nem dados de produção.
