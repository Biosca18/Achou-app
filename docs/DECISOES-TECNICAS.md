# Decisões técnicas — Achou!

As decisões abaixo foram definidas para permitir o início da fundação técnica. Uma alteração futura deve registrar o motivo, a data, os itens afetados e ser revisada pelo grupo.

## Arquitetura e ambiente

### Matriz de versões da M0

Estas versões são o ponto de partida obrigatório. O `package-lock.json` fixará as versões exatas das dependências instaladas; atualizações de major só serão feitas por uma issue de manutenção.

| Ferramenta | Versão adotada | Por que esta versão? |
| --- | --- | --- |
| Node.js | `24.x` LTS | É uma linha LTS com suporte até abril de 2028, suficiente para todo o ciclo acadêmico e capaz de receber correções de segurança sem saltar de major. |
| npm | `11.x` (fornecido pelo Node 24) | Evita instalar um gerenciador extra e mantém comportamento previsível com os workspaces. |
| NestJS | `11.x` | Linha estável atual, exige Node 20+ e é compatível com Node 24. Evita iniciar em Nest 10, que já é a geração anterior. |
| Expo | SDK `58.x` | Versão exigida pelo Expo Go atual, com React Native `0.88` e React `19.3`. As migrações anteriores foram feitas incrementalmente pelos SDKs 55, 56 e 57 para reduzir riscos e manter as dependências alinhadas. Não usaremos versões beta ou canary. |
| TypeScript | `6.0.x` | Versão recomendada pelo Expo SDK 58. A configuração da API foi ajustada para permanecer compatível com o compilador usado pelo workspace. |
| Prisma ORM | `7.x` | Linha estável plenamente suportada, compatível com Node 24 e com menos risco de mudança que a geração Prisma 8 recém-atualizada. |
| PostgreSQL | `17-alpine` | Versão suportada pelo Prisma, estável para uso em Docker e mais conservadora que a major mais nova. A imagem Alpine reduz o tamanho do download. |
| Docker Compose | plugin Compose `v2` | É a interface atual do Docker (`docker compose`) e evita a instalação legada do executável `docker-compose`. |
| Prettier | `3.x` | Linha estável atual; a versão exata ficará no lockfile para todos formatem igual. |
| ESLint | `9.x` | Linha estável atual com configuração flat; será integrada aos presets de Nest e Expo em vez de criar regras próprias excessivas. |
| Jest | `30.x` | Linha estável atual para testes da API; o preset do Nest será mantido para reduzir configuração manual. |

| Tema | Decisão |
| --- | --- |
| Repositório | O aplicativo Expo criado na aula permanece na raiz. A API NestJS ficará em `apps/api`; o `package.json` da raiz concentra o mobile e, quando necessário, scripts compartilhados e o workspace da API. |
| Licença | MIT. Ela permite uso, estudo e adaptação do projeto, mantendo aviso de copyright e isenção de garantia, em linha com um repositório acadêmico aberto. |
| Política de atualização | Corrigir patches e minors compatíveis em lote planejado; não trocar majors durante uma milestone de funcionalidade. |
| Gerenciador | npm e `package-lock.json`. |
| API | NestJS + TypeScript, organizada inicialmente nos módulos `auth`, `users`, `publications` e `prisma`. |
| Mobile | Expo + React Native + TypeScript + Expo Router, gerado na raiz pelo template utilizado na disciplina e evoluído por rotas e funcionalidades. |
| Organização de pastas | A arquitetura definida está em `docs/ARQUITETURA-DE-PASTAS.md`. A API segue módulos por funcionalidade com Controller–Service–DTO–Prisma; o mobile mantém rotas em `app/` e código reutilizável em diretórios da raiz, como `components`, `features` e `services`. |
| Testes da API | A árvore `test/modules/<funcionalidade>/` espelha `src/modules/<funcionalidade>/`. Testes de endpoint usam `.e2e-spec.ts` e testes unitários usam `.spec.ts`; erros específicos permanecem em `src/modules/<funcionalidade>/errors/`. |
| Imports | Usar aliases absolutos: no mobile, `@/` aponta para a raiz do projeto Expo; na API, `@/` apontará para `apps/api/src/`. `@infra/` será usado para arquivos TypeScript em `infra/`, quando houver. Não usar `../..` em imports de código nem `/infra/...`, que apontaria para a raiz do sistema operacional. |
| Persistência | PostgreSQL em Docker Compose; Prisma é a única camada de acesso da API ao banco. `infra/compose.yaml` contém o banco local e `infra/prisma/` contém schema e migrations. |
| Banco local | Um serviço PostgreSQL, sem serviços adicionais no MVP. |
| Arquivos-base do repositório | Antes de gerar aplicações, criar `.gitignore` e `.editorconfig`. O EditorConfig usará UTF-8, LF, indentação de 2 espaços, remoção de espaços ao fim de linha e newline final. |
| Formatação | Prettier compartilhado será configurado na raiz, com scripts de verificação e correção. |
| Lint | O template já fornece ESLint para o mobile; a API receberá sua configuração quando for criada. ESLint não substitui o Prettier. |
| Commits | Conventional Commits validados localmente por Commitlint e Husky. O hook só valida a mensagem; não executa testes demorados durante o commit. |
| Testes | Jest na API para serviços, regras de negócio, autorização e endpoints relevantes. |
| Integração contínua | A configuração do GitHub Actions deve executar `prettier:check`, lint, testes e2e da API e build/verificação de tipos quando houver pull request ou push na branch principal. |
| Ambiente local | O MVP usa somente desenvolvimento local em Docker. A raiz do repositório terá `.env` local e `.env.example`; Docker Compose e API usarão essa fonte de configuração. |
| Configuração | Segredos e URLs em arquivos `.env` ignorados pelo Git; somente `.env.example` versionado. |

