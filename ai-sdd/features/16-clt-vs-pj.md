# 16 — Comparador Salarial: CLT vs. PJ

> **Status:** Concluído em produção (`main`)  
> **Rota:** `/clt-vs-pj/`  
> **Categoria na Home:** `Crédito & Negócios`  
> **Origem:** Item P2 #11 de [`backlog.md`](../backlog.md)  
> **Arquivos Principais:** `clt-vs-pj/index.html`, `src/types/cltPj.ts`, `src/services/cltPjCalculator.ts`, `src/charts/cltPjChartManager.ts`, `src/animations/cltPjAnimManager.ts`, `src/cltPjMain.ts`.

---

## 1. Objetivo do Produto
Ajudar profissionais a comparar de forma justa e anualizada uma proposta **CLT** contra uma proposta **PJ**, respondendo duas perguntas centrais: **qual regime deixa mais dinheiro líquido real no bolso (por mês equivalente e por ano)** e **quanto é preciso faturar como PJ para empatar com o pacote completo da CLT** (ponto de equivalência salarial).

---

## 2. Regras de Negócio & Motor Matemático (`src/services/cltPjCalculator.ts`)

### Inputs
- **CLT:** `cltGrossSalary` (R$/mês), `cltBenefits` (VR/VA, plano de saúde e auxílios isentos em R$/mês), `cltAnnualPlr` (PLR/bônus anual em R$/ano), `dependentsCount` (dependentes legais para IRRF), `includeFgts` (`boolean`, padrão `true` — 8% ao mês sobre salários, 13º e 1/3 de férias).
- **PJ:** `pjMonthlyRevenue` (faturamento bruto mensal em R$/mês), `pjRegime` (`'simples-iii-fator-r'` | `'simples-v'` | `'personalizado'`), `pjCustomTaxRatePct` (% sobre faturamento no modo personalizado), `pjMonthlyCosts` (contador, certificado, plano de saúde/custos fixos em R$/mês) e `pjBilledMonths` (`12` ou `11` meses faturados/ano para provisionar 30 dias de férias sem faturar).

### Fórmulas & Regras Tributárias
1. **CLT (Reaproveita `calculateImpostoRenda` de `src/services/impostoRendaCalculator.ts`):**
   - Holerite mensal líquido (`cltMonthlyNet`) = `cltGrossSalary - inssMonthly - irrfMonthly`.
   - **13º Salário líquido anual:** tributação exclusiva na fonte com a mesma tabela INSS + IRRF (`thirteenthNet = cltMonthlyNet`).
   - **Adicional de 1/3 de Férias líquido anual:** diferença líquida exata entre um mês com `4/3 × cltGrossSalary` e um mês regular (`vacationBonusNet = net(4/3 × gross) - cltMonthlyNet`).
   - **FGTS anual:** `0,08 × cltGrossSalary × (13 + 1/3)` (computado no pacote se `includeFgts === true`).
   - **Pacote Anual Líquido CLT:** `12 × cltMonthlyNet + thirteenthNet + vacationBonusNet + 12 × cltBenefits + cltAnnualPlr + (includeFgts ? fgtsAnnual : 0)`.
   - **Equivalente Mensal CLT:** `cltAnnualNet / 12`.
2. **PJ (Simples Nacional LC 123/2006 + Pró-labore):**
   - **Faturamento Anual (RBT12):** `pjAnnualGross = pjMonthlyRevenue × pjBilledMonths`.
   - **DAS Efetivo:**
     - `simples-iii-fator-r`: tabela progressiva oficial do **Anexo III** (6% a 33%, fórmula `(RBT12 × alíquota - dedução) / RBT12`) com pró-labore mínimo de `max(SALARIO_MINIMO_REF, 28% × faturamento)` para atender ao Fator R.
     - `simples-v`: tabela progressiva oficial do **Anexo V** (15,5% a 30,5%) com pró-labore de 1 salário mínimo (`R$ 1.412,00`, alinhado à 1ª faixa do INSS do projeto).
     - `personalizado`: alíquota fixa `pjCustomTaxRatePct` com pró-labore de 1 salário mínimo.
   - **INSS do Pró-labore (Contribuinte Individual — 11% até o teto):** `min(proLabore, TETO_SALARIO_INSS) × 11%`.
   - **IRRF do Pró-labore:** tabela progressiva oficial (`getFaixaIR` + `DEDUCAO_POR_DEPENDENTE_MENSAL`).
   - **Distribuição de Lucros:** excedente líquido após DAS, pró-labore e custos fixos é isento de IRPF.
   - **Líquido Anual PJ:** `pjAnnualGross - pjAnnualTaxes - (pjMonthlyCosts × 12)` (custos fixos continuam incidindo nos 12 meses do ano).
   - **Equivalente Mensal PJ:** `pjAnnualNet / 12`.
