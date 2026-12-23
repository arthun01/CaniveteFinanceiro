---
name: review-canivete
description: >-
  Review técnico, matemático, visual e de plataforma pós-implementação para o
  CaniveteFinanceiro. Executa auditoria automatizada no repositório, inspeciona
  o diff em 6 dimensões (código/TS, precisão matemática, camada de plataforma/MPA,
  Light/Dark/mobile/print, segurança/A11y/SEO e sincronia AI-SDD) e entrega um
  parecer priorizado por severidade. Use sempre após concluir uma nova feature,
  calculadora, refatoração relevante ou antes de publicar/commitar.
---

# Review Técnico & QA — CaniveteFinanceiro

Skill de revisão rigorosa para pegar bugs reais, regressões visuais, falhas matemáticas e *drift* documental antes de encerrar uma entrega.

> **Regra de postura:** Seja cético e baseado em evidências (leia o código e o diff reais). Não aprove por cortesia e não polua o relatório com *nitpicks* cosméticos — priorize bugs funcionais, cálculos incorretos, quebras de tema/mobile, falhas de registro MPA e vazamentos de estado.

---

## Fase 1 — Auditoria Automatizada & Coleta de Contexto

Execute primeiro, em um único comando:

```bash
node .agents/skills/review-canivete/scripts/quick-audit.mjs && npm run build && git status --short
```

Em seguida, inspecione as alterações reais (`git diff` e arquivos novos untracked) antes de iniciar o parecer.

---

## Fase 2 — Checklist de Revisão em 6 Dimensões

Avalie somente as dimensões impactadas pela mudança (sem pular nada que tenha sido tocado):

### 1. Precisão Matemática & Motores Puros (`src/services/`)
- **Pureza e Imutabilidade:** Zero import ou acesso a `document`, `window` ou `localStorage`; funções não mutam os objetos/arrays de entrada.
- **Arredondamento:** Totais e registros de tabela usam `round2` (`src/utils/formatters.ts`) para evitar artefatos de ponto flutuante (`0.1 + 0.2`).
- **Casos de Borda (testar mentalmente ou com node rápido):**
  - Campos zerados (`0`), vazios, negativos ou absurdos (`999999999`).
  - Taxa `0%` (divisão por zero em fórmulas de anuidade/Price/FIRE).
  - Prazo `0` ou acima do teto da simulação (evitar loops infinitos).
  - Coerência de taxas equivalentes (anual ↔ mensal composta: $(1 + i_a)^{1/12} - 1$ vs. taxa nominal quando a regra legal/mercado exigir).
- **Regras Legais/Fiscais (se aplicável):** Validar faixas, deduções e alíquotas contra a spec em `ai-sdd/features/`.

### 2. TypeScript Strict, Memória & Qualidade de Código
- Zero `any`, `@ts-ignore`, `@ts-expect-error` sem justificativa forte ou *casts* inseguros sem checagem de nulidade em elementos DOM.
- Inputs mascarados nunca usam `parseFloat(el.value)` direto — usar `parseCurrencyInput` / `parsePercentageInput` (`src/utils/masks.ts`).
- Formatação sempre via `formatCurrency`, `formatCompactCurrency`, `formatPercent` ou `formatNumber` (`src/utils/formatters.ts`).
- **Chart.js:** apenas módulos usados em `Chart.register(...)` (nada de `chart.js/auto`), `.destroy()` obrigatório antes de recriar, `updateCharts(result, instant)` sem animação quando `instant = true`, `renderChartsForPrint(result)` em paleta clara e listener `theme-changed`.
- **Event Listeners / Estado:** sem listeners duplicados a cada recálculo, sem estado residual ao clicar em "Limpar".

### 3. Camada de Plataforma & Registros MPA
Se a entrega envolve uma calculadora ou página nova/alterada:
- **Partials:** Página usa `<include-navbar />` e `<include-footer />` (sem duplicar markup global).
- **Os 5 Registros Obrigatórios:**
  1. `vite.config.ts` (`build.rollupOptions.input` **e** `activePage`).
  2. `src/partials/navbar.html` (`{{root}}/<slug>/`, `{{active-<slug>}}`, `data-nav="<slug>"`).
  3. `src/data/portalTools.ts` (entrada completa + `queryString` do `liveDemo` **exatamente compatível** com os parâmetros lidos no `*Main.ts`).
  4. `index.html` (card estático SEO em `#bento-grid` com `data-tool-id` e `data-category`).
  5. `public/sitemap.xml` (URL canônica HTTPS).
