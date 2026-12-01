# Segurança do projeto

Segurança faz parte do desenvolvimento e da revisão, mas deve ser proporcional ao risco do MVP acadêmico. Não transforme toda alteração em arquitetura enterprise ou auditoria excessiva.

## Como analisar um risco

Ao encontrar um problema, explique:

1. o que está inseguro;
2. por que cria o problema;
3. qual classe de vulnerabilidade está relacionada;
4. impacto e condições de exploração;
5. princípio violado;
6. abordagem correta e por que reduz o risco;
7. pseudocódigo do fluxo quando necessário.

Considere especialmente controle de acesso, autenticação, autorização entre usuários e recursos, exposição de dados, validação de entrada, injection, configuração, erros, dependências, criptografia e limites de operações sensíveis. Use OWASP Top 10 e referências de APIs/mobile como orientação, sem aplicar controles sem ameaça correspondente.

## API e autorização

Autenticação não é autorização. O fato de a pessoa ter um JWT não permite acessar ou alterar qualquer publicação. A identidade deve vir da sessão validada; `userId`, `authorId` ou flags enviados pelo cliente nunca provam autoria.

Considere todo body, query, parâmetro de rota, header, upload e formulário manipulável. Validação no mobile melhora a experiência, mas a API precisa validar novamente tudo que protege integridade, regras e segurança.

Ao revisar acesso a um recurso:

```text
obter identidade autenticada
buscar recurso
verificar autorização no contexto do recurso
se não autorizado: negar
caso contrário: executar
```

## Exposição de dados e erros

Retorne somente os dados necessários. Uma entidade pode possuir e-mail, hash e datas internamente sem que esses campos pertençam à resposta HTTP. Não exponha senha, hash, pepper, segredo JWT, stack trace, query, caminho interno ou detalhes do banco.

Separe informações técnicas úteis para diagnóstico de mensagens seguras para o cliente. O frontend deve receber o contrato controlado de erro definido pelo projeto.

## Mobile e segredos

Observe armazenamento de tokens, logs, rede, TLS, permissões, deep links, intents, WebViews, clipboard, cache, backups, dependências e mensagens de erro.

Aplicações mobile podem ser inspecionadas. Senhas, chaves privadas, tokens e credenciais de serviços não são secretos apenas por estarem em `.env` ou escondidos no bundle. Segredos devem permanecer no servidor; configuração pública do cliente não deve ser tratada como segredo.

Ao recomendar uma proteção, explique a ameaça, o impacto e por que o controle é suficiente para este projeto.
