# 14 — Calculadora de Independência Financeira & Regra dos 4% (FIRE)

> **Status:** Concluído em produção (`main`)  
> **Rota:** `/independencia-financeira/`  
> **Categoria na Home:** `Investimentos`  
> **Arquivos Principais:** `independencia-financeira/index.html`, `src/types/fire.ts`, `src/services/fireCalculator.ts`, `src/charts/fireChartManager.ts`, `src/animations/fireAnimManager.ts`, `src/fireMain.ts`.

---

## 1. Objetivo do Produto
Permitir que o usuário descubra seu **Número FIRE** (patrimônio investido necessário para viver de renda de forma sustentável) e projete **em quantos anos** atingirá a independência financeira em **valores reais** (poder de compra de hoje, já descontada a inflação), aplicando a clássica **Regra dos 4% (Trinity Study)** com taxa segura de retirada (SWR) ajustável.

---

## 2. Fórmulas & Motor Matemático Puro (`src/services/fireCalculator.ts`)
- **Despesa Anual:** `annualExpense = monthlyExpense * 12`
- **Número FIRE (Meta):** `fireNumber = annualExpense / (safeWithdrawalRatePct / 100)`
- **Multiplicador:** `multiplierYears = 100 / safeWithdrawalRatePct` (ex.: `25×` para `4,0%`, `28,6×` para `3,5%`, `33,3×` para `3,0%`)
- **Taxa Mensal Real Equivalente:** `r_m = (1 + realAnnualReturnPct / 100)^(1/12) - 1`
- **Simulação Mensal:** `balance = balance * (1 + r_m) + monthlyContribution` até cruzar `fireNumber` (horizonte máximo de 60 anos).
- **Sensibilidade SWR:** recalcula `fireNumber` e `monthsToFire` para 5 perfis (`3,0%`, `3,5%`, `4,0%`, `4,5%`, `5,0%`).

---

## 3. Recursos de UX & Plataforma Integrados
- **3 Sliders Táteis 60fps (`tactileSlider.ts`):** Aporte Mensal (com teto dinâmico), Rentabilidade Real Anual (`2%`–`14%`) e Taxa Segura de Retirada (`2,5%`–`6,0%`).
- **3 Chips de Exemplos Rápidos (`setupPresetChips`):** *Lean FIRE (R\$ 4 mil/mês)*, *FIRE Clássico (R\$ 8 mil/mês)* e *Conservador (Retirada 3,5%)*.
- **Comparador Cenário A vs. B (`setupScenarioCompare`):** deltas ao vivo nos 4 KPIs (menor tempo e menor meta destacados em verde positivo).
- **2 Gráficos Chart.js (`fireChartManager.ts`):** Rosca de origem do patrimônio (*Inicial* + *Aportes* + *Juros Reais*) e Gráfico Misto de barras empilhadas + linha horizontal tracejada da **Meta FIRE**.
- **Tabela de 2 Abas:** *Trajetória Ano a Ano* (destacando o ano da conquista com badge `FIRE`) e *Taxas de Retirada (3%–5%)* clicável para aplicar no simulador.
- **Saídas Padronizadas:** `setupShareUrl` (`gasto`, `atual`, `aporte`, `taxa`, `swr`), `setupShareCardImage` (PNG 1:1 WhatsApp e 9:16 Stories) e `setupPdfExport` (A4 Executivo).
