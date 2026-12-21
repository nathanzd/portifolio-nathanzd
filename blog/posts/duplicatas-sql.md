title = "Por que o total de vendas dobrou depois do JOIN?"
description = "Um pedido, dois itens e uma soma incorreta. Veja como identificar a origem da duplicação antes de levar os dados para o Power BI."
date = 2026-12-21
topic = "SQL"
cover = "join.svg"
cover_alt = "Um pedido ligado a duas linhas de itens por uma junção SQL."
kind = "Artigo"
+++
Uma loja recebeu um pedido de R$ 120 com dois itens, um de R$ 40 e outro de R$ 80. No painel, a receita aparece como R$ 240. Antes de revisar a medida em DAX, vale olhar para as linhas que chegaram ao modelo.

## O que cada linha representa?

Na tabela de pedidos, uma linha representa uma compra. Na tabela de itens, cada linha representa um produto daquela compra. Execute este exemplo em PostgreSQL ou SQLite para ver o efeito da junção.

~~~sql
WITH pedidos(id, total) AS (
  VALUES (1, 120)
), itens(pedido_id, valor) AS (
  VALUES (1, 40), (1, 80)
)
SELECT p.id, p.total, i.valor
FROM pedidos p
JOIN itens i ON i.pedido_id = p.id;
~~~

As duas linhas trazem o mesmo total de R$ 120. Somar a coluna de valores dos itens dá R$ 120. Somar o total do pedido dá R$ 240. A junção preservou os itens corretamente, mas mudou o significado de cada linha.

## Como manter uma linha por pedido

Se o painel precisa do valor da compra e da quantidade de linhas de itens, agrupe os itens antes da junção. Mantenha as duas expressões do WITH acima e substitua o SELECT pelo trecho abaixo.

~~~sql
SELECT p.id, p.total, COALESCE(i.linhas, 0) AS linhas
FROM pedidos p
LEFT JOIN (
  SELECT pedido_id, COUNT(*) AS linhas
  FROM itens
  GROUP BY pedido_id
) i ON i.pedido_id = p.id;
~~~

O resultado contém um pedido, R$ 120 de receita e duas linhas de itens. O LEFT JOIN também preserva pedidos que ainda não têm itens cadastrados. Se eles devem entrar na receita é uma decisão de negócio.

## Um teste para evitar regressões

Adicione um segundo pedido de R$ 120 sem itens. Agora a consulta deve retornar duas linhas e R$ 240 no total. Esse caso mostra por que usar `SUM(DISTINCT total)` é arriscado. Dois pedidos legítimos com o mesmo valor seriam contados como uma única venda.

Antes de atualizar o painel, compare a contagem de pedidos e a receita com a tabela de origem, usando o mesmo intervalo de datas e os mesmos filtros de status.
