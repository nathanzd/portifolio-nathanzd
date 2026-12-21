title = "Como detectar colunas ausentes em um CSV com Python"
description = "Valide o cabeçalho logo na entrada do arquivo e indique quais campos faltam antes de iniciar a carga de dados."
date = 2026-12-21
topic = "Python"
cover = "csv.svg"
cover_alt = "Arquivo CSV com uma coluna destacada e um símbolo de validação."
kind = "Artigo"
+++
Uma planilha de vendas chega toda manhã com as colunas `pedido`, `data` e `valor`. Um dia, a equipe troca o nome de `valor` para `total`. Se a automação gravar dados antes de perceber a mudança, o relatório pode ficar incompleto.

## Leia apenas a primeira linha

O módulo csv da biblioteca padrão permite conferir os nomes sem carregar todas as vendas na memória. Este exemplo assume um arquivo UTF-8 separado por ponto e vírgula.

~~~python
import csv

def validar(caminho):
    with open(caminho, encoding="utf-8-sig", newline="") as arquivo:
        leitor = csv.reader(arquivo, delimiter=";")
        nomes = [campo.strip() for campo in next(leitor, [])]
    if len(nomes) != len(set(nomes)):
        raise ValueError("Há colunas repetidas")
    faltam = {"pedido", "data", "valor"} - set(nomes)
    if faltam:
        raise ValueError("Campos ausentes: " + ", ".join(sorted(faltam)))

validar("vendas.csv")
~~~

O uso de `utf-8-sig` remove a marca de ordem de bytes que alguns editores acrescentam ao início do arquivo. A comparação por conjuntos permite mudar a ordem das colunas. Por isso, na etapa de carga, leia os campos pelo nome.

## Teste antes de automatizar

Experimente três cabeçalhos. Com `data;valor;pedido`, a função termina sem erro. Com `pedido;data;total`, ela aponta a ausência de valor. Com `pedido;data;valor;valor`, interrompe a execução por duplicidade.

O cabeçalho correto ainda permite datas inválidas e valores vazios. Valide essas regras nas linhas antes de substituir a última carga que funcionou.
