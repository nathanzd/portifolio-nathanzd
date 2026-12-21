# Blog do Nathanzd

Na raiz do repositório, com Python 3.11+ e Node 22, execute no PowerShell:

~~~powershell
python -m pip install -r blog/requirements.txt
npm ci
npm run build
python blog/app.py
~~~

Abra http://127.0.0.1:5000/blog/ para revisar. O Flask lê os posts a cada acesso. A raiz serve o portfólio compilado em out. Sem esse build, ela redireciona ao site público.

Para desenvolver os dois juntos, mantenha python blog/app.py rodando na porta 5000 e execute npm run dev em outro terminal. Acesse http://localhost:3000/blog. O Next encaminha as páginas e os arquivos do blog ao Flask durante o desenvolvimento.

## Imagens e miniaturas

Coloque as imagens em `blog/images/`. Use nomes em minúsculas, sem espaços, com letras de a a z, números, hífen ou sublinhado. São aceitos JPG, JPEG, PNG, WebP, GIF e SVG. Use apenas SVG de origem confiável. Para compartilhamento em redes sociais prefira JPG ou PNG em 1280 × 720.

Para exibir uma capa, inclua estes dois campos antes de `+++` no arquivo do post. A capa é opcional e vale também para notícias.

~~~toml
cover = "join.svg"
cover_alt = "Um pedido ligado a duas linhas de itens por uma junção SQL."
~~~

A listagem mostra um recorte central 16:9. O Flask gera uma miniatura WebP para imagens rasterizadas e usa o próprio arquivo para SVG. No artigo, a capa aparece inteira. Para incluir imagens no corpo, coloque cada imagem em uma linha entre parágrafos depois de `+++`.

~~~markdown
![Diagrama de um pedido ligado a dois itens](../images/join.svg)
~~~

Use o Markdown acima para que a exportação identifique os arquivos. Envie os arquivos de imagem junto com o post ao Git. A exportação copia somente as imagens locais referenciadas em posts publicados. Para atualizar o servidor local após instalar Pillow, reinicie o Flask e o Next.

## Publicação

Crie blog/posts/meu-artigo.md com letras minúsculas, números e hífens. O nome define o endereço permanente. Exemplo:

~~~text
title = "Título específico"
description = "O problema que o artigo resolve."
date = 2026-12-21
kind = "Artigo"
topic = "Python"
draft = true
+++
Texto em Markdown.

## Exemplo
~~~

Use Artigo ou Notícia. Troque a data pela de publicação e retire draft quando estiver pronto. A data organiza os posts e não agenda a publicação. Use somente Markdown de autores confiáveis, pois o HTML é permitido. Rascunhos não entram na exportação limpa, mas arquivos enviados ao Git ficam visíveis a quem acessa o repositório.

Para gerar a versão estática completa, rode sempre npm run build seguido de python blog/app.py export. O primeiro recria out e evita manter páginas removidas. Revise as três publicações iniciais antes do envio. Inclua os arquivos do portfólio ainda sem rastreamento, como src/images/nathan.png, src/app/projects.json, public/favicon.ico e public/curriculo.html.

O site é publicado na raiz de https://portfolio.nathanzd.com/. Para mudar o domínio, atualize a URL canônica em src/app/layout.js, o link em public/curriculo.html e o valor padrão de SITE_URL em blog/app.py. Envie https://portfolio.nathanzd.com/sitemap.xml ao Google Search Console e acompanhe as consultas por Nathanzd e Nathan Ferreira.

## Revisão de interface

O retrato, a assinatura pixelada e o contraste alto identificam o autor. A seção Projetos vazia interrompia a navegação e agora depende do cadastro. A listagem mantém a assinatura visual, com filtros por tipo. Nos artigos, a coluna de 730 px e o código com rolagem própria ajudam na leitura. O blog está em português. O seletor de idioma continua restrito ao portfólio.