### Atualização do ambiente mobile — 13/09/2026

O aplicativo foi atualizado do Expo SDK 54 para o SDK 57 por solicitação da
disciplina. A atualização passou separadamente pelos SDKs 55, 56 e 57, com
alinhamento das dependências pelo Expo a cada etapa.

A mudança atualizou o aplicativo para React Native `0.86`, React `19.2` e
TypeScript `6.0`. Dependências diretas antigas do React Navigation foram
removidas porque a navegação do projeto é responsabilidade do Expo Router. A
configuração TypeScript da API passou a declarar seu diretório raiz e deixou de
usar a opção descontinuada `baseUrl`.

A estrutura existente foi preservada: as rotas continuam em `app/` na raiz. O
uso de `src/app/` pelos templates mais novos é opcional e não faz parte desta
migração.

Após a atualização, o projeto foi validado com Expo Doctor, lint, formatação,
testes unitários e testes e2e da API. O aplicativo também foi iniciado no Expo
Go em um dispositivo físico.

### Atualização do ambiente mobile — 04/11/2026

O aplicativo foi atualizado do Expo SDK 57 para o SDK 58 porque a versão do
Expo Go distribuída nas lojas passou a abrir somente projetos do SDK 58.

A mudança atualizou o aplicativo para React Native `0.88` e React `19.3` e
alinhou as dependências do Expo às versões esperadas pelo SDK. Nenhum código
do aplicativo precisou ser alterado. No `package-lock.json`, as entradas antigas
de `expo-router` e `@expo/ui` foram regeneradas para resolver um conflito de
dependências sem recorrer a `--legacy-peer-deps`.

Após a atualização, o projeto foi validado com Expo Doctor, verificação de
tipos, lint, formatação, testes e2e da API e geração dos bundles Android e iOS.

## Regras do domínio

| Tema | Decisão |
| --- | --- |
| Instituição | O MVP representa uma única instituição configurada no ambiente. Não haverá entidade, troca ou gestão de instituições. |
| Cadastro | Cadastro aberto no ambiente da instituição, com nome, e-mail e senha. Não haverá convite, verificação de e-mail ou login social no MVP. |
| Usuário | Sem papéis administrativos no MVP; as permissões de publicação são determinadas pela autoria. |
| Preservação após exclusão de conta | A publicação é um registro independente: título, descrição, categoria, local, data, foto e ponto de recepção são salvos como snapshot no próprio registro, sem depender de consulta à conta para serem exibidos. `authorId` é uma referência opcional usada apenas para permissões enquanto a conta existir; no schema Prisma, a relação usa `onDelete: SetNull`. Assim, uma exclusão de conta — mesmo que executada fora do fluxo atual do MVP — não exclui nem quebra publicações existentes. |
| Tipos de publicação | `LOST` (perdido) e `FOUND` (encontrado). Este é o valor usado pelo filtro exigido no roteiro. |
| Situação da publicação | `ACTIVE` e `RESOLVED`, separada do tipo perdido/encontrado. |
| Campos obrigatórios | Tipo, título, descrição, categoria, local e uma foto. |
| Categoria e local | Texto livre, com validação de tamanho; não serão geridos por painel administrativo. |
| Normalização de textos da publicação | Antes de persistir, a API remove espaços excedentes e converte título, descrição, categoria e local para minúsculas. Isso mantém busca, filtros e dados armazenados consistentes, independentemente de a pessoa digitar `CHAVE`, `Chave` ou `chave`. |
| Foto | Uma foto obrigatória por publicação, em JPEG, PNG ou WebP, com até 5 MB. |
| Data | Data sem horário (`occurredAt`), gerada automaticamente pela API com a data do dia em que a publicação é criada; o usuário não a informa. Alterado em 31/10/2026: a data informada pelo usuário foi substituída pela automática para evitar registros com data incorreta. Afeta a criação de publicação na API e o formulário de nova publicação. |
| Recepção | Nome e instrução do ponto de entrega são configurados por variáveis de ambiente e exibidos no detalhe de toda publicação. |
| Busca | Busca sem diferenciação de maiúsculas/minúsculas em título, descrição, categoria e local. |
| Listagem | Ordenação da publicação mais recente para a mais antiga; exibe apenas `ACTIVE` por padrão. Itens resolvidos podem ser incluídos por parâmetro explícito. |
| Paginação | `page` inicia em 1; `limit` padrão é 20 e máximo é 50. |
| Edição | Somente o autor de uma publicação ativa pode editá-la. |
| Resolução | Somente o autor pode marcar uma publicação ativa como resolvida; não há reabertura no MVP. |
| Remoção | Somente o autor pode remover uma publicação. A remoção é definitiva, incluindo a foto associada quando possível. |

