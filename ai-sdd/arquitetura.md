# Arquitetura & Visão de Produto — CaniveteFinanceiro

> Documento único de referência humana sobre a visão de produto, arquitetura MPA estática e organização de módulos do **CaniveteFinanceiro**.  
> Para regras operacionais de desenvolvimento e playbooks de execução, consulte [`AGENTS.md`](../AGENTS.md) e as skills em [`.agents/skills/`](../.agents/skills/).

---

## 1. Visão e Princípios de Produto

O **CaniveteFinanceiro** é uma suíte pública de calculadoras e simuladores de planejamento patrimonial, investimentos, orçamento pessoal e crédito.

- **100% Gratuito e Sem Anúncios:** Sem banners, popups intrusivos ou cookies de rastreamento.
- **Privacidade Absoluta (Zero-Knowledge):** Todos os cálculos são executados localmente no navegador (client-side). Nenhum valor financeiro digitado é enviado a servidores externos.
- **Leveza Estática:** MPA gerada pelo Vite em TypeScript puro, CSS modular com Design Tokens, Chart.js e GSAP 3 — sem frameworks pesados e 100% hospedável em GitHub Pages ou qualquer CDN estático.
- **Didatismo Financeiro:** Toda ferramenta traz seções explicativas sobre fórmulas, contexto econômico e premissas utilizadas.

---

## 2. Arquitetura MPA (Multi-Page Application)

Cada ferramenta possui uma rota estática própria na raiz (`/<slug>/index.html`) mapeada como ponto de entrada em [`vite.config.ts`](../vite.config.ts) com `base: './'` para portabilidade em subdiretórios (como GitHub Pages):

```text
                    ┌────────────────────────────────────────┐
                    │      Vite MPA Bundler (base: './')     │
                    │   Plugin htmlPartialsPlugin (Partials) │
                    └───────────────────┬────────────────────┘
                                        │
        ┌───────────────────────────────┼───────────────────────────────┐
        ▼                               ▼                               ▼
   /index.html                 /<calculadora>/index.html        /privacidade/ & /termos/
   (Portal Bento Grid)         (10 calculadoras independentes)  (Páginas institucionais)
        │                               │                               │
        ▼                               ▼                               ▼
  src/portalMain.ts            src/<feature>Main.ts             src/legalMain.ts
        │                               │                               │
        └───────────────────────────────┴───────────────────────────────┘
                                        │
          ┌─────────────────────────────┼─────────────────────────────┐
          ▼                             ▼                             ▼
  Motores Puros (sem DOM)      Camada de Plataforma           Design System & UI
  src/services/*Calculator.ts  src/utils/* (PDF, PNG, URL,    src/styles/{tokens,glass,
  src/types/*.ts               Ctrl+K, A vs B, Sliders)       base,components,responsive}.css
```

### Injeção de Partials HTML & Blocos SEO
O plugin customizado `htmlPartialsPlugin()` em [`vite.config.ts`](../vite.config.ts) substitui `<include-navbar />`, `<include-footer />` e `<include-seo-blocks />` em tempo de build/dev a partir de [`src/partials/navbar.html`](../src/partials/navbar.html), [`src/partials/footer.html`](../src/partials/footer.html) e [`src/data/seoContent.ts`](../src/data/seoContent.ts), resolvendo automaticamente:
- `{{root}}` (`.` na raiz ou `..` nas subpastas);
- `{{active-<slug>}}` para destacar a página atual no menu mobile e habilitar o breadcrumb;
- Seção de Perguntas Frequentes (`<details>`), Schema.org `FAQPage` sincronizado no `<head>` e cards estáticos de calculadoras relacionadas (interlinking) nas páginas de simuladores.

### Automação de Dados Estáticos (Zero Backend)
Para dados de mercado públicos que mudam diariamente (como a base de FIIs da B3 em `/fundos-imobiliarios/`), o projeto usa pipelines agendados no GitHub Actions (ex.: [`.github/workflows/update-fiis-data.yml`](../.github/workflows/update-fiis-data.yml) + [`scripts/update-fiis-data.mjs`](../scripts/update-fiis-data.mjs)) que atualizam arquivos JSON estáticos em `public/data/`, preservando custo zero, ausência de backend e zero problemas de CORS.

---

## 3. Organização por Camadas

| Caminho | Responsabilidade |
| :--- | :--- |
| `index.html` | Portal principal (Command Hub + Bento Grid + prévia interativa ao vivo). |
| `<slug>/index.html` | Páginas estáticas de cada calculadora e páginas institucionais (`/privacidade/`, `/termos/`). |
| `src/types/` | Contratos TypeScript estritos por domínio (sem `any`). |
| `src/services/` | Motores matemáticos 100% puros (zero acesso a DOM) e serviços de leitura de dados estáticos. |
| `src/charts/` | Gerenciadores de ciclo de vida do Chart.js (modo `instant` 60fps, `theme-changed` e `renderChartsForPrint`). |
| `src/animations/` | Animações GSAP (odômetros numéricos e transições suaves). |
| `src/data/` | Catálogo tipado do portal (`portalTools.ts`) e fonte única de FAQ/interlinking SEO (`seoContent.ts`). |
| `src/partials/` | Partials HTML globais (`navbar.html`, `footer.html` + modal Pix). |
| `src/styles/` | Folhas CSS modulares (`tokens.css`, `glass.css`, `base.css`, `components.css`, `responsive.css`). |
| `src/utils/` | Camada de plataforma reutilizável em todas as páginas (ver seção 4). |
| `src/*Main.ts` | Controladores de tela que conectam DOM, máscaras, motor puro, gráficos e camada de plataforma. |
| `public/` | Assets estáticos, SEO (`robots.txt`, `sitemap.xml`, `og-image.*`), `CNAME` e `data/fiis.json`. |
| `scripts/` | Coletores Node.js nativos executados via CLI ou GitHub Actions. |
| `ai-sdd/` | Arquitetura, backlog único (`backlog.md`), especificações (`features/`) e fontes originais (`sources/`). |

---

## 4. Camada de Plataforma Unificada (`src/utils/`)

Todas as calculadoras compartilham a mesma infraestrutura de UX sem reimplementação:

- **`navbar.ts`:** Navegação, alternância circular Light/Dark Mode (`View Transitions API`), menu drawer mobile e modal "Apoie o Projeto" (Pix).
- **`commandPalette.ts`:** Busca global `Ctrl+K` / `⌘K` sem acentos para abrir calculadoras e disparar ações rápidas.
- **`uiPolish.ts`:** Navbar sticky translúcida, breadcrumb automático em subpáginas, agrupamento do menu `Compartilhar / Exportar ▾`, chips de *Exemplos Rápidos* (`setupPresetChips`) e *scroll fade* lateral em tabelas.
- **`pdfExport.ts`:** Exportação executiva A4 nativa via `@media print` com snapshots PNG em modo claro dos gráficos.
- **`shareUrl.ts`:** Serialização e hidratação automática de simulações via query params preservando `<link rel="canonical">`.
- **`shareCardImage.ts`:** Geração local via `<canvas>` de cards resumo em PNG (`1080×1080` WhatsApp/Feed e `1080×1920` Stories).
- **`tactileSlider.ts`:** Sliders bidirecionais a 60fps sincronizados com inputs formatados.
- **`scenarioCompare.ts`:** Comparador ao vivo *Cenário A vs. B* com badges de delta semântico nos KPIs.
- **`formatters.ts` & `masks.ts`:** Formatação BRL/percentuais (`Intl.NumberFormat`), `round2` e máscaras/parsers de entrada.
