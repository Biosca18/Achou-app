# Planejamento do MVP — Achou!

## 1. Objetivo e recorte

O Achou! centraliza registros de objetos perdidos e encontrados dentro de uma escola ou organização participante. O MVP cobre o ciclo essencial: autenticar, publicar, consultar, administrar uma publicação própria e encerrá-la como resolvida.

O aplicativo mobile consumirá exclusivamente uma API REST. O banco não será acessado pelo mobile. A recepção é o ponto físico de entrega, guarda e devolução dos objetos encontrados; isso é parte do contexto operacional, não um painel administrativo no MVP.

## 2. Escopo funcional rastreável

| ID | Entrega do MVP | Resultado esperado |
| --- | --- | --- |
| F01 | Cadastro | Pessoa cria conta para usar funções restritas. |
| F02 | Login | Usuário autentica e inicia sessão segura. |
| F03–F04 | Publicação | Usuário registra item perdido ou encontrado com título, descrição, categoria, local, data e foto. |
| F05 | Listagem | Usuário consulta publicações disponíveis no ambiente institucional. |
| F06 | Filtro | Usuário filtra por perdido ou encontrado. |
| F07 | Busca | Usuário localiza publicações por termos. |
| F08 | Detalhes | Usuário vê dados completos e o ponto de entrega definido pela instituição. |
| F09 | Minhas publicações | Usuário vê apenas os registros que criou. |
| F10 | Edição | Autor atualiza publicação própria. |
| F11 | Remoção | Autor remove publicação própria. |
| F12 | Resolvida | Autor indica que a situação foi resolvida. |

### Fora do MVP

Chat; mensagens entre usuários; notificações push; geolocalização, mapa ou rotas; login social; redes sociais; painel administrativo; moderação automática; relatórios analíticos; reputação, avaliações ou recompensas; recomendação automática de correspondências; mural público sem organização responsável; e gestão de múltiplas instituições no mesmo ambiente.

## 3. Histórias de usuário iniciais

- **US-01 (F01):** Como pessoa autorizada da instituição, quero criar uma conta para acessar o aplicativo.
- **US-02 (F02):** Como usuário cadastrado, quero entrar com minhas credenciais para acessar minhas funções.
- **US-03 (F03/F04):** Como usuário autenticado, quero publicar um objeto perdido ou encontrado com seus dados para registrar a ocorrência.
- **US-04 (F04):** Como usuário autenticado, quero anexar uma foto à publicação para facilitar o reconhecimento.
- **US-05 (F05):** Como usuário, quero listar publicações disponíveis para consultar os casos registrados.
- **US-06 (F06):** Como usuário, quero filtrar por perdido ou encontrado para reduzir os resultados.
- **US-07 (F07):** Como usuário, quero buscar por termos para localizar uma publicação.
- **US-08 (F08):** Como usuário, quero abrir os detalhes de uma publicação e saber o ponto de entrega.
- **US-09 (F09):** Como usuário, quero ver minhas publicações para acompanhar os registros que criei.
- **US-10 (F10):** Como autor, quero editar minha publicação para corrigir ou atualizar seus dados.
- **US-11 (F11):** Como autor, quero remover minha publicação para retirar um registro que não deve mais aparecer.
- **US-12 (F12):** Como autor, quero marcar minha publicação como resolvida para indicar o encerramento do caso.

O contrato funcional do MVP já foi concluído pelo grupo. As decisões de implementação que o complementam estão registradas em `DECISOES-TECNICAS.md`.

## 4. Milestones do MVP

As milestones abaixo foram cadastradas no GitHub e organizam a execução do MVP. Os detalhes executáveis estão nas issues do [GitHub Project](https://github.com/orgs/mobile-2026-2/projects/4).

| Milestone | Objetivo | Dependências |
| --- | --- | --- |
| M0 — Fundação técnica | Consolidar o aplicativo Expo Router já gerado na raiz, preparar a API NestJS em `apps/api`, integrar npm, Docker/PostgreSQL, Prisma, configuração local e verificações de qualidade. | Contrato funcional concluído |
| M1 — Usuários, autenticação e sessão | Entregar cadastro seguro, erros customizados, login, JWT e estrutura de consumo autenticado. | M0 |
| M2 — Criação de publicações | Entregar formulário, foto e criação de objetos perdidos/encontrados. | M1 |
| M3 — Consulta de publicações | Entregar listagem, busca, filtro, detalhes e telas correspondentes. | M2 |
| M4 — Gestão de publicações | Entregar minhas publicações, edição, remoção e marcação como resolvida. | M3 |
| M5 — Integração e qualidade | Testar fluxos principais, corrigir inconsistências e validar o MVP. | M1–M4 |

## 5. Estratégia de trabalho

- O contrato funcional já está definido; alterações nele exigem revisão explícita do grupo.
- Cada item deve ter objetivo, critérios de aceite e dependências.
- O contrato REST aprovado será a fonte de integração entre mobile e API.
- A M0 será executada por todos os integrantes em seus próprios computadores. A base mobile é o template Expo Router gerado na raiz com o comando trabalhado em aula; a equipe deve compreendê-la, validá-la e adaptá-la, sem recriá-la em outra pasta.
- Testes Jest acompanharão regras de negócio e comportamentos relevantes da API.
- Pull requests e revisão serão usados durante a implementação no GitHub.
- A M0 é coletiva. A partir da M1, a divisão usa fatias verticais: Lucas acompanha autenticação e edição, Matheus acompanha criação e minhas publicações, e Luane acompanha consulta, remoção e resolução. Todos participam de mobile, backend, testes e revisão conforme os cards.

## 6. Fluxo obrigatório de contribuição

Alterações de implementação, correção, configuração ou documentação devem seguir este fluxo:

1. Atualizar a `main` local e criar uma branch de trabalho a partir dela.
2. Implementar a issue na branch, fazendo commits pequenos e seguindo Conventional Commits.
3. Abrir um pull request da branch de trabalho para a `main`, relacionando a issue correspondente.
4. Solicitar a revisão de pelo menos um integrante e corrigir os apontamentos.
5. Aguardar os testes e verificações automáticas antes do merge.
6. Fazer o merge somente depois da aprovação e manter a `main` como branch integrada.

Não fazer commits diretamente na `main`. O trabalho deve ser desenvolvido na branch própria e entrar na branch principal por pull request.

## 7. Definition of Ready e Done (propostas)

Um item entra em desenvolvimento quando tiver objetivo, escopo, critérios de aceite, dependências conhecidas, impacto em API/mobile identificado e nenhuma decisão essencial em aberto.

Um item é concluído quando atende aos critérios de aceite, possui testes adequados ao risco, está integrado ao contrato vigente, foi revisado e não amplia o escopo do MVP.