3. **Ponto de Equivalência Salarial (Break-Even PJ):**
   - Resolvido via busca binária determinística (44 iterações) para encontrar o `equivalentPjMonthlyRevenue` cujo `pjAnnualNet` empata com `cltAnnualNet`, respeitando todas as mudanças de faixa do Simples, teto do INSS e faixas do IRRF.
   - Calcula também o multiplicador `equivalentMultiplier = equivalentPjMonthlyRevenue / cltGrossSalary`.
4. **Sensibilidade de Propostas PJ:** simula 6 multiplicadores sobre o bruto CLT (`1,1×`, `1,25×`, `1,4×`, `1,6×`, `1,8×`, `2,0×`) para comparação rápida.

### Casos de Borda
- Entradas `0` ou negativas normalizadas para `0` (sem `NaN` ou `Infinity`).
- Faturamento acima do teto do Simples (`R$ 4.800.000/ano`) usa faixa máxima e ativa `exceedsSimplesLimit = true` para alerta visual.
- Quando `cltAnnualNet <= 0`, `equivalentPjMonthlyRevenue = 0` e `equivalentMultiplier = 0`.

---

## 3. Recursos de UX & Plataforma Integrados
- **Sliders Táteis 60fps (`tactileSlider.ts`):** Salário Bruto CLT, Faturamento Mensal PJ e Alíquota Personalizada PJ.
- **3 Chips de Exemplos Rápidos (`setupPresetChips`):** *Pleno (CLT R\$ 8k vs PJ R\$ 12k)*, *Sênior (CLT R\$ 15k vs PJ R\$ 22k)* e *Liderança (CLT R\$ 22k vs PJ R\$ 35k)*.
- **Comparador Cenário A vs. B (`setupScenarioCompare`):** permite fixar uma proposta e testar outra contraproposta vendo deltas ao vivo nos 4 KPIs.
- **2 Gráficos Chart.js (`cltPjChartManager.ts`):**
  1. Barras empilhadas: *Para onde vai o dinheiro (Mensal Equivalente)* — Líquido, Benefícios/FGTS, Impostos e Custos PJ.
  2. Barras agrupadas: *Pacote Anual Total (Líquido vs. Impostos)* — CLT vs. PJ.
- **Tabela de 2 Abas:** *Raio-X CLT vs. PJ (Mensal & Anual)* e *Faixas de Proposta PJ (1,1× a 2,0×)* clicável para aplicar no simulador.
- **Saídas Padronizadas:** `setupShareUrl` (`clt`, `benef`, `plr`, `dep`, `fgts`, `pj`, `regime`, `aliq`, `custos`, `meses`), `setupShareCardImage` (PNG 1:1 e 9:16) e `setupPdfExport` (A4 Executivo).

---

## 4. Critérios de Aceite
- [x] Motor puro (`src/services/cltPjCalculator.ts`) sem acesso a DOM e consistente com `impostoRendaCalculator.ts`.
- [x] Light/Dark Mode e responsividade mobile (`360px`+) sem overflow horizontal.
- [x] 5 registros MPA completos (`vite.config.ts`, `navbar.html`, `portalTools.ts`, `index.html`, `sitemap.xml`).
- [x] `quick-audit.mjs` (zero achados nos arquivos novos) e `npm run build` com saída `0`.
