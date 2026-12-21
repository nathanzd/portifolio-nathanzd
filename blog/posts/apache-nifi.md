title = "Apache NiFi e a centralização de dados de diferentes setores"
description = "Veja como separar arquivos do financeiro, consultar recebimentos com SQL e acompanhar falhas em um fluxo do Apache NiFi."
date = 2026-12-21
kind = "Artigo"
topic = "Apache NiFi"
cover = "apache-nifi.png"
cover_alt = "Símbolo do Apache NiFi sobre uma sequência binária, ao lado do título Apache NiFi e do subtítulo Integração de dados."
draft = false
+++
O Apache NiFi é uma solução open source para orquestração de fluxos de dados, possibilitando a ingestão, manipulação e distribuição desses dados entre os mais diversos sistemas.

Mas onde eu utilizaria o Apache NiFi?

Vamos imaginar que você trabalha na equipe de dados de uma empresa e foi solicitado o desenvolvimento de um indicador que apresente o valor vendido e o quanto desse valor já foi recebido, separado por filial.

O comercial utiliza um sistema que armazena os dados das vendas em um banco de dados, o financeiro disponibiliza diariamente um arquivo CSV com os recebimentos e a relação das filiais com seus respectivos responsáveis é mantida em uma lista do SharePoint.

Você conversa com o pessoal do financeiro e descobre que uma das filiais ainda não utiliza o mesmo sistema das demais, sendo assim, os recebimentos dessa filial são encaminhados em uma planilha do Excel.

E por aí vai.

Perceba que até o momento a gente sequer começou a falar sobre o desenvolvimento do indicador e já temos um banco de dados, um arquivo CSV, uma lista do SharePoint e um arquivo XLSX pra tratar.

Agora, se eu preciso atualizar esse indicador todos os dias, quem vai ficar responsável por buscar esses arquivos, realizar as devidas tratativas e disponibilizar esses dados pra equipe?

É justamente aí que entra o Apache NiFi.

## De onde surgiu o Apache NiFi?

Desenvolvido inicialmente pela NSA, agência de segurança nacional dos Estados Unidos, o NiagaraFiles, daí o nome NiFi, surgiu da necessidade de gerenciar o grande volume de informações que trafegava entre seus sistemas, possibilitando inclusive priorizar a entrega de determinadas informações.

O projeto foi disponibilizado à comunidade open source e hoje faz parte da Apache Software Foundation.

Trazendo essa necessidade pra nossa realidade, imagine que, além do arquivo de recebimentos do dia, o financeiro solicitou o reprocessamento dos últimos cinco anos. Faz sentido a atualização do indicador de hoje ficar aguardando o processamento de cinco anos de histórico?

Dependendo da necessidade, podemos separar esses fluxos e definir critérios de priorização nas filas do NiFi.

## Como funciona o Apache NiFi?

Através de uma interface web conseguimos desenvolver um pipeline de processamento, onde em cada etapa é realizada uma determinada tratativa pelos chamados processors.

Os processors funcionam como uma etapa de ação dentro do fluxo, permitindo acompanhar a criação de arquivos em um diretório, realizar requisições HTTP, consultar um banco de dados, converter arquivos e por aí vai.

Vamos pegar o arquivo de recebimentos do financeiro como exemplo. Supondo que o setor disponibilize um arquivo chamado `recebimentos.csv`, teríamos o seguinte conteúdo.

```csv
venda_id,filial,valor_recebido
1001,01,150.00
1001,01,100.00
1002,02,80.00
```

Através do processor `GetFile` conseguimos acompanhar um determinado diretório e realizar a ingestão dos arquivos disponibilizados nele. Ao realizar a leitura desse arquivo o NiFi cria o que chamamos de FlowFile.

E o que seria um FlowFile?

O FlowFile é a representação do dado que está trafegando pelo nosso fluxo. Ele possui atributos e uma referência ao conteúdo.

No nosso exemplo o conteúdo são as informações que você visualizou acima, já o nome do arquivo é disponibilizado através de um atributo chamado `filename`. Temos ainda outros atributos como o `path`, referente ao caminho relativo do arquivo, e o `uuid`, que identifica o FlowFile.

