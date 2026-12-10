# Núcleo Virtual dos CPMs · central de exemplo

Central em módulos (no estilo de uma página inicial com cartões) que reúne:

| Página | O que é |
|---|---|
| `index.html` | Página inicial: cartões de módulos, busca e acessados recentemente |
| `formulario.html` | Registro mensal de atividades (Apêndice 02) em 5 módulos: unidade e mês; atividades e participação; temas, dificuldades e necessidades; encaminhamentos e sugestões; avaliação (opcional). **Demonstração: não envia nada**, ao concluir mostra o resumo na tela |
| `registros.html` | Visão da coordenação com registros **já preenchidos** (fictícios, jan a jun/2027, 16 CPMs): quem enviou, atrasou ou falta, providências que pedem retorno e cada registro aberto por módulo |
| `painel.html` | Painel de indicadores (seção 13.1). A situação do envio e os temas são somados a partir dos registros de exemplo |

Arquivos de apoio: `nv.css` (identidade visual), `nv-comum.js` (lista dos CPMs, calendário do Apêndice 01, temas, verificação de nomes e dados pessoais nos textos) e `registros-exemplo.js` (os registros fictícios, editáveis).

---

## Painel de indicadores (`painel.html`)

Painel de indicadores do projeto **Núcleo Virtual de Orientação e Qualificação Psicossocial dos Colégios da Polícia Militar – 2027**. Mostra, em quatro abas, como o Núcleo poderia acompanhar os indicadores previstos no projeto (seção 13.1): encontros previstos e realizados por mês (calendário do Apêndice 01), envio do registro mensal pelos 16 CPMs (Apêndice 02) e temas recorrentes das demandas.

> ⚠️ **Todos os números são fictícios.** Foram inventados só para mostrar como o painel funcionaria. Não são dados reais dos CPMs nem metas do projeto. As metas aparecem em branco porque cabem à coordenação.

Material de apoio ao projeto, não oficial. Não contém nomes, imagens nem qualquer dado que identifique alunos, familiares ou profissionais.

## Como abrir

- **No computador:** baixe o repositório (botão *Code → Download ZIP*), descompacte e dê dois cliques em `index.html`. Abre em qualquer navegador e funciona sem internet (só as fontes Montserrat e Open Sans precisam de internet; sem ela, usa a fonte do sistema).
- **Na internet:** qualquer serviço de site estático serve (GitHub Pages, Vercel, Netlify), sem etapa de build. Basta publicar a pasta como está.

## Como trocar os dados

Os números do painel ficam em `painel.html`. Os dados ficam no bloco marcado `DADOS (fictícios)`, logo depois do conteúdo da página, em quatro tabelas no formato CSV:

| Tabela | O que é |
|---|---|
| `kpis` | Indicadores do período (profissionais alcançados, capacitações, materiais, avaliação) |
| `mensal` | Encontros previstos, realizados e participação (%) por mês, com o tema do calendário |
| `cpms` | Situação do envio do registro mensal por CPM (Enviado, Atrasado, Pendente) |
| `temas` | Quantos registros citaram cada tema (só totais) |

Mês ainda não realizado fica com os campos vazios. As tabelas `cpms` e `temas` são recalculadas a partir de `registros-exemplo.js` quando esse arquivo está presente. Os totais do topo (encontros, % do previsto, participação média, CPMs por situação) são calculados automaticamente.

## Créditos

Gráficos feitos com [d3](https://d3js.org) v7.9.0 (licença ISC, © 2010-2023 Mike Bostock), embutida no próprio `painel.html`.
