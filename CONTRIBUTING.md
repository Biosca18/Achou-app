# Como contribuir

Este guia descreve o fluxo adotado pela equipe para desenvolver, validar e integrar alterações no Achou!.

## Branches

Cada alteração deve partir da versão mais recente da `main` e ser desenvolvida em uma branch relacionada à issue. Evite misturar assuntos independentes na mesma branch.

## Commits

Os commits seguem o padrão Conventional Commits. Mantenha cada commit pequeno, coerente e restrito a um objetivo.

O hook `commit-msg` valida somente a mensagem do commit; ele não executa lint, testes ou build.

Use o assistente de commits quando preferir:

```bash
npm run commit
```

Exemplos de mensagens válidas:

```text
feat(mobile): adiciona tela inicial
fix(api): corrige validação de e-mail
chore: configura commitlint
docs: atualiza instruções de execução
```

## Verificações locais

Antes de enviar uma contribuição, execute localmente as mesmas verificações principais do CI:

```bash
npm run prisma:validate
npm run prisma:generate
npm run prisma:migrate:deploy
npm run format:check
npm run api:lint
npm run lint
npm run api:build
npm run api:test
npm run api:test:e2e
```

O PostgreSQL deve estar ativo e o arquivo `.env` deve estar configurado para executar migrations e testes que dependam do banco.

## Pull requests

Com as verificações aprovadas:

1. Envie a branch para o GitHub.
2. Abra um pull request direcionado à `main` e relacione a issue correspondente.
3. Aguarde a aprovação do workflow de CI e a revisão antes de realizar o merge.

O CI também executa em atualizações da `main`. Nenhum segredo é necessário para suas verificações: o workflow utiliza valores próprios e descartáveis para o banco de dados de teste.