- **Integrações Padrão (`src/*Main.ts`):**
  - `setupNavbar()` inicializado.
  - `setupShareUrl` hidrata os campos ao abrir com query params **e** `clearShareParamsFromUrl` limpa ao resetar.
  - `setupPresetChips` atualiza inputs, sincroniza sliders e dispara recálculo.
  - `bindTactileSlider` atualiza em 60fps com `instant = true` nos gráficos e sem conflito com digitação manual.
  - `setupScenarioCompare` usa a polaridade semântica correta (`lowerIsBetter` / inversão quando menor = melhor, ex.: juros ou tempo até meta).
  - `setupShareCardImage` e `setupPdfExport` não exibem `NaN`, `undefined` ou labels quebrados.

### 4. UI/UX, Light/Dark Mode, Responsividade & Impressão A4
- **Tokens:** Zero hexadecimais hardcoded que quebrem o `[data-theme="dark"]` (usar `src/styles/tokens.css`).
- **Contraste:** Legibilidade garantida nos dois temas, especialmente em cards escuros protagonistas, tooltips de gráfico e `.kpi-delta-badge`.
- **Mobile (`360px`–`390px`):** Sem overflow horizontal, tabelas dentro de `.table-wrapper`, `.input-suffix` em linha única, inputs `>= 14px` em `<= 480px`.
- **Movimento & Impressão:** `prefers-reduced-motion: reduce` respeitado; `@media print` esconde controles/navbar/dot-grid e mantém relatório A4 limpo.

### 5. Segurança, Privacidade, Acessibilidade & SEO
- **Privacidade (Zero-Knowledge):** Nenhum dado digitado é enviado via rede; sem trackers/cookies.
- **XSS:** Qualquer valor dinâmico (especialmente vindo de `URLSearchParams` ou texto livre do usuário) inserido no DOM usa `textContent` ou escape explícito antes de `innerHTML`.
- **Acessibilidade:** `<label for="...">` ou `aria-label` em todos os controles, `:focus-visible` preservado, `th[scope="col"]`, `font-variant-numeric: tabular-nums`, navegação por teclado em modais/comboboxes.
- **SEO:** `<title>`, `meta description`, `<link rel="canonical">` limpa (sem query params), Open Graph, Twitter Card e JSON-LD válidos.

### 6. Sincronia Documental (AI-SDD)
- Spec em `ai-sdd/features/<NN>-<slug>.md` reflete os arquivos, fórmulas e query params reais.
- `ai-sdd/backlog.md`, `ai-sdd/README.md` (e `README.md`, se nova calculadora/recurso global) estão atualizados sem links quebrados.

---

## Fase 3 — Formato Padrão do Relatório de Review

Apresente o parecer de forma direta e acionável seguindo esta estrutura:

```markdown
### Veredito: Aprovado | Aprovado com ressalvas | Ajustes obrigatórios

**Checks executados:** `quick-audit.mjs` (OK/alertas) · `npm run build` (OK/erro)

#### Críticos (Corrigir antes de encerrar)
- **[Categoria]** `caminho/arquivo.ts:linha` — O que está errado, qual impacto real causa e como corrigir.

#### Importantes (Recomendado corrigir agora)
- **[Categoria]** `caminho/arquivo.ts:linha` — Problema objetivo e sugestão de ajuste.

#### Melhorias Opcionais (Sem bloqueio)
- Apenas sugestões de alto valor (evitar preferências estilísticas).
```

Se **não houver problemas** em uma severidade, omita a seção ou indique explicitamente "Nenhum encontrado". Quando o usuário autorizar (ou quando o review fizer parte de uma entrega própria), aplique as correções críticas/importantes e re-execute a Fase 1 para confirmar tudo verde.
