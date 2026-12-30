# Loja Virtual — Paulo H ツ

Projeto de estudo: catálogo, carrinho, checkout com pagamento **de teste simulado**, pedidos e estoque transacional. Nenhum cartão real é pedido ou processado.

## Demo hospedada — Oguro Shop
**https://paulohenriquesg77.github.io/loja/** — a demo se chama **Oguro Shop** (nome na navbar) e abre direto nos produtos e no carrinho; o limite honesto fica no botão **Informações importantes** da navbar, em modal. Catálogo com **20 produtos**, cada um com foto realista gerada por IA (sem marca, recortada e otimizada em WebP, com texto alternativo), preços e estoques variados, busca por nome/descrição, filtro por categoria (Setup, Papelaria, Livros e Acessórios) e paginação de 6 produtos por página (anterior/próxima e números; busca ou categoria volta para a página 1), carrinho e checkout de teste funcionando no navegador, sem cartão real. Fundo com fogos leves de Ano Novo em canvas, atrás dos cards, respeitando prefers-reduced-motion. O seed do servidor local traz os mesmos 20 produtos.

Limite honesto da demo: é uma página estática no GitHub Pages. Estoque e pedidos ficam salvos só no navegador de quem visita (localStorage), não há servidor, entrega nem compra de verdade. A loja completa, com estoque transacional no SQLite, é este repositório rodando local.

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
Sem login de cliente, sem gateway real e sem frete. O servidor roda local, sem custo; a demo pública é estática e local ao navegador (ver acima). Próximo passo seria integrar gateway em ambiente sandbox com webhook idempotente.

## Parâmetros de segurança e código limpo

Regra permanente dos meus projetos (definida em 30/12/2026): revisar antes de publicar — nenhum segredo no frontend, entradas validadas, consultas parametrizadas, saída escapada contra XSS, permissão conferida em acesso por id (IDOR/BOLA), servidor sem chamar endereço arbitrário (SSRF), senha só com hash forte e salt, limite contra abuso de requisições, rotas administrativas sem exposição/enumeração e erro genérico para o usuário. Código limpo: nomes claros, funções pequenas com uma responsabilidade, erro explícito, testes das regras e refatoração sem mudar comportamento. Abaixo, o que se aplica **neste** projeto — sem afirmar proteção que ele não tem.

- **Aplica:** nenhum segredo no frontend/repositório; itens/quantidades validados; SQLite parametrizado; frontend com `textContent` contra XSS; baixa de estoque atômica em transação com 409 sem gravar pedido; pedido lido só com token aleatório guardado como hash, token errado = 404 genérico (IDOR/enumeração); payload limitado, rate limit no checkout, CSP/cabeçalhos e erro genérico.
- **Não se aplica / ainda não tem:** login/senha de cliente, cartão ou gateway real (pagamento é token simulado de teste), upload, frete e SSRF (servidor não busca URL de usuário). Servidor sem deploy público — a demo hospedada é estática, com estoque/pedidos só no navegador; gateway real exigiria sandbox, webhook idempotente e HTTPS.
- **Código limpo:** regra central — estoque nunca negativo — provada em teste de compras simultâneas (7/7) e limites honestos no README.

<sub>oguro</sub>
