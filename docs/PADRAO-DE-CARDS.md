# Padrão de cards do MVP

Este padrão torna as issues executáveis por uma pessoa, revisáveis por outra e distribuíveis entre três integrantes sem criar dependências artificiais.

## Um card está pronto para entrar no quadro quando

- possui um único resultado principal: uma configuração, endpoint, tela, suíte de testes ou verificação;
- informa o que fica dentro e fora do seu escopo;
- depende somente do que realmente condiciona seu início: bloqueio técnico, quando o item precisa de algo que ainda não existe, ou conclusão da etapa anterior, quando começar antes deixaria o trabalho anterior pela metade;
- contém critérios de aceite que podem ser observados, executados ou testados;
- pode ser concluído e revisado sem exigir alterações não combinadas em outro card;
- é pequeno o bastante para uma pessoa entender, implementar e explicar a decisão tomada.

Um card pode exigir mais de um arquivo quando todos participam do mesmo resultado. Por exemplo, controller, service e DTO formam uma única entrega de endpoint; não devem ser separados apenas para aumentar a quantidade de issues.

## Atribuição dos cards

Cada card possui um responsável principal e um revisor cruzado. O responsável conduz a execução; o revisor confere critérios de aceite, testes, segurança e integração. A M0 é coletiva: Lucas, Matheus e Luane repetem todos os passos em seus próprios computadores e revisam juntos. A partir da M1, a distribuição usa fatias verticais: cada pessoa acompanha funcionalidades completas, com API, testes e mobile quando a funcionalidade possuir essas partes. Os cards já foram criados no GitHub; Lucas e Matheus receberam suas atribuições, enquanto os cards da Luane aguardam sua entrada na organização.

## Regras para trabalho em três pessoas

1. A ordem da milestone mostra a sequência humana de aprendizado e integração. A M0 é uma exceção intencional: todos os integrantes executam os mesmos passos no próprio computador para que ninguém fique com um ambiente que não sabe reproduzir.
2. Depois que o contrato de uma rota estiver definido, a mesma pessoa responsável pela fatia pode implementar a API, preparar os testes e construir ou integrar a tela com dados simulados. Outra pessoa pode revisar ou apoiar quando necessário, mas testes não são tratados como uma função isolada.
3. Mobile depende do contrato e da rota disponível para integração final; testes dependem da regra de API que será verificada. Nenhum dos dois deve bloquear artificialmente o outro.
4. Mudanças no contrato REST, nas permissões ou nas decisões técnicas exigem alinhamento antes de iniciar cards que os consomem.
5. Uma pessoa não assume o card de outra para “desbloquear” a integração. O bloqueio deve ser registrado, e o trabalho continua em dados simulados, testes ou revisão que não alterem o contrato.

## Tamanho esperado

Como referência, um card deve caber em uma entrega curta, com no máximo cerca de cinco atividades centrais. Cenários de teste podem ter vários casos quando todos protegem uma única rota ou regra. Quando o card mistura endpoints independentes, telas independentes ou regras de negócio diferentes, ele deve ser dividido.

## Resultado da revisão atual

| Milestone | Resultado | Ajuste aplicado |
| --- | --- | --- |
| M0 — Fundação | Aprovada como etapa coletiva | Todos os integrantes repetem a preparação no próprio computador e validam o ambiente; os cards não são distribuídos como trilhas exclusivas. |
| M1 — Autenticação | Aprovada como fatia vertical | Lucas acompanha o contrato global, os erros específicos de autenticação, cadastro, testes, login e telas de autenticação. |
| M2 — Criação | Aprovada como fatia vertical | Matheus acompanha API, testes e formulário de criação. |
| M3 — Consulta | Refinada como fatia vertical | Luane acompanha listagem, detalhe, testes e telas de consulta. |
| M4 — Gestão | Refinada como fatias verticais | Minhas publicações fica com Matheus; edição com Lucas; remoção e resolução com Luane, incluindo erros específicos, testes e telas correspondentes. |
| M5 — Integração | Refinada | A validação foi dividida em autenticação/criação, consulta/detalhes e gestão; o checklist continua como etapa final. |

O padrão será reavaliado sempre que uma nova issue for adicionada.
