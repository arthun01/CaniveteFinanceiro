# CaniveteFinanceiro

**Suíte estática de simuladores e calculadoras financeiras para planejamento patrimonial, investimentos, orçamento e crédito.**

Acesse em produção: **[canivetefinanceiro.com.br](https://canivetefinanceiro.com.br/)**

Construído com **TypeScript**, **Vite (MPA)**, **Chart.js** e **GSAP 3**, sem backend e sem coleta de dados — todos os cálculos rodam localmente no navegador com suporte completo a **Light & Dark Mode** e exportação profissional.

---

## Ferramentas Disponíveis

| # | Ferramenta | Categoria | Destaques |
| :- | :--- | :--- | :--- |
| 01 | **[Juros Compostos](./juros-compostos/)** | Investimentos | Projeção exponencial com aportes mensais, sliders 60fps, gráficos de composição/evolução e tabela mês a mês ou ano a ano. |
| 02 | **[Independência Financeira (FIRE)](./independencia-financeira/)** | Investimentos | Cálculo do Número FIRE em valores reais (descontada a inflação), Regra dos 4% ajustável (SWR 2,5%–6%), linha de meta no gráfico e tabela de sensibilidade. |
| 03 | **[Fundos Imobiliários (FIIs)](./fundos-imobiliarios/)** | Investimentos | Efeito Bola de Neve com reinvestimento de cotas inteiras, Magic Number e **busca automática em base diária B3 (56 FIIs)** atualizada via GitHub Actions. |
| 04 | **[Regra 50/30/20](./regra-50-30-20/)** | Orçamento | Divisão do salário líquido (50% fixos, 30% variáveis, 20% investimentos), lista interativa para rabiscar gastos e projeção anual de 12 meses. |
| 05 | **[Reserva de Emergência](./reserva-emergencia/)** | Orçamento | Meta automática por estabilidade profissional (Servidor 3m, CLT 6m, Autônomo/MEI 12m), tempo de acúmulo e acompanhamento mês a mês. |
| 06 | **[Imposto de Renda (IRRF)](./imposto-de-renda/)** | Crédito & Negócios | Retenção na fonte pela tabela progressiva oficial, deduções legais (dependentes, pensão, saúde e educação) e auditoria em 3 tabelas contábeis. |
| 07 | **[Financiamento (Tabela Price)](./financiamento/)** | Crédito & Negócios | Recriação da Calculadora do Cidadão (Banco Central) com resolução das 4 variáveis ($p, q_0, j, n$) e tabela de amortização completa. |
| 08 | **[Margem de Lucro & Markup](./margem-de-lucro/)** | Crédito & Negócios | Cálculo bidirecional (margem sobre venda ou formação de preço), alerta visual para vendas inviáveis e tabela de sensibilidade (10% a 80%). |
| 09 | **[CLT vs. PJ](./clt-vs-pj/)** | Crédito & Negócios | Comparador salarial anualizado com INSS, IRRF, 13º, 1/3 de férias, FGTS, benefícios, Simples Nacional (Anexo III Fator R e Anexo V) e ponto de equivalência PJ. |
| 10 | **[CDB vs. LCI/LCA (Renda Fixa)](./renda-fixa/)** | Investimentos | Comparador líquido entre CDB, LCI/LCA (isenta) e Tesouro Selic com IR regressivo (22,5%–15%), IOF (< 30d), custódia B3 e taxa exata de equivalência do CDI. |

---

## Recursos de Plataforma

Todas as ferramentas compartilham uma camada unificada de experiência e produtividade:

- **100% Local & Privado:** Nenhum valor digitado sai do navegador; sem cadastro, sem rastreamento invasivo e com páginas dedicadas de [Política de Privacidade](./privacidade/) e [Termos de Uso](./termos/).
- **Exportação em PDF Executivo (A4):** Relatório pronto para impressão/salvamento em todas as calculadoras, com gráficos convertidos em snapshots nítidos em modo claro (`src/utils/pdfExport.ts`).
- **Card Resumo em PNG:** Geração local via HTML5 Canvas de cards prontos para compartilhar no WhatsApp (`1:1`) ou Stories (`9:16`) (`src/utils/shareCardImage.ts`).
- **Link Compartilhável:** Serialização dos parâmetros da simulação na URL via query params com hidratação automática (`src/utils/shareUrl.ts`).
- **Comparador Cenário A vs. B:** Fixe uma simulação como referência e ajuste parâmetros vendo deltas semânticos ao vivo nos KPIs (`src/utils/scenarioCompare.ts`).
- **Navegação Rápida (`Ctrl+K` / `⌘K`):** Command Palette global para abrir calculadoras, trocar tema ou acionar exportações pelo teclado (`src/utils/commandPalette.ts`).
- **Sliders Táteis & Exemplos Rápidos:** Controles interativos a 60fps (`src/utils/tactileSlider.ts`) e chips de cenários pré-configurados em 1 clique.
- **Identidade Visual & Acessibilidade:** Paleta verde-floresta + verde-lima, tipografia Manrope + DM Sans, Light/Dark Mode com contraste WCAG AA, responsividade completa e respeito a `prefers-reduced-motion`.

---

## Stack Técnica

- **Core:** [TypeScript](https://www.typescriptlang.org/) (strict) + HTML5 + CSS3 (Custom Properties, Grid, Flexbox)
- **Build:** [Vite 6](https://vitejs.dev/) configurado como Multi-Page App (`base: './'`) com plugin próprio de injeção de partials HTML (`<include-navbar />`, `<include-footer />`)
- **Gráficos:** [Chart.js 4](https://www.chartjs.org/)
- **Animações:** [GSAP 3](https://greensock.com/gsap/)
- **Automação de Dados:** Node.js nativo + GitHub Actions (zero dependências extras)

---

## Como Rodar Localmente

**Pré-requisito:** [Node.js](https://nodejs.org/) 18 ou superior.

```bash
# 1. Clone o repositório
git clone https://github.com/arthun01/CaniveteFinanceiro.git
cd CaniveteFinanceiro

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento (http://localhost:5173/)
npm run dev
```

### Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor local de desenvolvimento com HMR. |
| `npm run build` | Executa checagem TypeScript (`tsc`) e gera o bundle otimizado em `dist/`. |
| `npm run preview` | Serve localmente o build de produção gerado em `dist/`. |
| `npm run update:fiis` | Atualiza `public/data/fiis.json` com cotações de fechamento e DY 12m da B3. |
| `npm run deploy` | Executa `npm run build` e publica `dist/` na branch `gh-pages`. |

---

## Deploy & Automação (GitHub Pages)

### Publicação do Site
O projeto utiliza `base: './'` no [`vite.config.ts`](./vite.config.ts) e publica via [`gh-pages`](https://www.npmjs.com/package/gh-pages):

```bash
npm run deploy
```

No GitHub (**Settings → Pages**), configure **Source: Deploy from a branch** apontando para `gh-pages` / `/(root)`.

### Base Diária de FIIs (GitHub Actions)
O workflow [`.github/workflows/update-fiis-data.yml`](./.github/workflows/update-fiis-data.yml) executa automaticamente de **segunda a sexta às 18h30 BRT** (`21:30 UTC`) — ou sob demanda via **Run workflow** — para:
1. Coletar cotação de fechamento, último provento e Dividend Yield 12m dos 56 FIIs em [`scripts/fii-catalog.json`](./scripts/fii-catalog.json).
2. Atualizar `public/data/fiis.json` na `main` (com preservação de cache em caso de falha pontual).
3. Sincronizar cirurgicamente `data/fiis.json` na branch `gh-pages` sem alterar outras páginas já publicadas.

> Para a automação commitar no repositório, mantenha habilitada em **Settings → Actions → General → Workflow permissions** a opção **Read and write permissions**.

### SEO Técnico
Configurado com URLs canônicas HTTPS, Open Graph (`public/og-image.png`), Twitter Cards, Schema.org (JSON-LD), [`public/robots.txt`](./public/robots.txt) e [`public/sitemap.xml`](./public/sitemap.xml).

---

## Documentação de Engenharia (AI-SDD & Skills)

As regras globais, playbooks para agentes e especificações de produto são mantidos de forma unificada:

- [`AGENTS.md`](./AGENTS.md) — Regras globais sempre ativas (princípios, padrões TypeScript, motores puros e critério de pronto).
- [`.agents/skills/`](./.agents/skills/) — Skills sob demanda (`nova-calculadora`, `design-system-canivete`, `ai-sdd-workflow`, `review-canivete`).
- [`ai-sdd/README.md`](./ai-sdd/README.md) — Índice completo das 17 especificações implementadas.
- [`ai-sdd/arquitetura.md`](./ai-sdd/arquitetura.md) — Visão de produto, arquitetura MPA e camada de plataforma.
- [`ai-sdd/backlog.md`](./ai-sdd/backlog.md) — Backlog único priorizado (P0 a P3) de próximas evoluções.

---

## Estrutura do Projeto

```text
├── .github/workflows/              # Automação diária da base de FIIs (GitHub Actions)
├── ai-sdd/                         # Especificações técnicas, Design System e Backlog
├── public/                         # Assets estáticos (CNAME, favicon, OG, sitemap, data/fiis.json)
├── scripts/                        # Catálogo curado e coletor diário de FIIs (Node.js)
├── index.html                      # Portal inicial (Command Hub + Palco Interativo)
├── juros-compostos/                # Calculadora de Juros Compostos
├── independencia-financeira/       # Calculadora FIRE & Regra dos 4%
├── fundos-imobiliarios/            # Simulador de Fundos Imobiliários (FIIs)
├── regra-50-30-20/                 # Calculadora 50/30/20 de Orçamento
├── reserva-emergencia/             # Calculadora de Reserva de Emergência
├── imposto-de-renda/               # Calculadora de Imposto de Renda (IRRF)
├── financiamento/                  # Simulador de Financiamento (Tabela Price)
├── margem-de-lucro/                # Calculadora de Margem de Lucro & Markup
├── clt-vs-pj/                      # Comparador Salarial CLT vs. PJ
├── renda-fixa/                     # Comparador CDB vs. LCI/LCA vs. Tesouro Selic
├── privacidade/                    # Política de Privacidade
├── termos/                         # Termos de Uso
├── src/
│   ├── animations/                 # Controladores GSAP por página
│   ├── charts/                     # Gerenciadores Chart.js e snapshots para PDF
│   ├── data/                       # Metadados do portal (portalTools.ts)
│   ├── partials/                   # Partials HTML compartilhados (navbar e footer)
│   ├── services/                   # Motores matemáticos puros e catálogo de FIIs
│   ├── styles/                     # tokens.css, glass.css, base.css, components.css, responsive.css
│   ├── types/                      # Interfaces TypeScript por domínio
│   ├── utils/                      # Máscaras, PDF, PNG card, Share URL, A vs B, Ctrl+K, sliders
│   └── *Main.ts                    # Entrypoints/controllers de cada página
├── vite.config.ts                  # Configuração Vite MPA e plugin de partials
└── package.json
```

---

## Autor & Licença

Desenvolvido por **Arthur** ([@arthun01](https://github.com/arthun01)) · Licenciado sob a licença [MIT](https://opensource.org/licenses/MIT).
