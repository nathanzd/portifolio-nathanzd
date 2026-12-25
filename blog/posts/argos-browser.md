title = "Argos Browser e a execução de múltiplas tarefas através do Codex"
description = "Veja como conectar o Argos ao Codex e usar quatro janelas do Edge para pesquisar tendências, vagas, notícias e issues do GitHub em paralelo."
date = 2026-12-24
kind = "Artigo"
topic = "Automação"
cover = "argos-04.png"
cover_alt = "Dei ao Codex o controle do Edge. Quatro janelas verdes sobrepostas com o olho pixelado do Argos Browser."
draft = false
+++
Aproveitando o hype do [Skydive](https://openai.com/index/meet-skydive/), resolvi compartilhar com vocês uma ferramenta que desenvolvi em Python pra possibilitar que um agente de inteligência artificial interaja com o meu navegador.

A princípio, o que eu queria era conseguir solicitar ao Codex que acessasse um determinado site, realizasse uma pesquisa e me retornasse o resultado.

Inclusive, uma das pesquisas que fiz utilizando o Argos foi no LinkedIn. Queria entender quais assuntos relacionados a desenvolvimento de software e inteligência artificial estavam gerando mais interação e o que essas publicações tinham em comum.

Até aí, um navegador me atendia perfeitamente.

Agora, se enquanto o Codex estiver realizando essa pesquisa eu quiser que ele acesse o GitHub e verifique as issues abertas nos meus projetos, por que eu teria que aguardar a conclusão da pesquisa no LinkedIn?

Foi daí que surgiu a ideia de possibilitar a utilização de mais de um navegador simultaneamente.

## Mas onde eu utilizaria o Argos?

Imagine começar o expediente com o seguinte pedido ao Codex:

> Abra quatro navegadores utilizando o Argos e execute as seguintes tarefas simultaneamente:
>
> - **Edge 1 — LinkedIn:** pesquise as principais tendências de inteligência artificial e engenharia de software da última semana.
> - **Edge 2 — GitHub:** analise as issues abertas dos meus projetos e identifique possíveis prioridades.
> - **Edge 3 — Pesquisa de mercado:** levante vagas de engenharia de software e identifique as tecnologias mais requisitadas.
> - **Edge 4 — Notícias:** pesquise novidades sobre Python, cloud computing e agentes de IA.
>
> Ao finalizar, gere um relatório individual de cada atividade e consolide os principais resultados.

Vamos pegar a pesquisa no LinkedIn e o levantamento das vagas como exemplo.

Supondo que, ao longo da semana, boa parte das publicações que apareceram pra mim no LinkedIn estivesse relacionada a uma determinada tecnologia, será que as empresas também estão solicitando conhecimento nessa tecnologia nas vagas que estão disponibilizando?

Dependendo das pessoas que eu sigo e das publicações com as quais interajo, posso ter a impressão de que todo mundo está utilizando uma ferramenta que, até o momento, sequer apareceu nas vagas que me interessam.

E aqui já cabe uma primeira alteração no pedido que fiz ao Codex.

> Na pesquisa de vagas, considere apenas oportunidades de nível pleno pra desenvolvimento backend, remotas no Brasil, publicadas nos últimos sete dias. Desconsidere vagas duplicadas e separe o que a empresa solicita como requisito do que ela considera um diferencial.

Vamos imaginar que, das 20 vagas encontradas, oito mencionem Kubernetes. Ao ler a descrição de cada uma delas, a gente percebe que, das oito, cinco consideram esse conhecimento um diferencial.

Perceba que, dependendo de como eu solicitar essa informação, posso receber um relatório dizendo que 40% das vagas exigem conhecimento em Kubernetes, quando, nesse exemplo, apenas três das 20 vagas têm esse requisito.

Os números são fictícios, mas é esse tipo de tratativa que eu incluiria na pesquisa.

Agora, o que as notícias sobre Python têm a ver com as issues dos meus projetos no GitHub?

Pode ser que não tenham relação nenhuma.

Mas vamos supor que dois usuários tenham relatado um erro na instalação de um dos meus projetos e, ao consultar as novidades da semana, o Codex identifique que uma das bibliotecas que utilizo deixou de dar suporte a uma determinada versão do Python.

Nesse caso, antes de sair alterando o código, eu já tenho uma informação que pode me ajudar a reproduzir o erro. Qual a versão do Python e da biblioteca que esses usuários estão utilizando?

É por isso que, além dos quatro relatórios individuais, solicitei a consolidação dos resultados.

## Como funciona o Argos Browser?

Pra quem já utilizou o Selenium com Python, provavelmente o código abaixo é bem familiar.

```python
driver.get("https://example.org")
print(driver.title)
```

Se eu já sei qual site acessar, qual campo preencher e em qual botão clicar, consigo desenvolver um script pra realizar esse processo.

Agora, no exemplo das vagas, como eu vou saber de antemão em quais sites o agente vai encontrar as oportunidades, como as informações estão dispostas em cada página e se ele vai precisar clicar em “Exibir mais” pra conseguir ler a descrição completa?

Pra isso, disponibilizei ao agente uma série de ferramentas que permitem consultar o conteúdo da página e interagir com os elementos disponíveis nela.

Através do `snapshot`, por exemplo, o Codex consegue obter o texto visível na página e os seletores CSS de elementos como campos, links e botões. Com essas informações, ele pode identificar o botão “Exibir mais”, solicitar o clique através da ferramenta `click` e realizar uma nova leitura da página.

Quem efetivamente realiza o clique no navegador é o Selenium.

Pra disponibilizar essas funcionalidades ao Codex, implementei um [servidor MCP em Python](https://github.com/nathanzd/Argos_Browser/blob/main/argos_mcp.py). Atualmente o Argos conta com 14 ferramentas. O próprio Codex inicia o servidor localmente e se comunica com ele através da entrada e saída padrão do processo, o `stdio`.

## E como ficam as requisições simultâneas?

Vamos voltar ao nosso exemplo. O Codex solicitou a abertura de uma vaga e o site está demorando pra carregar. O que acontece se, nesse meio tempo, chegar uma requisição pra consultar uma issue no GitHub?

Essa foi uma das alterações que precisei fazer na arquitetura do Argos.

Inicialmente, eu tinha uma única instância do Edge. Hoje, através do [BrowserPool](https://github.com/nathanzd/Argos_Browser/blob/main/browser_pool.py), consigo gerenciar várias instâncias, cada uma com seu próprio perfil, cookies, diretório de downloads e fila de execução.

Quando solicito ao Codex que abra quatro navegadores, ele pode utilizar a ferramenta `open_browsers` informando `{"count": 4}`. A partir daí, cada requisição leva o identificador do navegador que vai executar aquela ação, o `browser_id`.

Pra cada instância, utilizei um `ThreadPoolExecutor` com uma única thread.

Mas se a ideia é executar várias ações simultaneamente, por que uma única thread?

Porque eu preciso que a consulta ao GitHub possa ocorrer enquanto o site de vagas carrega. Já a leitura da descrição da vaga precisa aguardar a abertura da própria vaga.

Sendo assim, as requisições destinadas ao mesmo navegador são executadas uma de cada vez, enquanto as filas dos demais navegadores podem ser processadas em paralelo.

Também implementei a ferramenta `run_parallel`, que possibilita o envio de várias ações em uma única chamada. Considerando que as páginas já estejam abertas, teríamos algo parecido com o exemplo abaixo.

```json
{
  "requests": [
    {"browser_id": "edge1", "action": "snapshot"},
    {"browser_id": "edge2", "action": "snapshot"},
    {"browser_id": "edge3", "action": "wait_for", "arguments": {"selector": "#lista-vagas", "seconds": 10}},
    {"browser_id": "edge3", "action": "snapshot"},
    {"browser_id": "edge4", "action": "snapshot"}
  ]
}
```

Utilizei um seletor fictício, `#lista-vagas`, pra exemplificar a espera pelo carregamento da relação de vagas no `edge3`.

Caso o elemento não seja localizado dentro do prazo, a ferramenta `wait_for` retorna um erro e a leitura seguinte do `edge3` é pulada. As consultas ao LinkedIn, ao GitHub e às notícias continuam normalmente. Ao final, o Argos devolve os resultados na mesma ordem em que as ações foram solicitadas.

Nesse caso, eu poderia simplesmente pedir ao Codex:

> Refaz pra mim só a pesquisa das vagas no edge3 e atualiza o relatório consolidado com as informações que estavam faltando.

Outro detalhe é que consigo utilizar o mesmo recurso com múltiplos agentes. Nesse cenário, atribuo um navegador diferente pra cada um. Se dois agentes utilizarem a mesma janela, um deles pode mudar de página enquanto o outro ainda está analisando o conteúdo anterior.

## Como eu testei o paralelismo?

Abrir quatro janelas do Edge e acessar quatro sites diferentes me trouxe uma dúvida. Como eu poderia garantir que as requisições estavam sendo realizadas simultaneamente, considerando que uma página poderia carregar tão rápido que eu sequer perceberia a diferença?

Pra validar esse comportamento, criei uma página local que só liberava a resposta após receber as quatro requisições.

Se o Argos aguardasse o retorno da primeira requisição pra realizar a segunda, a primeira ficaria aguardando até estourar o tempo limite do teste.

As quatro requisições chegaram dentro do prazo. Também simulei uma falha em uma das filas pra verificar se as demais continuariam sendo processadas.

Deixei o [código do teste no GitHub](https://github.com/nathanzd/Argos_Browser/blob/main/tests/check_multi_edge.py) e uma [simulação no site do Argos](https://argos.nathanzd.com/#demo) pra quem quiser visualizar esse comportamento sem precisar instalar a ferramenta.

## Como utilizar o Argos com o Codex?

Utilizei o Windows com o Microsoft Edge, Python 3.13, Git e o Codex CLI. Com o Codex já configurado, abra o PowerShell na pasta em que deseja salvar o projeto e execute os comandos abaixo.

```powershell
git clone https://github.com/nathanzd/Argos_Browser.git
Set-Location Argos_Browser
python -m venv venv
$py = (Resolve-Path venv/Scripts/python.exe).Path
& $py -m pip install -r requirements-mcp.txt
& $py tests/check_mcp.py
```

O retorno esperado é `Argos MCP OK (14 tools)`. Esse primeiro teste verifica a comunicação com o servidor MCP sem abrir o navegador.

Ainda no mesmo terminal, adicione o Argos ao Codex.

```powershell
codex mcp add argos -- $py -u (Resolve-Path argos_mcp.py).Path
codex mcp get argos
```

Agora é só abrir uma nova conversa e fazer um primeiro teste.

> Abra o example.org no edge1 e o example.com no edge2 utilizando o Argos. Me retorne o título e o endereço de cada página e feche apenas o edge2.

Os dois sites costumam apresentar o mesmo título. Por isso, pedi também o endereço de cada página.

Na primeira execução, o Selenium pode precisar de acesso à internet pra obter o driver compatível com a versão do Edge instalada na máquina. Como cada instância tem seu próprio perfil, pode ser necessário realizar o login no LinkedIn e no GitHub diretamente nas respectivas janelas. Utilize apenas os acessos que você tem autorização pra automatizar.

## Preciso utilizar o Codex?

Não. Também desenvolvi uma API utilizando o FastAPI, possibilitando que outros agentes que tenham acesso ao servidor local realizem requisições HTTP e interajam com o navegador.

Voltando ao exemplo do início do artigo, se eu já tenho um script que acompanha as issues dos meus projetos, preciso esperar o Codex terminar a pesquisa no LinkedIn pra rodar esse script?

Posso deixar o script trabalhando no `edge2` enquanto outro agente consulta o LinkedIn no `edge1`, ambos via HTTP. Cada um faz suas próprias chamadas ao `POST /execute` informando o `browser_id`. Se os dois usarem o mesmo identificador, as ações entram na mesma fila.

Também consigo enviar as quatro tarefas em uma única requisição. Pra testar, no mesmo ambiente virtual, inicio a API.

```powershell
& $py -m pip install -r requirements.txt
& $py server.py
```

Em outro terminal do PowerShell, vou abrir os quatro sites e pedir o título da página do GitHub.

```powershell
$api = 'http://127.0.0.1:8000'
$json = 'application/json'
Invoke-RestMethod "$api/browsers/open" -Method Post -ContentType $json -Body '{"count":4}'

$lote = @'
{
  "requests": [
    {"browser_id":"edge1","command":"driver.get('https://www.linkedin.com/feed/')"},
    {"browser_id":"edge2","command":"driver.get('https://github.com/issues')"},
    {"browser_id":"edge3","command":"driver.get('https://www.linkedin.com/jobs/')"},
    {"browser_id":"edge4","command":"driver.get('https://blog.python.org/')"},
    {"browser_id":"edge2","command":"driver.title"}
  ]
}
'@
$resultados = Invoke-RestMethod "$api/execute/parallel" -Method Post -ContentType $json -Body $lote
$resultados | Format-Table browser_id, state, result, exception
```

Repare que informei o `edge2` duas vezes. Pra consultar o título, preciso aguardar o GitHub carregar. Já a página de vagas pode abrir enquanto isso. Se aparecer a tela de login, o título que vou receber é o dela. É por isso que, antes de pedir ao agente pra analisar as issues, verifico em qual página ele chegou.

Aqui fiz só a primeira etapa. A partir daí, o agente precisa ler as páginas, escolher os filtros e consolidar os resultados. Se a navegação do GitHub falhar, o Argos pula a leitura do título naquele lote e as outras três pesquisas podem continuar.

Pra conferir as janelas, utilizo `GET /browsers`. O `edge1` da API e o `edge1` do MCP têm perfis separados. Mesmo que eu já tenha feito login pelo MCP, posso precisar entrar novamente pela janela do HTTP.

**Um cuidado importante.** A API executa Python. Mantenha o servidor em `127.0.0.1` e use apenas clientes de confiança. O exemplo usa a configuração padrão, sem autenticação. Pra exigir um token, defina `ARGOS_HTTP_TOKEN` antes de iniciar o servidor e envie o cabeçalho `Authorization: Bearer <token>` em cada chamada. Os detalhes estão no [README](https://github.com/nathanzd/Argos_Browser#vários-navegadores-via-http).

## Por onde começar?

Se quiser reproduzir o exemplo do início do artigo, sugiro começar com as duas pesquisas que motivaram a primeira pergunta. Informe ao Codex quais vagas fazem sentido pra você e quais assuntos quer acompanhar no LinkedIn. Peça também os links das publicações e das vagas utilizadas no levantamento.

E aí, a tecnologia que mais apareceu no seu feed durante a semana foi a mesma que as empresas mais solicitaram nas vagas que você pesquisou?

[Conheça o Argos Browser](https://argos.nathanzd.com/) · [Código-fonte no GitHub](https://github.com/nathanzd/Argos_Browser)
