# 🤖 AI-SDD — Especificações & Memória de Produto

> **AI Spec-Driven Development do CaniveteFinanceiro.**  
> Esta pasta guarda a arquitetura de alto nível, o backlog priorizado e as especificações matemáticas/funcionais de cada entrega.  
> As **regras sempre ativas** e os **playbooks de execução** foram unificados em [`AGENTS.md`](../AGENTS.md) e [`.agents/skills/`](../.agents/skills/).

---

## 📂 Mapa da Documentação

| Documento / Recurso | Papel |
| :--- | :--- |
| **[`AGENTS.md`](../AGENTS.md)** | Regra global sempre ativa (princípios, padrões TypeScript, motores puros, Chart.js, critério de pronto). |
| **[`.agents/skills/`](../.agents/skills/)** | Skills sob demanda: [`nova-calculadora`](../.agents/skills/nova-calculadora/SKILL.md), [`design-system-canivete`](../.agents/skills/design-system-canivete/SKILL.md), [`ai-sdd-workflow`](../.agents/skills/ai-sdd-workflow/SKILL.md) e [`review-canivete`](../.agents/skills/review-canivete/SKILL.md). |
| **[`arquitetura.md`](./arquitetura.md)** | Visão de produto, arquitetura MPA estática, partials Vite e camada de plataforma. |
| **[`backlog.md`](./backlog.md)** | Backlog único priorizado (P0–P3) de evoluções e novas calculadoras. |
| **[`features/`](./features/)** | Especificações detalhadas das 18 funcionalidades implementadas. |
| **[`sources/`](./sources/)** | Fontes originais históricas de concepção (preservadas somente como referência). |

---

## 🗃️ Especificações Implementadas (`features/`)

- **[`features/01-juros-compostos.md`](./features/01-juros-compostos.md):** Projeção patrimonial, fórmula exponencial, gráficos Donut + Barras Empilhadas e tabela mês a mês / ano a ano.
- **[`features/02-reserva-emergencia.md`](./features/02-reserva-emergencia.md):** Cobertura por estabilidade profissional (CLT, Servidor, MEI), tempo de acúmulo e gráficos de distribuição.
- **[`features/03-imposto-de-renda.md`](./features/03-imposto-de-renda.md):** Retenção na fonte (IRRF), deduções legais, tabelas progressivas do INSS e IRPF, e auditoria em 3 tabelas contábeis.
- **[`features/04-portal-e-navegacao.md`](./features/04-portal-e-navegacao.md):** Hub inicial (`index.html`), navbar unificada, modal "Apoie o Projeto" com Chave Pix e persistência do tema.
- **[`features/05-fundos-imobiliarios.md`](./features/05-fundos-imobiliarios.md):** Efeito Bola de Neve com reinvestimento de proventos, Número Mágico (Magic Number), gráfico de cotas do bolso vs. rendimento e tabela de 2 anos.
- **[`features/06-financiamento-prestacoes-fixas.md`](./features/06-financiamento-prestacoes-fixas.md):** Simulador de Financiamento com Prestações Fixas (Banco Central / Tabela Price), resolução das 4 variáveis ($p, q_0, j, n$), cronograma de amortização e gráficos de juros.
- **[`features/07-seo-e-indexacao.md`](./features/07-seo-e-indexacao.md):** Estratégia de SEO Técnico, `robots.txt`, `sitemap.xml`, canonicalização HTTPS, Open Graph, Twitter Cards e dados estruturados Schema.org (JSON-LD).
- **[`features/08-margem-de-lucro.md`](./features/08-margem-de-lucro.md):** Calculadora de Margem de Lucro e Markup, formação de preço de venda, tabela de sensibilidade (10% a 80%) e gráfico de composição Custo vs. Lucro.
- **[`features/09-regra-50-30-20.md`](./features/09-regra-50-30-20.md):** Calculadora da Regra 50/30/20 de Orçamento Pessoal, lista interativa para rabiscar gastos, gráfico de barras agrupadas (meta × realizado) e projeção de 12 meses.
- **[`features/10-refatoracao-home.md`](./features/10-refatoracao-home.md):** Refatoração visual da Home (`index.html`) para o modelo híbrido Command Hub + Bento Grid + prévia interativa ao vivo, escalável para 20+ ferramentas.
- **[`features/11-exportacao-pdf-unificada.md`](./features/11-exportacao-pdf-unificada.md):** Padronização da Exportação em PDF Executivo (A4 Nativo) via `src/utils/pdfExport.ts`, snapshots nítidos dos gráficos em modo claro e `@media print` unificada.
- **[`features/12-link-compartilhavel.md`](./features/12-link-compartilhavel.md):** Link Compartilhável de Simulação via Query Params (`src/utils/shareUrl.ts`), com hidratação automática na abertura, limpeza ao resetar e canonical SEO preservada.
- **[`features/13-evolucao-ux-ui-onda-p1.md`](./features/13-evolucao-ux-ui-onda-p1.md):** Onda P1 de UX/UI + Polimento Visual Global — palco animado + spotlight, transição circular de tema + dot-grid, logo viva, sliders 60fps, Command Palette `Ctrl+K`, Card Resumo PNG, Comparador Cenário A vs. B e polimento global (`uiPolish.ts`).
- **[`features/14-independencia-financeira-fire.md`](./features/14-independencia-financeira-fire.md):** Calculadora de Independência Financeira & Regra dos 4% (FIRE) (`/independencia-financeira/`), com Número FIRE em valores reais, sliders 60fps, linha de meta no gráfico e sensibilidade SWR (3%–5%).
- **[`features/15-base-diaria-fiis-ifix.md`](./features/15-base-diaria-fiis-ifix.md):** Base Diária de FIIs (IFIX) & Autocomplete via GitHub Actions (`/fundos-imobiliarios/`), com atualização automática em `public/data/fiis.json` e combobox acessível por teclado.
- **[`features/16-clt-vs-pj.md`](./features/16-clt-vs-pj.md):** Comparador Salarial CLT vs. PJ (`/clt-vs-pj/`), com INSS/IRRF oficiais, 13º, 1/3 de férias, FGTS, benefícios, Simples Nacional (Anexo III com Fator R 28% e Anexo V), ponto de equivalência exato e tabela de propostas PJ.
- **[`features/17-renda-fixa-cdb-lci-lca.md`](./features/17-renda-fixa-cdb-lci-lca.md):** Comparador de Renda Fixa CDB vs. LCI/LCA vs. Tesouro Selic (`/renda-fixa/`), com tabela regressiva oficial de IR (22,5%–15%), IOF (< 30 dias), custódia B3, taxa exata de equivalência do CDI e tabela clicável por faixa de prazo.
- **[`features/18-otimizacao-seo-dominio-proprio.md`](./features/18-otimizacao-seo-dominio-proprio.md):** Migração para domínio próprio (`canivetefinanceiro.com.br`), calibração de `<title>`/`meta description` nas 13 páginas e injeção em build-time de FAQ visível + Schema.org `FAQPage` sincronizado + interlinking de calculadoras relacionadas (`src/data/seoContent.ts`).

---

## 📦 Fontes Originais Preservadas (`sources/`)

Os arquivos originais de concepção permanecem intactos em [`sources/`](./sources/):
`ideia.md`, `ideia-2.md`, `ideia-3.md`, `ideia-4.md`, `ideia-5.md`, `ideia-6.md`, `ideia-7(503020).md`, `ideia-refatoracao-visual.md`, `ideia-indexacao-google-search.md`, `base-css-aplicacao-externa.md` e `plano_de_criacao.md`.
