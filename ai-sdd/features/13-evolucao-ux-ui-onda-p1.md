# 13 — Evolução Visual, UX & Polimento Global (Onda P1)

> **Status:** Concluído em produção (`main`)  
> **Escopo:** Itens P1 #3 a #9 de [`backlog-ideias.md`](../backlog-ideias.md) + Pacote de Polimento Visual Global.  
> **Princípios Preservados:** 100% client-side (GitHub Pages), zero backend, zero emojis na UI (somente SVG limpo), WCAG AA em Light/Dark Mode, respeito integral a `prefers-reduced-motion` e limpeza absoluta em `@media print`.

---

## 1. Palco Interativo da Home "Vivo" (P1 #3)
- **Arquivos:** `index.html`, `src/portalMain.ts`, `src/data/portalTools.ts`, `src/styles/components.css`
- **Comportamento:**
  - Mini-previews SVG/CSS das 7 ferramentas animados via **GSAP** sempre que o usuário troca o item ativo no trilho (curva exponencial com `stroke-dashoffset` + pulso, barras subindo em cascata *stagger*, segmentos horizontais expandindo proporcionalmente).
  - **Spotlight radial sutil** (`.portal-stage::after` com `--mx`/`--my`) acompanhando o cursor em dispositivos com hover real (`@media (hover: hover)`).

## 2. Transição Circular no Dark/Light Mode + Textura Dot-Grid (P1 #4)
- **Arquivos:** `src/utils/navbar.ts`, `src/styles/base.css`, `src/styles/components.css`
- **Comportamento:**
  - `toggleTheme(triggerEl)` utiliza `document.startViewTransition()` com animação `clip-path: circle(...)` partindo das coordenadas exatas do botão clicado (com fallback instantâneo quando não suportado ou sob `prefers-reduced-motion`).
  - Malha arquitetônica `body::before` em pontinhos sutis com máscara radial no topo da tela (oculta em `@media print`).

## 3. Micro-Interações de Marca (P1 #5)
- **Arquivos:** `src/styles/components.css`
- **Comportamento:**
  - No hover da marca `.logo`, as duas lâminas do ícone `.logo-icon` fazem uma micro-abertura em ângulo (identidade *Canivete*).
  - Reflexo diagonal sutil (*sheen*) em `.btn-primary` e nos cards protagonistas `.kpi-final` / `.balance-card`, feedback tátil de clique (`:active` scale) e rotação suave no ícone de tema.

## 4. Sliders Táteis com Cálculo "Ao Vivo" a 60fps (P1 #6)
- **Arquivos:** `src/utils/tactileSlider.ts`, `src/styles/components.css`, 5 ChartManagers (`instant = true`), 5 páginas (`juros-compostos`, `reserva-emergencia`, `fundos-imobiliarios`, `financiamento`, `margem-de-lucro`).
- **Contrato Técnico:**
  - `bindTactileSlider({ sliderEl, inputEl, parseInput, formatToInput, onLiveChange })` retorna `{ syncFromInput, setBounds, setVisible }`.
  - Usa `requestAnimationFrame` para 60fps sem gargalo, atualiza `--slider-pct` na trilha preenchida e nunca sobrescreve valores digitados acima do `max` do slider.
  - Durante o arrasto, `updateChart(..., true)` desativa temporariamente a animação do Chart.js para eliminar *flickering*.

## 5. Command Palette Global `Ctrl+K` / `⌘K` (P1 #7)
- **Arquivos:** `src/utils/commandPalette.ts`, `src/partials/navbar.html`, `src/utils/navbar.ts`, `src/styles/components.css`
- **Comportamento:**
  - Gatilho discreto `#open-cmd-palette-btn` na navbar (`Ctrl K` / `⌘K` no macOS, ícone `36×36` no mobile) + atalho global `Ctrl+K` / `⌘K`.
  - Modal em **glassmorphism** (borda gradiente mascarada em Dark Mode), busca sem acentos e por sinônimos sobre `PORTAL_TOOLS`, navegação completa por teclado (`↑`/`↓`, `Enter`, `Esc`) e ações rápidas contextuais (Exportar PDF, Baixar Imagem PNG, Copiar Link, Fixar/Encerrar Cenário A, Limpar, Alternar Tema, Apoiar, GitHub).
  - Ranqueamento inteligente prioriza o grupo com melhor match no título (ex.: digitar `pdf` seleciona *Exportar PDF* em 1º lugar).

## 6. Card Resumo em PNG para WhatsApp / Stories (P1 #8)
- **Arquivos:** `src/utils/shareCardImage.ts`, `src/styles/components.css`, todas as 7 calculadoras (`#btn-share-card`).
- **Comportamento:**
  - Renderização 100% local via HTML5 `<canvas>` em alta resolução: **WhatsApp / Feed (`1080×1080`)** e **Stories / Status (`1080×1920`)**.
  - Modal de pré-visualização com alternador de formato ao vivo, **Baixar PNG**, **Copiar Imagem** (`ClipboardItem`) e **Enviar** (Web Share API nativa no mobile).

## 7. Modo "Comparar Cenário A vs. B" com Delta Visual ao Vivo (P1 #9)
- **Arquivos:** `src/utils/scenarioCompare.ts`, `src/styles/components.css`, `src/main.ts`, `src/fiiMain.ts`, `src/financiamentoMain.ts`.
- **Comportamento:**
  - Barra compacta `.scenario-bar` no topo de `.results-section` com **Fixar Cenário A**, **Atualizar A** e **Encerrar**.
  - Injeta badges `.kpi-delta-badge` em cada KPI card atualizados em tempo real (inclusive durante arrasto dos sliders), com polaridade semântica configurável (`betterWhen: 'higher' | 'lower' | 'neutral'`).

## 8. Pacote de Polimento Visual Global
- **Arquivos:** `src/utils/uiPolish.ts`, `src/utils/navbar.ts`, `src/styles/components.css`, `financiamento/index.html`, `fundos-imobiliarios/index.html`, controladores de 6 calculadoras.
- **Melhorias Entregues:**
  1. **Menu compacto `Compartilhar / Exportar ▾`:** agrupa `#btn-share-link`, `#btn-share-card` e `#btn-export-pdf` em popover translúcido preservando todos os IDs e listeners para `Ctrl+K`.
  2. **Sufixos em linha única:** `.input-suffix` com `white-space: nowrap; flex-shrink: 0;` e `.form-input` com `flex: 1; min-width: 0;`.
  3. **KPI Cards padronizados:** remoção de estilos inline divergentes em Financiamento e FIIs.
  4. **Chips de Exemplos Rápidos (`setupPresetChips`):** 3 cenários prontos em 1 clique por calculadora.
  5. **Breadcrumb minimalista (`.page-breadcrumb`):** `Início / Categoria / Calculadora` no topo do Hero das 7 subpáginas.
  6. **Navbar Sticky Translúcida (`.navbar-wrapper.is-scrolled`):** vidro fosco ao rolar + espaçamento calibrado no mobile (`360px–640px`).
  7. **Sombreamento lateral de scroll em tabelas (`.table-scroll-frame`):** degradê dinâmico `.has-scroll-right` / `.has-scroll-left` sinalizando rolagem horizontal.