Perceba que temos três registros de recebimento e até aqui temos um único FlowFile. Isso é interessante porque, dependendo da tratativa que precisamos realizar, conseguimos trabalhar com os três registros sem precisar separar cada linha em um arquivo diferente.

Inclusive, se o financeiro disponibilizasse esses dados através de uma API, poderíamos realizar a requisição utilizando o `InvokeHTTP` e dar continuidade ao fluxo com o conteúdo da resposta. Ou seja, não precisamos necessariamente ter um arquivo salvo em uma pasta pra trabalhar com FlowFiles.

## E como eu direciono esses dados?

Vamos supor que o pessoal do financeiro utilize o mesmo diretório pra disponibilizar o CSV de recebimentos e um PDF com o fechamento do dia.

Como eu faço pra encaminhar somente os arquivos CSV pra próxima etapa do meu pipeline?

Uma das possibilidades é utilizar o processor `RouteOnAttribute`, que permite direcionar os FlowFiles de acordo com seus atributos. Podemos criar uma propriedade chamada `csv` com a seguinte expressão na linguagem do próprio NiFi, a Expression Language.

```text
${filename:toLower():endsWith('.csv')}
```

Estamos pegando o nome do arquivo, convertendo esse nome pra minúsculo durante a comparação e verificando se ele termina com `.csv`. Dessa forma, tanto o arquivo `recebimentos.csv` quanto o arquivo `RECEBIMENTOS.CSV` atendem à condição.

Com a estratégia `Route to Property name`, teremos uma saída chamada `csv` e, caso o FlowFile não atenda a nenhuma das condições configuradas, ele será direcionado pra saída `unmatched`.

Essas saídas são chamadas de relationships. Ao conectarmos um processor ao outro, definimos quais dessas saídas serão atendidas pela conexão.

Poderíamos então montar o seguinte fluxo.

```text
GetFile → RouteOnAttribute
              ├── csv       → PutFile → pasta de recebimentos
              └── unmatched → PutFile → pasta de conferência
```

O `PutFile` realiza a gravação do conteúdo do FlowFile em um diretório. Nesse caso utilizamos o mesmo tipo de processor duas vezes, alterando o diretório de destino de cada um deles.

Agora, se eu pegar o PDF e simplesmente alterar a extensão dele pra CSV, pra onde ele vai?

Pra pasta de recebimentos.

A única verificação que realizamos até o momento foi no nome do arquivo. Pra saber se o arquivo possui as colunas que precisamos e se os valores informados são válidos, temos que realizar uma tratativa no conteúdo.

## Trabalhando com os registros do arquivo

Voltando ao nosso CSV, reparou que a venda 1001 aparece duas vezes?

Vamos supor que essa venda tenha sido de R$ 250,00 e o cliente realizou dois pagamentos, um de R$ 150,00 e outro de R$ 100,00. Se eu remover uma das linhas por entender que a venda está duplicada, meu indicador já vai apresentar uma informação incorreta.

E se eu relacionar diretamente esses recebimentos com a tabela de vendas e somar o valor vendido após o relacionamento, os R$ 250,00 da venda vão aparecer duas vezes, totalizando R$ 500,00 em vendas.

Uma das formas de realizar essa tratativa é utilizar o processor `QueryRecord`, que possibilita a execução de consultas SQL sobre os registros do FlowFile.

Pra isso precisamos informar como será realizada a leitura e a escrita desses registros. Podemos utilizar um `CSVReader` pra leitura e um `JsonRecordSetWriter` pra disponibilizar o resultado em JSON. Esses componentes são chamados de Controller Services e podem ser compartilhados entre processors dentro do seu escopo.

Configurando a leitura com cabeçalho, a filial como texto pra manter o zero à esquerda e o valor recebido como decimal, poderíamos criar uma propriedade no `QueryRecord` com a seguinte consulta.

```sql
SELECT filial, venda_id, SUM(valor_recebido) AS total_recebido
FROM FLOWFILE
GROUP BY filial, venda_id
```

