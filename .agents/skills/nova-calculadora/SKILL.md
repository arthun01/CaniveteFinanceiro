---
name: nova-calculadora
description: >-
  Playbook ponta a ponta para criar ou expandir uma calculadora ou simulador no
  CaniveteFinanceiro (spec AI-SDD, tipos, motor matemático puro, página HTML,
  controlador com camada de plataforma, gráficos Chart.js, registros no MPA/portal/SEO e validação).
  Use sempre que a tarefa envolver criar uma nova calculadora, simulador ou página de ferramenta.
---

# Nova Calculadora — Playbook de Implementação

Use [`independencia-financeira/`](../../../independencia-financeira/index.html), [`src/fireMain.ts`](../../../src/fireMain.ts) e [`src/charts/fireChartManager.ts`](../../../src/charts/fireChartManager.ts) como implementação de referência mais recente da plataforma.

## Checklist Rápido

```markdown
- [ ] 1. Spec criada em `ai-sdd/features/<NN>-<slug>.md`
- [ ] 2. Tipos em `src/types/<feature>.ts`
- [ ] 3. Motor matemático puro em `src/services/<feature>Calculator.ts`
- [ ] 4. Página HTML em `<slug>/index.html` (com `<include-navbar />`, `<include-seo-blocks />`, `<include-footer />` e SEO)
- [ ] 5. Gráficos (`src/charts/<feature>ChartManager.ts`) e animações (`src/animations/<feature>AnimManager.ts`), se aplicável
- [ ] 6. Controlador em `src/<feature>Main.ts` integrado à camada de plataforma
- [ ] 7. Registros obrigatórios (`vite.config.ts`, `navbar.html`, `portalTools.ts`, `seoContent.ts`, `index.html`, `sitemap.xml`)
- [ ] 8. Build verde (`npm run build`) + verificação Light/Dark e mobile
- [ ] 9. Índices sincronizados (`ai-sdd/README.md`, `ai-sdd/backlog.md`, `README.md`)
```

---

## Passo 1 — Especificação AI-SDD

Ative a skill `ai-sdd-workflow` e crie `ai-sdd/features/<NN>-<slug>.md` definindo objetivo, fórmulas matemáticas, inputs/outputs, gráficos e recursos de UX antes de codar.

## Passo 2 — Tipos e Motor Matemático Puro

1. Crie `src/types/<feature>.ts` com interfaces estritas (`Input`, registros tabulares, `Result`). Proibido `any`.
2. Crie `src/services/<feature>Calculator.ts`:
   - Zero acesso a DOM (`document`, `window`).
   - Funções puras e imutáveis.
   - Use `round2` de `../utils/formatters` em totais e linhas de tabela.

## Passo 3 — Página HTML (`<slug>/index.html`)

Use `independencia-financeira/index.html` como base semântica:
1. `<head>`: `<title>` (≤ 65 caracteres), `meta description` (130–160 caracteres), `<link rel="canonical" href="https://canivetefinanceiro.com.br/<slug>/">`, Open Graph, Twitter Card, Schema.org (`JSON-LD` `WebApplication` + `BreadcrumbList`), Google Fonts (`DM Sans` + `Manrope`) e folhas `../src/styles/{tokens,glass,base,components,responsive}.css`.
2. Injeção de partials: `<include-navbar />` no topo, `<include-seo-blocks />` antes de `</main>` (injeta FAQ visível + JSON-LD `FAQPage` sincronizado + calculadoras relacionadas) e `<include-footer />` no fim (não duplicar HTML de navbar, drawer mobile, FAQ/interlinking, rodapé ou modal Pix).
3. Conteúdo principal (`<main>`):
   - Hero com título, subtítulo e tags contextuais.
   - Grid principal: `.calculator-form-card` (com `.form-actions` contendo `#btn-share-link`, `#btn-share-card` e `#btn-export-pdf`) + coluna de resultados com cards KPI (`.stat`), gráficos `<canvas>` e tabela dentro de `.table-wrapper`.
   - Seção didática explicando fórmulas, cenários e boas práticas.
4. Script final: `<script type="module" src="../src/<feature>Main.ts"></script>`.

## Passo 4 — Gráficos e Animações (se aplicável)

1. `src/charts/<feature>ChartManager.ts`:
   - Registre apenas os controllers/elements necessários via `Chart.register(...)`.
   - Destrua instâncias anteriores (`.destroy()`) antes de recriar.
   - Exponha `updateCharts(result, instant = false)` (`animation: forceLight || instant ? false : undefined` para 60fps sem flickering ao arrastar sliders).
   - Exponha `renderChartsForPrint(result)` forçando paleta clara para captura PNG no PDF A4.
