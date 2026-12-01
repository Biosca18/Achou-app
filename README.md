# Achou!

Aplicativo mobile de achados e perdidos para uso restrito a uma instituição participante.

O Achou! permite publicar, consultar e gerenciar informações sobre itens perdidos ou encontrados. O MVP é um projeto acadêmico executado somente em ambiente local.

## Estado do projeto

O projeto está em desenvolvimento. A base do planejamento está organizada nas milestones do [GitHub Project](https://github.com/orgs/mobile-2026-2/projects/4).

## Pré-requisitos

- Node.js 24.x LTS, com npm 11.x;
- Docker com Docker Compose v2;
- Git;
- Expo SDK 58 e Expo Router, instalados pelas dependências do projeto;
- Expo Go compatível com o SDK 58 para testes em dispositivo físico.

As versões foram fixadas para manter o ambiente igual entre os computadores da equipe. Consulte as [decisões técnicas](./docs/DECISOES-TECNICAS.md) quando precisar entender uma escolha.

### Como verificar

```bash
node -v                 # v24.x
npm -v                  # 11.x
docker --version
docker compose version  # v2.x
```

Quem usa o nvm pode executar `nvm use` na raiz: o arquivo `.nvmrc` seleciona o Node 24. No celular, confira se o Expo Go instalado abre projetos do SDK 58.

## Executar localmente

Clone o repositório:

```bash
git clone git@github.com:mobile-2026-2/repositorio-mobile-grupo-04.git
cd repositorio-mobile-grupo-04
```

### Primeira configuração

Instale as dependências uma única vez na raiz. O npm gerencia também as dependências da API por meio de workspaces.

```bash
npm install
```

Crie a configuração local a partir do modelo versionado e ajuste os valores do novo arquivo para o seu ambiente:

```bash
cp .env.example .env
```

Em seguida, inicie o PostgreSQL, aplique as migrations existentes e gere o Prisma Client:

```bash
npm run services:up
npm run prisma:migrate:deploy
npm run prisma:generate
```

Depois dessa preparação, o aplicativo mobile e a API podem ser iniciados em terminais separados com os comandos das próximas seções.

### Aplicativo mobile

Para iniciar o Expo:

```bash
npm start
```

O aplicativo utiliza Expo SDK 58. Antes de testar em um dispositivo físico,
confirme que a versão instalada do Expo Go é compatível com esse SDK.

Também é possível abrir diretamente uma plataforma:

```bash
npm run android
npm run ios
npm run web
```

Para testar o aplicativo em um telefone físico fora da mesma rede local, use o túnel do Expo:

```bash
npm start -- --tunnel
```

### API

A API NestJS fica em `apps/api`, mas é iniciada pelos scripts da raiz:

```bash
npm run api:start
```

Esse comando também inicia o PostgreSQL local antes de iniciar a API. Para
encerrar a API, interrompa o processo no terminal; para encerrar o banco,
execute `npm run services:down`.

Para gerar a build da API:

```bash
npm run api:build
```

Sem uma variável `PORT` definida, a API inicia na porta `3000`.

A API utiliza Prisma ORM para acessar o PostgreSQL. O aplicativo mobile não acessa diretamente o banco de dados.

### Banco de dados local

#### Variáveis de ambiente

O `.env.example` mantém apenas valores de exemplo e pode ser versionado. O `.env` contém a configuração local de cada integrante e não deve ser enviado ao repositório.

| Variável | Utilização |
| --- | --- |
| `POSTGRES_HOST` | Endereço do PostgreSQL usado pelo Docker Compose. |
| `POSTGRES_PORT` | Porta exposta pelo PostgreSQL. |
| `POSTGRES_USER` | Usuário do banco de dados local. |
| `POSTGRES_PASSWORD` | Senha do banco de dados local. |
| `POSTGRES_DB` | Nome do banco de dados local. |
| `DATABASE_URL` | URL completa usada pela API e pelo Prisma para acessar o PostgreSQL. |
| `PORT` | Porta HTTP em que a API será iniciada. |
| `JWT_SECRET` | Segredo da API para assinatura dos tokens de autenticação. |
| `JWT_EXPIRES_IN` | Tempo de validade dos tokens de autenticação. |
| `PASSWORD_PEPPER` | Segredo adicional da API usado na proteção das senhas. |
| `BCRYPT_SALT_ROUNDS` | Custo de processamento aplicado pelo bcrypt ao gerar hashes de senha. |
| `RECEPTION_NAME` | Nome do ponto institucional onde os itens poderão ser entregues. |
| `RECEPTION_INSTRUCTIONS` | Orientações para a entrega de itens nesse ponto. |
| `EXPO_PUBLIC_API_URL` | URL base da API disponibilizada ao aplicativo Expo. |

As variáveis `POSTGRES_*` configuram o serviço local do PostgreSQL. A API e o Prisma usam `DATABASE_URL`; as demais variáveis serão consumidas pelos recursos de autenticação e entrega conforme forem implementados.

Segredos como `JWT_SECRET`, `PASSWORD_PEPPER` e senhas do banco devem existir somente no ambiente da API. Eles nunca devem ser incluídos no aplicativo mobile nem receber valores reais no `.env.example`.

`EXPO_PUBLIC_API_URL` não é segredo: variáveis com o prefixo `EXPO_PUBLIC_`
podem ser incluídas no aplicativo pelo Expo. Em teste no navegador no mesmo
computador, use `http://localhost:3000`. Em um telefone físico, use o endereço
IP local do computador que executa a API, pois `localhost` no telefone aponta
para o próprio aparelho.

Para iniciar o PostgreSQL em segundo plano:

```bash
npm run services:up
```

Para parar o serviço:

```bash
npm run services:down
```

O banco utiliza um volume do Docker, portanto os dados permanecem disponíveis depois que o serviço é parado e iniciado novamente. O arquivo `.env` contém a configuração local e não deve ser commitado.

### Prisma e migrations

Com o PostgreSQL ativo, valide o schema e gere o Prisma Client:

```bash
npm run prisma:validate
npm run prisma:generate
```

Para verificar se o banco recebeu todas as migrations versionadas:

```bash
npm run prisma:migrate:status
```

Durante o desenvolvimento, crie uma migration com um nome que descreva a
alteração do schema:

```bash
npm run prisma:migrate:dev -- --name nome_descritivo
```

O comando `migrate dev` cria e aplica uma migration no banco local. Para aplicar
somente as migrations já existentes, sem gerar uma nova, use:

```bash
npm run prisma:migrate:deploy
```

Os arquivos em `infra/prisma/migrations` fazem parte do histórico do banco e
devem ser versionados. Uma migration já aplicada não deve ser editada; novas
mudanças no schema devem gerar uma nova migration.

## Comandos úteis

```bash
# Verifica o lint do aplicativo mobile
npm run lint

# Verifica o lint da API
npm run api:lint:check

# Corrige automaticamente problemas de lint da API quando possível
npm run api:lint:fix

# Executa uma vez os testes e2e da API, como na CI
npm run api:test

# Executa os testes e2e da API em modo de observação
npm run api:test:e2e

# Verifica a formatação de todo o repositório
npm run prettier:check

# Corrige a formatação de todo o repositório
npm run prettier:format
```

No estado atual, `api:test:e2e` executa o Jest em modo de observação. Use
`Ctrl+C` para encerrar a execução depois de verificar os resultados.

Não commite o arquivo `.env`. Ele contém configurações locais; o arquivo `.env.example` serve apenas como modelo sem segredos.

## Organização do projeto

- `app`: rotas e telas do aplicativo Expo Router;
- `components`, `constants`, `hooks` e `assets`: recursos reutilizáveis fornecidos ou evoluídos a partir do template;
- `apps/api`: API NestJS e regras do sistema;
- `infra`: Docker Compose, schema Prisma, migrations e scripts de infraestrutura;
- `docs`: decisões e referências do projeto;
- `instrucoes-IA`: instruções de apoio para uso da IA no desenvolvimento.

## Como contribuir

As orientações sobre branches, commits, verificações locais e pull requests estão no [guia de contribuição](./CONTRIBUTING.md).

## Licença

Este projeto está sob a licença [MIT](./LICENSE).
