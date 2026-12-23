# CineTela

Da escolha da sessão ao pagamento, o CineTela reúne a compra de ingressos e o pedido da lanchonete. Se duas pessoas tentarem reservar o mesmo assento, o PostgreSQL impede a venda em duplicidade.

[**Experimentar a bilheteria**](https://jcsvg.github.io/cinetela/experiencia) · [Ver filmes](https://jcsvg.github.io/cinetela/)

[![Vista da poltrona e reservas de grupo](capturas/experiencia.png)](https://jcsvg.github.io/cinetela/experiencia)

A simulação do Pages compartilha reservas de 90 segundos entre abas do mesmo navegador. O convite abre a sessão escolhida. Pagamentos, validação de ingresso, avaliações e programação são locais. Execute a API e o PostgreSQL para testar a compra autenticada.

| Filmes em cartaz | Sessões por cinema |
| :---: | :---: |
| ![Filmes em cartaz](capturas/home.jpg) | ![Sessões por cinema](capturas/filme.jpg) |

| Escolha de assentos | Lanchonete e resumo do pedido |
| :---: | :---: |
| ![Escolha de assentos](capturas/assentos.jpg) | ![Lanchonete e resumo do pedido](capturas/lanchonete.jpg) |

## Ferramentas usadas

| Ferramenta | Uso no projeto |
| --- | --- |
| React, TypeScript e Tailwind CSS | Telas de compra e áreas de gestão do cinema. |
| Vite | Servidor de desenvolvimento e encaminhamento das requisições para a API. |
| PHP 8.4 e PDO | Cálculo dos preços e gravação de ingressos e pedidos. |
| PostgreSQL 18 | Transações e restrição de um ingresso por assento em cada sessão. |
| Docker Compose | Inicialização do banco, da API e da interface. |

## Como a compra funciona

Cada parte roda no seu container, e o `docker-compose.yml` liga as três:

- **Banco (`db`):** um PostgreSQL 18. Na primeira subida ele executa sozinho `backend/database/01-schema.sql`
  (tabelas) e `02-seed.sql` (3 cinemas, 9 filmes, sessões dos próximos 7 dias e a lanchonete de cada cinema).
- **API (`backend`, PHP, porta 8000):** o servidor embutido do PHP manda toda requisição para `public/index.php`.
  Dali, o `Router` escolhe o controller, o controller chama um repositório (que tem todo o SQL) e a resposta volta
  em JSON. O back também cuida do que não pode ficar no navegador: calcula o preço do pedido, grava pedido,
  ingressos e itens numa transação e impede vender o mesmo assento duas vezes (um índice único do banco).
- **App (`frontend`, React, porta 5173):** o Vite serve as telas e repassa tudo que começa com `/api` para o
  container da API. O estado de login fica no navegador (`localStorage`), e a compra em andamento no
  `sessionStorage`. Os filtros da página inicial ficam na URL.

## Como rodar

Precisa de [Docker](https://docs.docker.com/get-docker/) com Compose. Na pasta do projeto:

```bash
docker compose up --build --renew-anon-volumes
```

Se tiver o [mise](https://mise.jdx.dev) instalado, o mesmo em um comando só, que sobe tudo em segundo plano, espera a
API responder e mostra onde abrir:

```bash
mise run start
```

Na primeira vez demora um pouco (baixa as imagens e instala as dependências). Quando os três containers subirem:

- **App:** http://localhost:5173
- **API:** http://localhost:8000 (teste em http://localhost:8000/api/saude, que deve responder `{"status":"ok","banco":"ok"}`)

Para parar, `Ctrl+C` no terminal (ou `docker compose down` em outro, ou `mise run down` se subiu com o mise). Os dados
do banco ficam guardados.

**Contas de teste** (senha `senha123` para todas):

| E-mail | Papel | O que dá para fazer |
|---|---|---|
| `cliente@cine.dev` | cliente | escolher assentos, comprar e cancelar pedidos |
| `gerente@cine.dev` | gerente do Cine Aurora | gerenciar salas, sessões, lanchonete e vendas do próprio cinema |
| `admin@cine.dev` | administrador | gerenciar filmes, cinemas e usuários, e ver o relatório geral |

Sem entrar, dá para navegar, filtrar os filmes e escolher assentos. Só o pagamento exige conta. Para pagar, use o
cartão de teste `4111 1111 1111 1111`, validade `12/35`, código `123` (nenhum cartão é cobrado nem guardado).

**Quando algo der errado:**

- Ver os erros da API: `docker compose logs -f backend`.
- Recriar o banco do zero (apaga os dados e renova as sessões, que são geradas para os 7 dias seguintes à criação do
  banco): `docker compose down -v` e depois `docker compose up --build --renew-anon-volumes`. Faça isso também depois
  de alterar `01-schema.sql` ou `02-seed.sql`, porque o Postgres só os executa com o banco vazio.
- Porta 5173 ou 8000 em uso: feche o que a usa, ou mude o número à esquerda do `:` em `ports` no
  `docker-compose.yml`.