2. `src/animations/<feature>AnimManager.ts`: odômetro GSAP para KPIs, respeitando `prefers-reduced-motion`.

## Passo 5 — Controlador (`src/<feature>Main.ts`) e Camada de Plataforma

Integre os utilitários globais desde o primeiro commit:

1. **Navegação e Polimento Global:** chame `setupNavbar()` de `./utils/navbar` (ativa tema circular, drawer mobile, modal Pix, Command Palette `Ctrl+K`, sticky glass navbar, breadcrumb, dropdown `Compartilhar / Exportar ▾` e scroll fade das tabelas).
2. **Máscaras e Formatação:** `attachCurrencyMask`, `formatCurrencyInputValue`, `parseCurrencyInput`, `parsePercentageInput` (`./utils/masks`) e `formatCurrency`, `formatPercent` (`./utils/formatters`).
3. **Exemplos Rápidos:** `setupPresetChips` (`./utils/uiPolish`) com 2–3 cenários de 1 clique.
4. **Sliders 60fps:** `bindTactileSlider` (`./utils/tactileSlider`) nos parâmetros de maior experimentação, recalculando ao vivo com `instant = true` nos gráficos.
5. **Comparador A vs. B:** `setupScenarioCompare` (`./utils/scenarioCompare`) para calculadoras de projeção/decisão (definindo corretamente polaridade semântica dos deltas).
6. **Saídas Padronizadas:**
   - `setupShareUrl` + `clearShareParamsFromUrl` (`./utils/shareUrl`) com hidratação automática na abertura via `readNumberParam` / `URLSearchParams`.
   - `setupShareCardImage` (`./utils/shareCardImage`) para PNG 1:1 (WhatsApp) e 9:16 (Stories).
   - `setupPdfExport` (`./utils/pdfExport`) conectado ao `renderChartsForPrint`.
7. **Tema Dinâmico:** escute `window.addEventListener('theme-changed', ...)` para atualizar cores dos gráficos.

## Passo 6 — Os 5 Pontos de Registro Obrigatórios

Nenhum desses pode ser esquecido ao publicar uma nova calculadora:

1. **[`vite.config.ts`](../../../vite.config.ts):**
   - Adicionar entrada em `build.rollupOptions.input`.
   - Adicionar detecção de `activePage` para `<slug>` dentro de `htmlPartialsPlugin()`.
2. **[`src/partials/navbar.html`](../../../src/partials/navbar.html):**
   - Inserir link em `.mobile-nav-links`: `href="{{root}}/<slug>/"`, `class="mobile-nav-link {{active-<slug>}}"`, `data-nav="<slug>"` e ícone SVG limpo.
3. **[`src/data/portalTools.ts`](../../../src/data/portalTools.ts):**
   - Adicionar objeto completo em `PORTAL_TOOLS` (`id`, `href`, `title`, `shortTitle`, `category`, `categoryLabel`, `tagline`, `description`, `highlights`, `keywords`, `previewType`, `liveDemo` com `queryString` para deep-link).
   - Se criar um novo `previewType`, adicionar sua renderização/animação em [`src/portalMain.ts`](../../../src/portalMain.ts).
4. **[`index.html`](../../../index.html):**
   - Inserir card estático SEO dentro de `#bento-grid`:
     `<a href="./<slug>/" class="bento-card bento-span-4" data-tool-id="<slug>" data-category="<categoria>">`.
5. **[`public/sitemap.xml`](../../../public/sitemap.xml):**
   - Adicionar entrada `<url>` com `https://canivetefinanceiro.com.br/<slug>/`.
6. **[`src/data/seoContent.ts`](../../../src/data/seoContent.ts):**
   - Adicionar resumo da ferramenta em `CALCULATOR_SUMMARIES` e entrada em `CALCULATOR_SEO_BLOCKS` (3 slugs relacionados + 3 perguntas frequentes) para alimentar `<include-seo-blocks />` e o Schema.org `FAQPage`.

## Passo 7 — Validação, Review e Fechamento

1. Rode `npm run build` e confirme compilação TypeScript + Vite com código `0`.
2. Execute a skill `review-canivete` (`quick-audit.mjs` + revisão nas 6 dimensões) para auditar cálculos, registros MPA, Light/Dark Mode, mobile (`360px`–`390px`), PDF A4 e Card PNG.
3. Finalize a documentação conforme a skill `ai-sdd-workflow` (`ai-sdd/README.md`, `ai-sdd/backlog.md` e tabela de ferramentas em `README.md`).
