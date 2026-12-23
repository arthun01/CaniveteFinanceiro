# AGENTS.md — CaniveteFinanceiro

Diretrizes globais para agentes de IA e desenvolvedores atuando neste repositório.

## 1. Princípios Inegociáveis

1. **100% Gratuito, Estático e Sem Anúncios:** Aplicação MPA gerada pelo Vite (`base: './'`), hospedada em CDN estático (GitHub Pages), sem frameworks pesados (React/Vue/Angular).
2. **Privacidade Absoluta (Zero-Knowledge):** Todos os cálculos rodam exclusivamente no navegador (client-side). Nenhum dado financeiro digitado sai do dispositivo; sem cadastro e sem cookies/trackers de rastreamento.
3. **Light & Dark Mode Obrigatórios:** Toda UI e todo gráfico devem funcionar com contraste adequado nos dois temas via CSS Custom Properties (`[data-theme="dark"]`).
4. **Didatismo Financeiro:** Cada calculadora inclui explicações claras das fórmulas, contexto prático e alertas cabíveis.

---

## 2. Convenções de Arquitetura e Código

- **TypeScript Strict (`strict: true`):** Proibido usar `any`. Tipar entradas, saídas, eventos e elementos DOM com checagem de nulidade (`as HTMLElement | null`).
- **Motores Matemáticos Puros (`src/services/*Calculator.ts`):**
  - Proibido importar ou acessar `document`, `window` ou qualquer API de DOM.
  - Funções puras e imutáveis (não mutar objetos/arrays recebidos).
  - Evitar erros de ponto flutuante arredondando totais e linhas tabulares com `round2` de `src/utils/formatters.ts`.
- **Moeda BRL e Inputs:**
  - Formatação sempre via `formatCurrency`, `formatCompactCurrency`, `formatPercent` e `formatNumber` (`src/utils/formatters.ts`).
  - Sanitização e máscaras sempre via `parseCurrencyInput`, `parsePercentageInput` e `attachCurrencyMask` (`src/utils/masks.ts`). Nunca usar `parseFloat` direto em campos mascarados.
- **Partials HTML (`src/partials/`):**
  - Toda página HTML usa `<include-navbar />` e `<include-footer />`, injetados pelo plugin Vite em `vite.config.ts` (resolve `{{root}}` e `{{active-<slug>}}`).
- **Gráficos Chart.js (`src/charts/`):**
  - Registrar apenas os módulos usados via `Chart.register(...)` (tree-shaking).
  - Chamar `.destroy()` na instância anterior antes de criar `new Chart(...)`.
  - Suportar `updateCharts(result, instant = false)` (sem animação durante sliders 60fps), `renderChartsForPrint(result)` (paleta clara para PDF A4) e re-renderização ao escutar `theme-changed`.
- **Animações e Acessibilidade:**
  - Respeitar `@media (prefers-reduced-motion: reduce)`.
  - Nunca remover `:focus-visible` sem alternativa de alto contraste (`--lime-dark`).
  - Usar HTML5 semântico, `<label for="...">` ou `aria-label` em todo controle e `font-variant-numeric: tabular-nums` em tabelas numéricas.
- **Estilos (`src/styles/`):**
  - `src/styles/tokens.css` é a fonte única de verdade para cores, fontes, raios e sombras. Não duplicar valores hexadecimais hardcoded que quebrem o Dark Mode.

---

## 3. Mapa de Documentação e Skills

Consulte sob demanda (não duplique informações entre arquivos):

- **Arquitetura do Projeto:** `ai-sdd/arquitetura.md`
- **Backlog Único (P0–P3):** `ai-sdd/backlog.md`
- **Specs de Features Implementadas:** `ai-sdd/README.md` e `ai-sdd/features/`
- **Fontes Originais (somente leitura / histórico):** `ai-sdd/sources/`

### Skills do Projeto (`.agents/skills/`)
- `nova-calculadora` — Playbook ponta a ponta para criar ou expandir calculadoras (tipos, motor puro, HTML, controlador com camada de plataforma, gráficos e os 5 pontos de registro obrigatórios).
- `design-system-canivete` — Tokens visuais, biblioteca de componentes, responsividade mobile-first, Light/Dark Mode e `@media print`.
- `ai-sdd-workflow` — Como criar specs em `ai-sdd/features/`, gerenciar `ai-sdd/backlog.md` e manter índices sincronizados sem *drift*.
- `review-canivete` — Review técnico, matemático, visual e de plataforma pós-implementação com auditoria automática (`quick-audit.mjs`) e relatório por severidade.

---

## 4. Critério de Pronto (Antes de Encerrar)

1. Rodar `npm run build` (`tsc && vite build`) e garantir saída com código `0`.
2. Em entregas novas ou refatorações relevantes, executar a skill `review-canivete` (auditoria automática + revisão nas 6 dimensões).
3. Verificar ausência de overflow horizontal em mobile (`360px`–`390px`) e legibilidade em Light e Dark Mode.
4. Em novas features ou mudanças de produto, manter `ai-sdd/features/`, `ai-sdd/backlog.md`, `ai-sdd/README.md` (e `README.md`, quando aplicável) sincronizados.