## API e segurança

| Tema | Decisão |
| --- | --- |
| Respostas de sucesso | Retornar o recurso ou coleção diretamente, sem envelope artificial. |
| Erros | Não usar a resposta padrão do NestJS nem `Error` genérico para falhas previstas. Exceções customizadas são convertidas globalmente para `{ name, message, action, status_code }`, com texto específico e orientação ao usuário. |
| Validação | DTOs com `class-validator` e `ValidationPipe` global, rejeitando campos não previstos. |
| Senhas | Hash com bcrypt usando salt aleatório por senha e `PASSWORD_PEPPER` vindo do `.env`. O MVP acadêmico usa `BCRYPT_SALT_ROUNDS=4` em desenvolvimento e testes para manter o ciclo rápido. A senha e o hash nunca são retornados por endpoints. |
| Cadastro | Nome, e-mail e senha são obrigatórios. O e-mail é normalizado para minúsculas e é o identificador único; nome não é único no MVP. |
| Identificadores e datas | Usuários e publicações usam UUID v4. A API expõe `createdAt` e `updatedAt` em ISO 8601; os testes validam formato e data válida. |
| Sessão | JWT Bearer com expiração de 8 horas; sem refresh token no MVP. |
| Autorização | Guard JWT global nas rotas protegidas e verificação explícita de autoria nas ações sobre publicações. |
| Permissões | A matriz de ação, recurso e contexto está definida em `docs/PERMISSOES.md`. Leitura de publicação ativa não exige autoria; escrita, edição, remoção e resolução exigem autoria validada pelo JWT. |
| Métodos HTTP | Controllers NestJS declaram métodos explicitamente com `@Post`, `@Get`, `@Patch` e `@Delete`; não haverá `router.handler` genérico. Método não registrado para uma rota retorna 404 pelo filtro customizado. |
| Contratos testáveis | Testes de API comparam o corpo completo de respostas de sucesso e erro. IDs e datas são verificados por formato; campos sensíveis, como `password` e `passwordHash`, devem estar ausentes. |
| Fotos | Upload multipart para armazenamento local na API durante o MVP; o banco armazena somente o caminho/URL relativa. |

## Experiência mobile

| Tema | Decisão |
| --- | --- |
| Navegação | Fluxo público para cadastro/login e fluxo autenticado para consulta, criação e minhas publicações. |
| Token | Armazenar o JWT com `expo-secure-store`. |
| Estados de tela | Toda tela que consulta API terá estados de carregamento, vazio, erro e nova tentativa. Quando uma falha precisar ser apresentada à pessoa usuária, ela será exibida em modal reutilizável, nunca apenas como texto solto na tela ou alerta nativo. O modal mostra `message` e `action` do contrato da API e oferece fechar ou tentar novamente quando a operação puder ser repetida. |
| Apresentação de textos | O mobile não altera o dado salvo nem a resposta da API. Para exibir título, descrição, categoria e local, aplica uma função reutilizável que deixa apenas a primeira letra de cada campo em maiúscula. Exemplo: `material perdido` e `chave` permanecem assim armazenados, mas aparecem como `Material perdido` e `Chave`; quando exibidos juntos, `Material perdido — Chave`. |
| Sessão expirada | Ao receber resposta não autorizada, limpar a sessão local e direcionar ao login. |
| Acessibilidade | Campos terão rótulos, botões terão texto acessível e elementos interativos terão área de toque adequada. |

## Fluxo de colaboração

- Branches usarão o padrão `feature/<numero-da-issue>-descricao-curta` ou `fix/<numero-da-issue>-descricao-curta`, usando o número atribuído pelo GitHub.
- Commits seguirão Conventional Commits, como `feat(api): cria cadastro`.
- Cada item de backlog refinado está representado por uma issue no GitHub; mudanças serão integradas por pull request com revisão de pelo menos um integrante.
- A M0 é coletiva. A partir da M1, a atribuição usa fatias verticais e revisão cruzada, mantendo participação de todos em mobile e backend. Os cards da Luane aguardam apenas sua entrada na organização para receber a atribuição remota.

## Fluxo de contribuição

- Toda alteração deve começar em uma branch de trabalho criada a partir da `main` atualizada.
- Commits devem ser feitos na branch de trabalho e seguir Conventional Commits.
- Toda alteração deve entrar na `main` por pull request relacionado à issue, com revisão de pelo menos um integrante.
- O merge depende da aprovação da revisão e da aprovação das verificações automáticas configuradas no projeto.
- Commits diretos na `main` não fazem parte do fluxo da equipe.