O `FLOWFILE` na consulta representa os registros do FlowFile que está sendo processado. Teríamos então R$ 250,00 recebidos pra venda 1001 da filial 01 e R$ 80,00 pra venda 1002 da filial 02.

Mas tem um detalhe. E se o cliente pagou os R$ 150,00 ontem e os R$ 100,00 hoje?

Como o financeiro disponibiliza um arquivo por dia, esses recebimentos estão em FlowFiles diferentes. A consulta que acabamos de montar vai totalizar os valores de cada arquivo separadamente. Nesse cenário eu armazenaria os recebimentos individualmente no banco de dados e realizaria a totalização considerando todo o período necessário pro indicador.

## Onde entram o ETL e o ELT?

O Apache NiFi pode participar das três etapas de um processo de ETL, extração, transformação e carga.

Poderíamos realizar a extração dos dados através do `GetFile`, realizar a transformação com o `QueryRecord` e efetuar a carga em uma tabela utilizando o `PutDatabaseRecord`, configurando o serviço de conexão com o banco, a leitura dos registros e a operação a ser realizada.

Caso a necessidade fosse somente converter o arquivo de CSV pra JSON, poderíamos utilizar o `ConvertRecord` com os serviços de leitura e escrita que comentamos anteriormente.

Já no ELT, extração, carga e transformação, podemos realizar a ingestão dos recebimentos e carregá-los em uma tabela de entrada, mantendo o detalhamento de cada pagamento. Com os dados disponíveis no banco, realizamos as transformações através de consultas SQL, relacionando os recebimentos com as vendas das respectivas filiais.

Nesse segundo cenário, se amanhã o financeiro solicitar uma alteração na regra de cálculo, conseguimos recalcular o indicador a partir dos dados armazenados, sem ter que solicitar novamente todos os arquivos.

## E se o banco de dados ficar indisponível?

Ao conectarmos dois processors é criada uma conexão que possui uma fila. Sendo assim, enquanto um processor realiza a ingestão dos arquivos, o outro pode consumir os FlowFiles que estão aguardando nessa fila.

Se o financeiro disponibilizar mil arquivos e a gravação no banco estiver mais lenta que a leitura, vamos começar a acompanhar o aumento dessa fila através da própria interface do NiFi.

Podemos configurar na conexão um limite pela quantidade de FlowFiles e outro pelo volume de dados. Ao atingir um desses limites, o NiFi suspende novos agendamentos do componente que está alimentando aquela conexão até que a fila volte a ficar abaixo dos limites. Esse mecanismo é chamado de back pressure.

Agora, o que acontece com o FlowFile que o processor já tentou gravar no banco?

O `PutDatabaseRecord` possui as saídas `success`, `retry` e `failure`. Podemos configurar novas tentativas com intervalo e limite pra saída `retry` e encaminhar os casos que precisam de intervenção pra um fluxo de conferência, gerando uma notificação pra equipe responsável.

Se veio uma data inválida no arquivo, por exemplo, tentar inserir o mesmo registro a cada cinco segundos dificilmente vai resolver o problema.

E ainda temos outra situação. Se o financeiro disponibilizar o mesmo arquivo duas vezes, vamos contabilizar o recebimento duas vezes?

Lembra que a venda 1001 possui dois pagamentos? Pra evitar duplicidade eu solicitaria ao financeiro que disponibilizasse também o identificador de cada recebimento. Se esse identificador for único por filial, podemos criar uma restrição de unicidade no banco considerando a filial e o identificador do recebimento e definir como a carga vai tratar um registro já existente.

O `uuid` do FlowFile não resolve esse problema, uma nova ingestão do mesmo arquivo pode gerar um novo FlowFile com outro identificador.

## Como acompanhar por onde o dado passou?

Imagine receber a seguinte mensagem do financeiro.

“Disponibilizei o arquivo às 8 horas e até agora os recebimentos da filial 02 não apareceram no indicador.”

