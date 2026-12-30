# 18 — Domínio Próprio, Otimização SEO On-Page, FAQ Estruturado & Interlinking

> **Status:** Concluído em produção (`main`)  
> **Rota:** Global (todas as 13 páginas públicas do portal)  
> **Categoria na Home:** `Plataforma`  
> **Origem:** Item P1 `#10-B` de [`backlog.md`](../backlog.md) (evolução de [`07-seo-e-indexacao.md`](./07-seo-e-indexacao.md))  
> **Arquivos Principais:** `public/CNAME`, `public/robots.txt`, `public/sitemap.xml`, `public/og-image.{svg,png}`, `src/data/seoContent.ts`, `vite.config.ts`, `src/styles/components.css`, `index.html`, `<slug>/index.html`.

---

## 1. Objetivo do Produto
Consolidar a migração do **CaniveteFinanceiro** para o domínio próprio **`https://canivetefinanceiro.com.br/`** e elevar o SEO on-page das 13 páginas públicas ao padrão máximo de rastreamento, indexação e CTR orgânico no Google Brasil — eliminando títulos e descrições truncados, unificando Perguntas Frequentes (FAQ visível + Schema.org `FAQPage` 100% sincronizados) e criando uma malha estática de interlinking entre calculadoras relacionadas gerada em tempo de build (zero JS necessário para rastreadores).

---

## 2. Arquitetura Técnica & Fonte Única de Verdade

### 2.1 Migração de Domínio Canônico (`canivetefinanceiro.com.br`)
- **`public/CNAME`:** configurado com `canivetefinanceiro.com.br` (copiado para `dist/CNAME` pelo Vite).
- **`public/robots.txt` & `public/sitemap.xml`:** apontando integralmente para `https://canivetefinanceiro.com.br/` com todas as 13 rotas canônicas (portal, 10 calculadoras, privacidade e termos).
- **Verificação Google Search Console:** migrada para propriedade de domínio via registro **DNS TXT**, permitindo a remoção da verificação legada (`public/google993760524e52a627.html` e meta tag legada em `index.html`).
- **Assets & Saídas de Marca:** `public/og-image.svg`, `public/og-image.png` (`1200×630`), rodapés de PDF (`src/utils/pdfExport.ts`, `regra-50-30-20/index.html`) e Card PNG (`src/utils/shareCardImage.ts`) atualizados para `canivetefinanceiro.com.br`.

### 2.2 Blocos Estáticos de FAQ e Interlinking (`src/data/seoContent.ts` + `vite.config.ts`)
- **`src/data/seoContent.ts`:** módulo TypeScript puro (zero DOM) contendo:
  - `CALCULATOR_SUMMARIES`: metadados enxutos (`slug`, `title`, `description`, `category`) das 10 calculadoras.
  - `CALCULATOR_SEO_BLOCKS`: para cada uma das 10 calculadoras, define exatamente **3 calculadoras relacionadas** (`related`) e **3 perguntas frequentes** (`faqs`) orientadas a buscas de cauda longa em português do Brasil.
- **Injeção em Build-Time (`htmlPartialsPlugin` em `vite.config.ts`):**
  - Substitui `<include-seo-blocks />` nas 10 calculadoras gerando HTML 100% estático em `dist/`:
    1. `<section class="faq-section">` com `<details class="faq-item">` + `<summary class="faq-question">` (HTML5 nativo, acessível por teclado e com o primeiro item aberto por padrão).
    2. `<section class="related-tools-section">` com 3 cards `<a>` relativos (`../<slug>/`) ligando ferramentas complementares em grafo equilibrado (toda calculadora emite 3 links e recebe entre 2 e 6 links internos de entrada).
  - Injeta automaticamente no `<head>` o bloco `<script type="application/ld+json">` de **`FAQPage`** serializado a partir do mesmo array `faqs`, garantindo **paridade exata entre o FAQ visível e o dado estruturado** (requisito oficial do Google Search Central) e escape seguro (`escapeHtml` / `\u003c`).

### 2.3 Calibração de Metadados On-Page (13 Páginas)
- **`<title>`:** calibrado em todas as 13 páginas para **≤ 65 caracteres**, priorizando palavras-chave principais antes da marca (`| CaniveteFinanceiro`) sem truncamento na SERP.
- **`<meta name="description">`:** calibrada em todas as 13 páginas para **131–156 caracteres**, natural e atualizada com o catálogo de 10 ferramentas na Home.
- **Open Graph & Twitter Cards:** completos em todas as 13 páginas (incluindo `privacidade/` e `termos/`, que receberam `twitter:card="summary_large_image"` e dimensões explícitas `og:image:width`/`height`).

---

## 3. Recursos de UX, Design System & Impressão (`src/styles/components.css`)
- **Tokens Light/Dark Mode:** estilização 100% baseada em `src/styles/tokens.css` (`--card-bg`, `--ink`, `--muted`, `--line`, `--green-soft`, `--lime-dark`, `--accent`, `--positive`), sem hexadecimais hardcoded.
- **Responsividade & A11y:** grid de 3 colunas em desktop colapsando para 1 coluna em `<= 900px`, foco visível (`3px solid var(--lime-dark)`), hover protegido por `@media (hover: hover)` e transições respeitando `@media (prefers-reduced-motion: reduce)`.
- **Impressão A4 (`@media print`):** `.faq-section` e `.related-tools-section` ocultados automaticamente na geração do PDF executivo A4.

---

## 4. Critérios de Aceite
- [x] Zero referências ao domínio antigo (`arthurrv.me`) em código, HTML, SEO ou documentação ativa.
- [x] Todas as 13 páginas com `<title>` ≤ 65 caracteres, `meta description` ≤ 160 caracteres, `canonical` HTTPS limpa, Open Graph e Twitter Cards completos.
- [x] Todas as 10 calculadoras geram em `dist/` exatamente 1 bloco `FAQPage` JSON-LD válido sincronizado 1:1 com 3 itens `<details class="faq-item">` visíveis e 3 links internos reais em `.related-tools-section`.
- [x] Light/Dark Mode, mobile (`360px`+) sem overflow e ocultação limpa em `@media print`.
- [x] `quick-audit.mjs` e `npm run build` passando com código `0`.
