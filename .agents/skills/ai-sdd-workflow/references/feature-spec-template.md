# <NN> — <Título da Feature / Calculadora>

> **Status:** Em planejamento | Em desenvolvimento | Concluído em produção (`main`)  
> **Rota:** `/<slug>/` *(ou Global)*  
> **Categoria na Home:** `Investimentos` | `Orçamento` | `Crédito & Negócios` | `Plataforma`  
> **Origem:** Item <P0–P3> #<N> de [`backlog.md`](../backlog.md)  
> **Arquivos Principais:** `<slug>/index.html`, `src/types/<feature>.ts`, `src/services/<feature>Calculator.ts`, `src/charts/<feature>ChartManager.ts`, `src/<feature>Main.ts`.

---

## 1. Objetivo do Produto
Descrição objetiva do problema resolvido, público-alvo e proposta de valor (1 parágrafo).

---

## 2. Regras de Negócio & Motor Matemático (`src/services/<feature>Calculator.ts`)
- **Inputs:** listar campos, unidades, padrões e limites de validação.
- **Fórmulas:** expressar equações exatas e regras de arredondamento (`round2`).
- **Outputs:** KPIs principais, séries de gráficos e colunas da tabela.
- **Casos de Borda:** zeros, valores negativos, prazos extremos ou dados indisponíveis.

---

## 3. Recursos de UX & Plataforma Integrados
- **Sliders Táteis 60fps:** campos conectados via `tactileSlider.ts` (se aplicável).
- **Exemplos Rápidos (`setupPresetChips`):** listar os 2–3 presets de 1 clique.
- **Comparador A vs. B (`setupScenarioCompare`):** KPIs comparados e polaridade semântica (se aplicável).
- **Gráficos (`Chart.js`):** tipos, séries e suporte a `renderChartsForPrint`.
- **Saídas Padronizadas:** `setupShareUrl` (listar nomes dos query params), `setupShareCardImage` (PNG 1:1 e 9:16) e `setupPdfExport` (A4).

---

## 4. Critérios de Aceite
- [ ] Motor matemático puro sem acesso a DOM e validado com casos de referência.
- [ ] Light/Dark Mode e responsividade mobile (`360px`+) sem overflow.
- [ ] Registros obrigatórios completos (`vite.config.ts`, `navbar.html`, `portalTools.ts`, `index.html`, `sitemap.xml`).
- [ ] `npm run build` passando com código `0`.
