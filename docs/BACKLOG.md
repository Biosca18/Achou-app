# Backlog de referência — Achou!

Backlog local que espelha as issues canônicas do GitHub. O contrato funcional do MVP é considerado concluído. Lucas e Matheus já receberam suas atribuições no GitHub; os cards da Luane serão atribuídos quando sua conta entrar na organização.

As versões detalhadas das issues estão nas issues do [GitHub Project](https://github.com/orgs/mobile-2026-2/projects/4), agrupadas pelas milestones M0 a M5.

## Convenções

- **Tipo:** `fundação`, `backend`, `mobile`, `dados`, `teste` ou `processo`.
- **Status desta referência:** `proposto`; o estado oficial de execução fica no GitHub.
- **Prioridade:** ordem de dependência do MVP, não divisão de trabalho.
- A decomposição é granular para permitir revisão cruzada e atuação de todos em mobile e backend. A distribuição oficial está registrada nas issues do GitHub.

## M0 — Fundação técnica

| Tipo | Item | Dependências | Prioridade | Status |
| --- | --- | --- | --- | --- |
| fundação | Preparar higiene do repositório | — | P0 | proposto |
| fundação | Revisar e versionar a base Expo Router criada na raiz | Preparar higiene do repositório | P0 | proposto |
| fundação | Ajustar identidade do Achou! e remover exemplos do template | Revisar e versionar a base Expo Router | P0 | proposto |
| processo | Validar licença MIT e metadados do pacote gerado | Preparar higiene do repositório | P0 | proposto |
| fundação | Fixar ferramentas LTS e pré-requisitos a partir do template | Revisar e versionar a base Expo Router | P0 | proposto |
| fundação | Configurar Prettier e scripts compartilhados de formatação | Revisar e versionar a base Expo Router | P0 | proposto |
| fundação | Documentar arquitetura: mobile Expo na raiz e API em apps/api | Revisar e versionar a base Expo Router | P0 | proposto |
| fundação | Configurar variáveis de ambiente locais e .env.example | Documentar a arquitetura | P0 | proposto |
| fundação | Criar aplicação NestJS em apps/api e estrutura modular inicial | Documentar a arquitetura; Configurar Prettier | P0 | proposto |
| fundação | Integrar a API ao package.json raiz sem mover o aplicativo Expo | Criar aplicação NestJS em `apps/api` | P0 | proposto |
| fundação | Configurar PostgreSQL local no Docker Compose | Configurar variáveis de ambiente locais; Fixar a matriz LTS de ferramentas | P0 | proposto |
| fundação | Configurar ESLint na API e scripts de verificação do repositório | Configurar Prettier; Criar aplicação NestJS em `apps/api`; Integrar a API ao `package.json` raiz | P0 | proposto |
| processo | Configurar Commitlint e Husky | Configurar Prettier | P0 | proposto |
| dados | Configurar Prisma ORM e modelar esquema inicial | Criar aplicação NestJS em `apps/api`; Configurar PostgreSQL local no Docker Compose; Configurar variáveis de ambiente locais | P0 | proposto |
| dados | Criar migrations iniciais do banco | Configurar Prisma ORM | P0 | proposto |
| teste | Configurar Jest na API e uma primeira execução verificável | Criar aplicação NestJS em `apps/api` | P0 | proposto |
| processo | Configurar integração contínua | Prettier; ESLint; Jest | P0 | proposto |
| processo | Documentar inicialização, contribuição e exemplos de ambiente | Todas as tarefas anteriores da M0 | P0 | proposto |

## Construção do MVP

| Tipo | Item | Relacionado | Dependências | Prioridade | Status |
| --- | --- | --- | --- | --- | --- |
| backend | Definir contrato global de erros e filtro | F01–F02 | Criar aplicação NestJS; Definir arquitetura de pastas | P1 | proposto |
| backend | Implementar cadastro e armazenamento seguro de usuário | F01 | Criar migrations iniciais; Configurar variáveis de ambiente locais; Definir contrato global de erros e filtro | P1 | proposto |
| teste | Cobrir cadastro, validações e falhas de armazenamento com Jest | F01 | Implementar cadastro e armazenamento seguro de usuário | P1 | proposto |
| backend | Implementar login, JWT e proteção de rotas | F02 | Implementar cadastro e armazenamento seguro de usuário; Cobrir cadastro, validações e falhas de armazenamento com Jest; Configurar variáveis de ambiente locais; Definir contrato global de erros e filtro | P1 | proposto |
| teste | Cobrir login, JWT e proteção de rotas com Jest | F02 | Implementar login, JWT e proteção de rotas | P1 | proposto |
| mobile | Implementar telas de cadastro e login | F01–F02 | Revisar e versionar a base Expo Router criada na raiz pelo comando da aula; Implementar cadastro e armazenamento seguro de usuário; Implementar login, JWT e proteção de rotas | P1 | proposto |
| backend | Implementar criação de publicação e upload na API | F03–F04 | Criar migrations iniciais; Implementar login, JWT e proteção de rotas | P1 | proposto |
| teste | Cobrir criação de publicação com Jest | F03–F04 | Implementar criação de publicação e upload | P1 | proposto |
| mobile | Implementar formulário de publicação no mobile | F03–F04 | Revisar e versionar a base Expo Router criada na raiz pelo comando da aula; Implementar criação de publicação e upload | P1 | proposto |
| backend | Implementar listagem, busca e filtro na API | F05–F07 | Implementar criação de publicação e upload | P1 | proposto |
| teste | Cobrir listagem, busca e filtro com Jest | F05–F07 | Implementar listagem, busca e filtro na API | P1 | proposto |
| mobile | Implementar lista, busca e filtro no mobile | F05–F07 | Revisar e versionar a base Expo Router criada na raiz pelo comando da aula; Implementar listagem, busca e filtro na API | P1 | proposto |
| backend | Implementar detalhe de publicação na API | F08 | Implementar criação de publicação e upload; Implementar login, JWT e proteção de rotas | P1 | proposto |
| teste | Cobrir detalhe de publicação com Jest | F08 | Implementar detalhe de publicação na API | P1 | proposto |
| mobile | Implementar detalhe de publicação no mobile | F08 | Implementar detalhe de publicação na API; Implementar lista, busca e filtro no mobile | P1 | proposto |
| backend | Implementar minhas publicações na API | F09 | Implementar login, JWT e proteção de rotas; Implementar criação de publicação e upload | P1 | proposto |
| teste | Cobrir minhas publicações com Jest | F09 | Implementar minhas publicações na API | P1 | proposto |
| mobile | Implementar minhas publicações no mobile | F09 | Revisar e versionar a base Expo Router criada na raiz pelo comando da aula; Implementar minhas publicações na API | P1 | proposto |
| backend | Implementar edição de publicação na API | F10 | Implementar criação de publicação e upload; Implementar login, JWT e proteção de rotas | P1 | proposto |
| backend | Implementar remoção de publicação na API | F11 | Implementar criação de publicação e upload; Implementar login, JWT e proteção de rotas | P1 | proposto |
| backend | Implementar resolução de publicação na API | F12 | Implementar criação de publicação e upload; Implementar login, JWT e proteção de rotas | P1 | proposto |
| teste | Cobrir edição de publicação com Jest | F10 | Implementar edição de publicação na API | P1 | proposto |
| teste | Cobrir remoção e resolução com Jest | F11–F12 | Implementar remoção de publicação na API; Implementar resolução de publicação na API | P1 | proposto |
| mobile | Implementar edição de publicação no mobile | F10 | Implementar minhas publicações no mobile; Implementar edição de publicação na API | P1 | proposto |
| mobile | Implementar remoção e resolução no mobile | F11–F12 | Implementar minhas publicações no mobile; Implementar remoção de publicação na API; Implementar resolução de publicação na API | P1 | proposto |
| teste | Validar autenticação e criação de publicações | F01–F04 | Concluir M1 e M2; integrar API, banco e mobile localmente | P1 | proposto |
| teste | Validar consulta e detalhes | F05–F08 | Concluir M3; integrar API, banco e mobile localmente | P1 | proposto |
| teste | Validar gestão de publicações | F09–F12 | Concluir M4; integrar API, banco e mobile localmente | P1 | proposto |
| processo | Preparar checklist de revisão e demonstração | F01–F12 | Validar autenticação e criação de publicações; Validar consulta e detalhes; Validar gestão de publicações | P1 | proposto |

Antes de iniciar um item, confirmar os critérios no contrato do MVP já aprovado e nas decisões técnicas deste repositório.
