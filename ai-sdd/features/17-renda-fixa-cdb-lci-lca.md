# 17 — Comparador de Renda Fixa: CDB vs. LCI/LCA vs. Tesouro Selic

> **Status:** Concluído em produção (`main`)  
> **Rota:** `/renda-fixa/`  
> **Categoria na Home:** `Investimentos`  
> **Origem:** Item P2 #12 de [`backlog.md`](../backlog.md)  
> **Arquivos Principais:** `renda-fixa/index.html`, `src/types/rendaFixa.ts`, `src/services/rendaFixaCalculator.ts`, `src/charts/rendaFixaChartManager.ts`, `src/animations/rendaFixaAnimManager.ts`, `src/rendaFixaMain.ts`.

---

## 1. Objetivo do Produto
Permitir ao investidor comparar com precisão tributária aplicações de renda fixa tributadas (**CDB / RDB** e **Tesouro Selic**) contra títulos isentos de Imposto de Renda (**LCI / LCA**), descobrindo qual entrega o maior valor líquido no resgate e qual é a **taxa de equivalência (% do CDI)** para empate exato entre um título tributado e um isento.

---

## 2. Regras de Negócio & Motor Matemático (`src/services/rendaFixaCalculator.ts`)

### Inputs
- `principal` (Valor investido em R$).
- `termValue` (Prazo numérico) e `termUnit` (`'days'` | `'months'` | `'years'`).
- `cdiAnnualPct` (Taxa CDI / Selic anual de referência em `% a.a.`).
- `cdbPctOfCdi` (Rentabilidade ofertada do CDB em `% do CDI`).
- `lciPctOfCdi` (Rentabilidade ofertada da LCI/LCA isenta em `% do CDI`).
- `selicSpreadPct` (Taxa adicional sobre a Selic no Tesouro Selic em `% a.a.`, padrão `0,10%`).

### Regras Tributárias e Fórmulas
1. **Conversão para Dias Corridos (`totalDays`):**
   - `days`: `Math.max(1, Math.floor(termValue))`
   - `months`: `Math.max(1, Math.round(termValue * (365 / 12)))` (mantém `12 meses = 365 dias = 1 ano` e `24 meses = 730 dias = 2 anos`).
   - `years`: `Math.max(1, Math.round(termValue * 365))`
   - Fração anual composta: `years = totalDays / 365`.
2. **Tabela Regressiva de IOF (Decreto 6.306/2007):**
   - Incide apenas em CDB e Tesouro Selic para resgates entre `1` e `29` dias corridos (de `96%` no dia 1 até `3%` no dia 29; `0%` a partir do dia 30). LCI/LCA são isentas.
3. **Tabela Regressiva de IR (Lei 11.033/2004):**
   - Até `180` dias: `22,5%`
   - De `181` a `360` dias: `20,0%`
   - De `361` a `720` dias: `17,5%`
   - Acima de `720` dias: `15,0%`
   - Base do IR = `rendimentoBruto - iof`. LCI/LCA são isentas (`0%`).
4. **Capitalização Composta:**
   - **CDB:** $r_{\text{CDB}} = \text{CDI} \times \frac{\% \text{CDI}_{\text{CDB}}}{100}$, $M_{\text{bruto}} = P (1 + r_{\text{CDB}})^{t}$.
   - **LCI/LCA:** $r_{\text{LCI}} = \text{CDI} \times \frac{\% \text{CDI}_{\text{LCI}}}{100}$, $M_{\text{líquido}} = P (1 + r_{\text{LCI}})^{t}$.
   - **Tesouro Selic:** $r_{\text{Selic}} = (1 + \text{CDI})(1 + \text{spread}) - 1$. Aplica taxa de custódia oficial da B3 (**isenta até R$ 10.000**; `0,20% a.a.` pro-rata sobre o saldo médio excedente acima de R$ 10.000).
5. **Taxa de Equivalência Exata (Ponto de Indiferença):**
   - **LCI equivalente ao CDB:** $r_{\text{eq}} = (M_{\text{líq, CDB}} / P)^{1/t} - 1 \Rightarrow \% \text{CDI}_{\text{LCI eq}} = \frac{r_{\text{eq}}}{\text{CDI}} \times 100$.
   - **CDB equivalente à LCI:** $f_{\text{bruto}} = 1 + \frac{(1 + r_{\text{LCI}})^t - 1}{(1 - \text{IOF})(1 - \text{IR})} \Rightarrow \% \text{CDI}_{\text{CDB eq}} = \frac{f_{\text{bruto}}^{1/t} - 1}{\text{CDI}} \times 100$.
6. **Alertas Regulatórios:**
   - Exibe aviso educativo se `totalDays < 270` lembrando o prazo mínimo regulatório de carência de 9 meses (270 dias) para LCI/LCA (Resolução CMN 5.119/2024) e se `totalDays < 30` alertando sobre a incidência de IOF regressivo em CDB e Tesouro Selic.

### Casos de Borda
- Valor investido `0` ou CDI `0%`: retorna zeros seguros sem `NaN` ou `Infinity`.
- Prazo mínimo sanitizado em `1` dia; máximo em `36500` dias (100 anos).

---

## 3. Recursos de UX & Plataforma Integrados
- **Sliders Táteis 60fps (`tactileSlider.ts`):** Valor a Investir, Prazo, Taxa CDI (% a.a.), CDB (% do CDI) e LCI/LCA (% do CDI).
- **3 Chips de Exemplos Rápidos (`setupPresetChips`):** *Curto Prazo (180 dias · IR 22,5%)*, *Clássico 1 Ano (110% vs 90%)* e *Longo Prazo (3 anos · IR 15%)*.
- **Comparador Cenário A vs. B (`setupScenarioCompare`):** deltas ao vivo nos 4 KPIs.
- **2 Gráficos Chart.js (`rendaFixaChartManager.ts`):**
  1. Barras empilhadas: *Composição do Resgate (Principal + Lucro Líquido + Impostos/Taxas)* comparando CDB, LCI/LCA e Tesouro Selic.
  2. Linhas: *Evolução do Resgate Líquido no Tempo* com as 3 curvas.
- **Tabela de 2 Abas:** *Raio-X Comparativo (CDB × LCI/LCA × Tesouro Selic)* e *Tabela de Equivalência por Faixa de IR* (clicável para aplicar o horizonte no simulador).
- **Saídas Padronizadas:** `setupShareUrl` (`valor`, `prazo`, `unid`, `cdi`, `cdb`, `lci`, `spread`), `setupShareCardImage` (PNG 1:1 e 9:16) e `setupPdfExport` (A4 Executivo).

---

## 4. Critérios de Aceite
- [x] Motor puro (`src/services/rendaFixaCalculator.ts`) sem acesso a DOM e validado com casos de referência (incluindo 110% CDI em 1 ano = 90,75% LCI).
- [x] Light/Dark Mode e responsividade mobile (`360px`+) sem overflow horizontal.
- [x] 5 registros MPA completos (`vite.config.ts`, `navbar.html`, `portalTools.ts`, `index.html`, `sitemap.xml`).
- [x] `quick-audit.mjs` (zero achados nos arquivos novos) e `npm run build` com saída `0`.
