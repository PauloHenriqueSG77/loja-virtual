# Loja Virtual — Paulo H ツ

Projeto de estudo: catálogo, carrinho, checkout com pagamento **de teste simulado**, pedidos e estoque transacional. Nenhum cartão real é pedido ou processado.

## Rodar
```bash
npm test
npm start
```
Abra `http://127.0.0.1:3000`.

## Decisões
- Node.js com módulos nativos e SQLite parametrizado, sem dependência externa.
- Baixa de estoque com `UPDATE ... SET stock = stock - ? WHERE id = ? AND stock >= ?`, dentro de transação. Se uma linha não muda, checkout responde 409 e nada é gravado.
- Pagamento teste aceita apenas tokens simulados de aprovado/recusado.
- Pedido só pode ser lido com token aleatório; no banco fica apenas o hash. Token errado responde 404 genérico, sem revelar se o pedido existe.
- Validação de itens/quantidades, payload limitado, rate limit no checkout, CSP e cabeçalhos de segurança, frontend com `textContent` contra XSS, erro genérico e nenhum secret no frontend ou repositório.
- Critérios: código limpo e parâmetros fundamentais de segurança definidos por Paulo/Celeste.

## Limites honestos
Sem login de cliente, sem gateway real, sem frete, sem deploy público e sem custo. Próximo passo seria integrar gateway em ambiente sandbox com webhook idempotente.

<sub>oguro</sub>
