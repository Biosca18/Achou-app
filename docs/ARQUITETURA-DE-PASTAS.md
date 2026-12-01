# Arquitetura de pastas definida

Esta é a arquitetura oficial do Achou! para o MVP. O aplicativo mobile foi criado na raiz do repositório com o template Expo Router utilizado na disciplina. Por isso, ele não será movido para `apps/mobile`: preservar a estrutura gerada reduz mudanças artificiais e mantém a equipe próxima do fluxo ensinado em aula.

```text
.
├── app/                           # rotas e telas do Expo Router
│   ├── _layout.tsx
│   ├── index.tsx                  # tela inicial enquanto o fluxo real não existir
│   ├── (auth)/                    # rotas públicas, criadas na M1
│   │   ├── login.tsx
│   │   └── cadastro.tsx
│   └── (app)/                     # rotas autenticadas, criadas conforme as milestones
│       ├── publicacoes.tsx
│       ├── nova-publicacao.tsx
│       └── minhas-publicacoes.tsx
├── components/                    # componentes visuais reutilizáveis
│   └── feedback/
│       └── error-modal.tsx
├── constants/                     # tema e constantes do aplicativo
├── hooks/                         # hooks reutilizáveis
├── features/                      # regras e estados organizados por funcionalidade
│   ├── auth/
│   └── publications/
├── services/
│   └── api/                       # cliente HTTP e integração com a API
├── types/
├── utils/
│   └── format-text.ts
├── assets/
├── apps/
│   └── api/                       # criado durante a M0
│       ├── prisma.config.ts
│       ├── src/
│       │   ├── common/
│       │   │   ├── errors/
│       │   │   ├── filters/
│       │   │   └── guards/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── users/
│       │   │   ├── publications/
│       │   │   └── prisma/
│       │   ├── app.module.ts
│       │   └── main.ts
│       ├── test/
│       │   └── modules/
│       └── uploads/                 # local e ignorado pelo Git
├── infra/
│   ├── compose.yaml
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── scripts/
│       └── README.md
├── docs/
├── .env                         # local e ignorado pelo Git
├── .env.example                 # modelo sem segredos
├── package.json                   # projeto Expo da raiz e scripts compartilhados
└── README.md
```

## Por que esta arquitetura foi escolhida?

- O mobile permanece na raiz, exatamente onde o gerador da disciplina o criou. A API ficará em `apps/api`; assim, os dois lados permanecem próximos sem reorganizar o template antes de haver necessidade.
- Na API, módulos por funcionalidade evitam espalhar arquivos de autenticação ou publicações em várias pastas genéricas.
- Controller, service e DTO deixam claro o caminho de uma requisição sem introduzir repositories, use cases ou outras camadas que não agregam ao MVP.
- `common/errors` e `common/filters` concentram apenas o contrato de erro da aplicação. Erros específicos, como e-mail já usado, ficam junto do módulo que conhece a regra.
- Os testes da API espelham os módulos de produção em `test/modules/`. Por exemplo, `src/modules/auth/auth.controller.ts` é validado por `test/modules/auth/auth.controller.e2e-spec.ts`. Isso facilita localizar o teste sem colocar testes dentro de `common` ou misturar teste com código de produção.
- Prisma concentra todo acesso ao PostgreSQL e impede que o mobile conheça o banco.
- `infra/` deixa Docker, schema, migrations e scripts de manutenção fora do código de negócio. Assim, quem procura uma tela, endpoint ou regra não precisa navegar por arquivos de infraestrutura.
- No mobile, o Expo Router encontra telas em `app/`. Componentes, hooks, serviços e regras ficam fora das rotas em diretórios próprios na raiz, seguindo o alias `@/` já configurado pelo template.
- A estrutura cresce por funcionalidade. Uma pasta só é criada quando uma issue realmente a utiliza.

## Regra simples para a API

Cada funcionalidade fica em `src/modules/<funcionalidade>`. O controller recebe HTTP e devolve resposta; o service contém a regra de negócio; DTOs validam dados recebidos; Prisma representa o modelo e acessa o banco. Essa é uma adaptação direta e simples de MVC ao NestJS.

Falhas previstas não usam `throw new Error()`. Um erro específico do módulo fica em `src/modules/<funcionalidade>/errors/`, herda de `AppError`, informa `name`, `message`, `action` e status HTTP, e `app-exception.filter.ts` transforma isso na resposta pública. Isso deixa a resposta consistente sem criar uma lista genérica de mensagens.

Testes de endpoint usam o sufixo `.e2e-spec.ts` e ficam em `test/modules/<funcionalidade>/`, espelhando o caminho de produção. Testes unitários usam `.spec.ts`; o nome deve indicar o service ou componente testado.

Cada endpoint declara seu método no próprio controller, por exemplo `@Post('users')`. Não existe um `router.handler` genérico: uma requisição `GET` para uma rota criada somente com `@Post` não encontra endpoint e recebe o erro customizado de rota não encontrada.

`infra/prisma/schema.prisma` descreve os dados e `infra/prisma/migrations/` guarda o histórico de mudanças no PostgreSQL. `apps/api/prisma.config.ts` aponta explicitamente para esses caminhos; assim, os comandos Prisma executados pela API não dependem da localização padrão. `infra/compose.yaml` inicia somente o banco local. Scripts de manutenção, como reset ou seed, só entram em `infra/scripts/` quando uma issue realmente precisar deles.

## Regra simples para o mobile

`app/` contém apenas rotas e telas do Expo Router. Código reutilizável ou que conversa com a API fica fora das rotas: componentes visuais em `components`, regras de uma funcionalidade em `features` e cliente HTTP em `services/api`. Os diretórios só serão criados quando uma issue realmente os utilizar. O componente `components/feedback/error-modal.tsx` recebe a mensagem e a ação do contrato de erro da API; toda falha apresentada ao usuário no aplicativo usa esse modal, em vez de cada tela criar alertas ou textos genéricos próprios. `utils/format-text.ts` concentra a apresentação dos textos de publicação: os dados chegam e permanecem em minúsculas, e a interface deixa somente a primeira letra de cada campo em maiúscula.

## Imports absolutos

Não serão usados imports longos como `../../services/api`. Cada aplicação configura `@/` como alias para seu próprio código-fonte:

```ts
// API: apps/api/src/modules/auth/auth.service.ts
import { PrismaService } from '@/modules/prisma/prisma.service';

// Mobile: app/(auth)/login.tsx
import { api } from '@/services/api/client';
```

Se um script TypeScript em `infra/` precisar ser importado, ele usará `@infra/...`, configurado para a raiz `infra/`. Porém, schema Prisma, migrations e `compose.yaml` não são imports TypeScript: eles são localizados por configuração e caminhos de arquivo. O formato literal `/infra/arquivo.ts` não será usado, pois em Node.js e no Metro a barra inicial aponta para a raiz do sistema operacional, e não para a raiz do repositório.

## Como aplicar na M0

O template já configurou o alias `@/` para a raiz do mobile, Expo Router, TypeScript e ESLint. Durante a fundação, a equipe deve validar essas configurações em vez de recriá-las. A API receberá seu próprio alias `@/` para `apps/api/src/` quando for gerada. Não criar DTOs, telas ou regras de funcionalidades futuras só para “completar” pastas; esses arquivos nascem na milestone em que forem usados.
