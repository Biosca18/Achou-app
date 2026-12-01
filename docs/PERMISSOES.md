# Política de permissões do Achou!

## Princípio

Uma permissão sempre combina **ação**, **recurso** e **contexto**. Estar autenticado não autoriza automaticamente editar ou remover qualquer dado.

```text
usuário autenticado + ação + recurso + contexto do recurso
```

O contexto é validado pela API a partir do JWT e do registro consultado no banco. A API nunca aceita um `userId`, `authorId` ou flag enviada pelo mobile como prova de que a pessoa é dona de um recurso.

## Ações padronizadas

| Ação | Significado |
| --- | --- |
| `READ` | Consultar dados permitidos. |
| `CREATE` | Criar um recurso em nome do usuário autenticado. |
| `UPDATE` | Alterar um recurso existente. |
| `DELETE` | Remover um recurso existente. |
| `RESOLVE` | Marcar uma publicação como resolvida. |

## Publicações no MVP

Todos os acessos exigem usuário autenticado do ambiente institucional.

| Recurso / ação | Usuário comum | Contexto obrigatório | Dados que podem ser expostos |
| --- | --- | --- | --- |
| `READ` lista e detalhe de publicação ativa | Permitido | Publicação `ACTIVE`. Não exige autoria, inclusive se a conta autora já foi excluída. | Dados do objeto, foto e ponto de recepção salvos no snapshot da publicação; nunca e-mail, senha, hash, pepper ou dados internos do autor. |
| `READ` publicação resolvida | Permitido apenas ao autor | JWT pertence ao autor. Para outro usuário, responder como não encontrada. | Dados da própria publicação. |
| `CREATE` publicação | Permitido | API define autor pelo JWT. | Publicação criada e dados públicos. |
| `UPDATE` publicação | Permitido apenas ao autor | JWT pertence ao autor e publicação está `ACTIVE`. | Publicação atualizada. |
| `DELETE` publicação | Permitido apenas ao autor | JWT pertence ao autor. | Confirmação sem dados sensíveis. |
| `RESOLVE` publicação | Permitido apenas ao autor | JWT pertence ao autor e publicação está `ACTIVE`. | Publicação resolvida. |
| `READ` minhas publicações | Permitido | Consulta sempre filtra pelo usuário do JWT. | Apenas registros do próprio usuário, incluindo resolvidos. Publicações com `authorId` nulo não aparecem. |

Não há administrador, moderador ou papel especial no MVP. A regra de autoria é a única permissão de escrita, remoção e resolução. Se a conta autora for excluída, `authorId` passa a ser nulo e ninguém obtém permissão de alterar a publicação preservada.

## Dados de usuário

O usuário pode receber os próprios dados públicos no cadastro e login. O MVP não cria consulta de perfil de terceiros, nem expõe e-mail de outra pessoa em listagens ou detalhes de publicações. Uma publicação não precisa carregar a conta autora: os dados necessários à sua leitura já são snapshots do próprio registro.

## Como a API aplica a regra

1. Guard JWT valida token e identifica a pessoa autenticada.
2. O controller obtém o usuário atual do contexto criado pelo guard.
3. O service consulta o recurso pelo identificador da rota.
4. O service compara `publication.authorId` com o `user.id` do JWT.
5. Se a ação não for permitida, lança `AuthorizationError`; o filtro global devolve a resposta customizada.

Exemplo para tentativa de alterar publicação de outra pessoa:

```json
{
  "name": "AuthorizationError",
  "message": "Você não tem permissão para realizar esta ação nesta publicação.",
  "action": "Acesse apenas as suas próprias publicações.",
  "status_code": 403
}
```

Para uma publicação resolvida de outra pessoa, retornar `NotFoundError` com 404 evita confirmar que o registro existe.

## Testes obrigatórios

- Um usuário pode ler uma publicação ativa criada por outra pessoa, sem receber dados privados do autor.
- Um usuário não consegue listar publicações de outra pessoa pela rota “minhas publicações”, mesmo tentando enviar outro identificador na requisição.
- Um usuário não consegue editar, remover ou resolver publicação de outra pessoa; cada caso espera exatamente `AuthorizationError` 403.
- Um usuário não consegue acessar publicação resolvida de outra pessoa; espera exatamente `NotFoundError` 404.
- O autor consegue executar as ações permitidas na própria publicação ativa.
