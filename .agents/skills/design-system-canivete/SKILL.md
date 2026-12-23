---
name: design-system-canivete
description: >-
  Guia de Design System, tokens CSS, componentes de interface, Light/Dark Mode,
  responsividade mobile-first e impressão A4 do CaniveteFinanceiro.
  Use ao criar, estilizar ou refatorar páginas, componentes, gráficos ou CSS no projeto.
---

# Design System — CaniveteFinanceiro

## 1. Fonte Única de Verdade (Tokens)

**Nunca copie valores hexadecimais hardcoded.** Leia e use as variáveis de [`src/styles/tokens.css`](../../../src/styles/tokens.css), que cobre automaticamente `:root` (Light Mode) e `[data-theme="dark"]` (Dark Mode).

| Grupo | Tokens Principais | Uso |
| :--- | :--- | :--- |
| **Marca** | `--green`, `--green-hover`, `--green-soft`, `--green-subtle` | Botões primários, cabeçalhos, badges e fundos sutis |
| **Acento** | `--lime`, `--lime-dark`, `--lime-chip`, `--accent` | Chips de destaque, foco visível, sliders no Dark Mode |
| **Superfícies** | `--bg`, `--card-bg`, `--card-bg-subtle`, `--card-bg-daily` | Fundo da página, cards principais e destaques |
| **Texto & Bordas** | `--ink`, `--muted`, `--line`, `--line-subtle` | Texto principal, rótulos/legendas e divisores |
| **Semântica** | `--positive`, `--red`, `--red-bg` | Ganhos/metas batidas vs. alertas/erros/custos |
| **Gráficos** | `--chart-grid`, `--chart-tooltip-bg`, `--chart-tooltip-border`, `--chart-tooltip-text` | Eixos e tooltips do Chart.js |
| **Escala** | `--radius-xs`..`--radius-xl`, `--radius-pill`, `--shadow-sm`..`--shadow-lg` | Raios e elevações padronizados |

### Tipografia
- **Display (`--font-display`):** `'Manrope', sans-serif` (600–800) — logo, `h1`–`h3`, números de KPI (`.stat strong`), títulos de modais.
- **UI/Corpo (`--font-sans`):** `'DM Sans', sans-serif` (400–700) — texto corrido, labels, inputs, botões, tabelas e rodapé.

### Ordem das Folhas de Estilo (`src/styles/`)
1. `tokens.css` — variáveis de cor, fonte, raio e sombra.
2. `glass.css` — superfícies translúcidas e bordas em glassmorphism (usado na navbar sticky, Command Palette e modais).
3. `base.css` — reset, tipografia, grid base e textura editorial dot-grid (`body::before`).
4. `components.css` — biblioteca de componentes, sliders, comparador, modais e `@media print`.
5. `responsive.css` — adaptações por breakpoint.

---

## 2. Componentes Padrão de Interface

Reutilize as classes existentes em [`src/styles/components.css`](../../../src/styles/components.css) antes de criar novas:

- **Cartão de Formulário:** `.calculator-form-card` (borda `--line`, raio `--radius-xl`, sombra `--shadow-md`).
- **Campos & Sufixos:** `.form-group`, `label` (13px, 600), `input` (`min-height: 48px`, raio `12px`, foco `3px solid var(--lime-dark)`), `.input-suffix` (sempre `white-space: nowrap; flex-shrink: 0;`).
- **Segmented Control:** `.seg` com `role="group"` e botões `.active`.
- **Botões:** `.btn-primary`, `.btn-secondary`, `.btn-donate`.
- **KPI Cards:** `.stat` / `.stat-card` com `.stat-icon`, `.stat-label`, `strong` (`--font-display`) e `small`.
- **Tabelas:** envolver sempre em `.table-wrapper` (ganha `.table-scroll-frame` e degradê lateral automático via `uiPolish.ts`), `thead` sticky, `th[scope="col"]` e `font-variant-numeric: tabular-nums`.
- **Sliders Táteis 60fps:** `.tactile-slider-wrap` + `.tactile-slider` (trilha preenchida dinâmica via `--slider-pct`, sincronizada por `tactileSlider.ts`).
- **Chips de Exemplos Rápidos:** `.preset-chips-bar` + `.preset-chip` (injetados via `setupPresetChips`).
- **Menu Compacto de Exportação:** `.action-dropdown` agrupa automaticamente `#btn-share-link`, `#btn-share-card` e `#btn-export-pdf` mantendo os IDs originais.
- **Comparador A vs. B:** `.scenario-bar` + `.kpi-delta-badge` (`.is-positive`, `.is-negative`, `.is-neutral`, `.is-same`), calibrado para contraste sobre cards escuros e claros.
- **Navegação & Modais Globais:** `.navbar-wrapper.is-scrolled .navbar` (sticky glass), `.page-breadcrumb` (injetado em subpáginas), `.cmd-palette-modal` (`Ctrl+K`), `.share-card-modal` (PNG Canvas) e `<dialog id="donate-dialog" class="donate-dialog">`.

---

## 3. Responsividade, Acessibilidade e Impressão

### Breakpoints (`src/styles/responsive.css`)
- **Desktop (`> 1024px`):** Grid de 2 colunas (formulário à esquerda, KPIs/gráficos à direita).
- **Tablet (`<= 1024px`):** Coluna única para formulários extensos; gráficos reposicionados abaixo.
- **Mobile (`<= 768px`):** Menu gaveta (hambúrguer), padding reduzido nos cards (`20px 16px`), tabelas com rolagem horizontal suave (`overscroll-behavior-x: contain`).
- **Small Mobile (`<= 480px`):** Inputs em `14px` (evita auto-zoom no iOS Safari) e controles empilhados.

### Acessibilidade & Movimento
- Manter `:focus-visible` com `outline: 3px solid var(--lime-dark); outline-offset: 2px;`.
- Toda animação CSS/JS (transição circular `startViewTransition`, spotlight, hover da logo, odômetro GSAP) deve respeitar `@media (prefers-reduced-motion: reduce)`.
- Hover/spotlight dependente de ponteiro deve ser protegido por `@media (hover: hover)`.

### Impressão A4 (`@media print`)
- Ocultar navbar, dot-grid (`body::before`), breadcrumb, chips de preset, sliders, menus de ação e rodapé web.
- Exibir gráficos como snapshots nítidos em paleta clara gerados por `renderChartsForPrint` + `src/utils/pdfExport.ts`.