Através do Data Provenance conseguimos pesquisar os eventos registrados pelo NiFi, acompanhar por quais processors o FlowFile passou, em que horário ocorreu cada etapa e quais alterações foram realizadas nos atributos. Dependendo das permissões e da disponibilidade do conteúdo, conseguimos inclusive visualizar os dados e realizar o reprocessamento.

Por baixo dos panos, em uma instalação tradicional do NiFi, temos três repositórios que ajudam a entender esse funcionamento.

- O **FlowFile Repository** mantém o estado dos FlowFiles em processamento, incluindo seus atributos e as referências aos respectivos conteúdos.
- O **Content Repository** armazena o conteúdo propriamente dito.
- O **Provenance Repository** armazena o histórico dos eventos ocorridos com os FlowFiles.

Por isso é possível encontrar o histórico de um arquivo e o conteúdo já não estar mais disponível pra consulta. Cada repositório possui suas próprias configurações e o histórico do NiFi tem um período de retenção.

Se o arquivo chegou ao banco às 8h05 e a última atualização do painel foi às 8 horas, já sabemos onde dar continuidade à análise. Pra acompanhar um recebimento específico depois da carga, também é interessante armazenar no banco a identificação do lote, o arquivo de origem e a data da ingestão.

## E o restante dos setores?

Até aqui trabalhamos praticamente o tempo todo com um único arquivo do financeiro.

Ainda temos a consulta das vendas no banco do comercial, a leitura da planilha da outra filial e a consulta da lista do SharePoint, que pode ser realizada através da API do Microsoft Graph com as devidas permissões.

Pra facilitar a organização podemos agrupar os processors em Process Groups, separando os fluxos do comercial, do financeiro e do cadastro de filiais. Dessa forma conseguimos visualizar o fluxo de uma determinada área sem precisar abrir todas as etapas de processamento das demais.

E por mais que a interface seja amigável, ainda precisamos definir quem pode alterar esses fluxos, quem pode visualizar os dados financeiros, quanto espaço temos disponível pra armazenamento das filas e quem vai ser acionado caso o arquivo das 8 horas simplesmente não chegue.

Inclusive, se o arquivo não chegar, o `GetFile` pode estar funcionando perfeitamente, acompanhando um diretório vazio. Por isso, além de acompanhar as falhas dos processors, precisamos acompanhar se os dados esperados foram realmente disponibilizados.

Pra mim é justamente essa possibilidade de realizar as mais diversas tratativas e acompanhar o caminho percorrido pelos dados que torna o Apache NiFi uma solução de peso pra equipes que precisam lidar com uma grande diversidade de fontes e trabalhar na centralização de indicadores.

## Referências

- [NSA – A origem do NiagaraFiles](https://www.nsa.gov/Research/Technology-Transfer-Program/Success-Stories/Article/3306190/nsa-releases-niagarafiles-to-open-source-software/)
- [Apache NiFi – Arquitetura e conceitos](https://nifi.apache.org/nifi-docs/overview.html) e [Guia do usuário](https://nifi.apache.org/nifi-docs/user-guide.html)
- [Primeiros passos](https://nifi.apache.org/nifi-docs/getting-started.html) e [Expression Language](https://nifi.apache.org/nifi-docs/expression-language-guide.html)
- [GetFile](https://nifi.apache.org/components/org.apache.nifi.processors.standard.GetFile/), [RouteOnAttribute](https://nifi.apache.org/components/org.apache.nifi.processors.standard.RouteOnAttribute/) e [PutFile](https://nifi.apache.org/components/org.apache.nifi.processors.standard.PutFile/)
- [QueryRecord](https://nifi.apache.org/components/org.apache.nifi.processors.standard.QueryRecord/), [ConvertRecord](https://nifi.apache.org/components/org.apache.nifi.processors.standard.ConvertRecord/) e [PutDatabaseRecord](https://nifi.apache.org/components/org.apache.nifi.processors.standard.PutDatabaseRecord/)
- [InvokeHTTP](https://nifi.apache.org/components/org.apache.nifi.processors.standard.InvokeHTTP/) e [Microsoft Graph – Consulta de itens de uma lista](https://learn.microsoft.com/pt-br/graph/api/listitem-list?view=graph-rest-1.0)
