# Feature Spec — Refatoração Visual da Home (Bento Grid Assimétrico com Prévia Interativa)

> **Evolução v2 (Ativo em Produção):** A Home evoluiu do split-view original para um **Bento Grid Assimétrico de 12 colunas com Prévia Interativa Ao Vivo (Mini-Simulador 60fps)** — preservando 100% da busca instantânea (`/`), filtros de categoria, links estáticos SEO, animações GSAP e spotlight radial.
> - **Tile Protagonista (`7×2` no desktop):** Card escuro verde floresta com mini-simulador funcional (slider tátil 60fps para todas as 8 ferramentas), espécime visual animado e botão **"Abrir com esta simulação →"** que passa os parâmetros diretamente via Query Params para a calculadora escolhida.
> - **Composição Assimétrica (`5+5` empilhados ao lado do Hero, `5+4+3` na linha 3, `4+4+4` na linha 4):** Cada card é um `<a class="bento-card">` crawlável; passar o mouse ou focar troca a prévia ao vivo no desktop; no tablet (`<= 1024px`) vira grade limpa de 2 colunas com a prévia em largura total e botões `‹ ›`; no mobile (`<= 640px`) empilha em 1 coluna fluida.
> - **Escalabilidade:** Quando filtrado (`.bento-grid.is-filtered`) ou ao adicionar novas ferramentas (9ª, 10ª, 20ª...), novos cards assumem `grid-column: span 4` automaticamente.

---

> **Origem Histórica (v1):** Baseado em [`sources/ideia-refatoracao-visual.md`](../sources/ideia-refatoracao-visual.md) e alinhamento AI-SDD.  
> **Rota:** `/` (`index.html`)  
> **Substitui/Evolui:** Seção 2.3 (*Grid de Ferramentas do Portal*) de [`features/04-portal-e-navegacao.md`](./04-portal-e-navegacao.md).  
> **Arquivos-Alvo:** `index.html`, `src/data/portalTools.ts`, `src/portalMain.ts`, `src/styles/components.css`, `src/styles/responsive.css`.

---

## 1. Problema & Motivação

A versão anterior da Home (`index.html`) cumpria bem o papel inicial quando havia 3 calculadoras, mas com a evolução para **7 ferramentas** passou a sofrer de sobrecarga visual:

1. **Muro de Cards Repetitivos:** 7 cards grandes empilhados com parágrafos longos, 28 badges (4 por card) e 7 botões repetidos de *"Acessar Simulador"*.
2. **Volume Excessivo de Scroll:** Exige rolagem longa no desktop apenas para enxergar o catálogo completo.
3. **Experiência Mobile Fragmentada:** Em telas `<= 768px`, os cards eram totalmente ocultados e substituídos por um banner pedindo para o usuário abrir o menu hambúrguer (`☰`), adicionando fricção desnecessária.
4. **Rodapé de Vantagens Pesado:** Mais 3 cards grandes ("Gratuito", "Privacidade", "Design") somando altura à tela.

### Objetivo da Refatoração
Redesenhar a experiência da Home mantendo a identidade visual oficial (`--green`, `--lime`, `--ink`, `--bg`, `Manrope` + `DM Sans`, Light/Dark Mode), entregando uma interface **inovadora, enxuta ("menos coisa na tela") e escalável** que funcione tanto com 7 quanto com 20+ calculadoras.

---

## 2. Conceito Escolhido: Híbrido (Busca Rápida + Palco Interativo "Canivete")

A metáfora do **Canivete Suíço Financeiro** ganha vida na interface: todas as "lâminas" (calculadoras) ficam organizadas de forma limpa e compacta em um trilho único, e apenas **uma lâmina é aberta em destaque por vez** no palco principal.

### Pilares de Experiência
- **Menos ruído, mais foco:** Eliminação dos 28 badges, eliminação dos 7 parágrafos simultâneos e remoção dos 3 cards volumosos de vantagens.
- **Cabe em 1 tela no Desktop:** Hero compacto + barra de busca/filtros + split-view interativo cabem praticamente *above the fold* em monitores padrão (`1280x800` / `1440x900`).
- **Descoberta Instantânea:** Busca em tempo real por nome, sinônimo ou objetivo (ex.: digitar `"salário"`, `"aluguel"`, `"parcela"`, `"FII"`, `"IR"`, `"lucro"`, `"50/30/20"`) + filtros por categoria.
- **Mobile Sem Fricção:** Fim do banner que mandava abrir o menu `☰`. A busca, os filtros e a lista compacta das ferramentas ficam disponíveis diretamente na Home com acesso em 1 toque.
- **Zero Emojis na UI:** Apenas ícones SVG limpos (`stroke="currentColor"`) alinhados ao Design System.

---

## 3. Arquitetura Visual & Wireframes

### 3.1 Desktop (`> 900px`) — Split-View ("Palco Canivete")

```text
+------------------------------------------------------------------------------+
|  [Navbar Unificada: Logo CaniveteFinanceiro        Apoie | Tema | (Menu)]    |
+------------------------------------------------------------------------------+
|                                                                              |
|  CaniveteFinanceiro                                                          |
|  Ferramentas diretas para decisões financeiras.       [  Buscar...    /  ]   |
|                                                                              |
|  ( Todas 7 )  ( Investimentos 2 )  ( Orçamento 2 )  ( Crédito & Negócios 3 ) |
|                                                                              |
|  +------------------------------+  +--------------------------------------+  |
|  | 01  [ic] Juros Compostos   > |  |  INVESTIMENTOS               01 / 07 |  |
|  |------------------------------|  |                                      |  |
|  | 02  [ic] Reserva Emergência  |  |  Calculadora de Juros Compostos      |  |
|  |------------------------------|  |  Simule o poder dos aportes mensais  |  |
|  | 03  [ic] Imposto de Renda    |  |  e do tempo sobre seu patrimônio.    |  |
|  |------------------------------|  |                                      |  |
|  | 04  [ic] Fundos Imobiliários |  |  +--------------------------------+  |  |
|  |------------------------------|  |  |  [Mini-Preview Visual SVG/CSS] |  |  |
|  | 05  [ic] Financiamento Price |  |  |   Curva exponencial estilizada |  |  |
|  |------------------------------|  |  +--------------------------------+  |  |
|  | 06  [ic] Margem de Lucro     |  |                                      |  |
|  |------------------------------|  |  • Juros sobre juros e aportes       |  |
|  | 07  [ic] Regra 50/30/20      |  |  • Gráficos interativos + tabela     |  |
|  |                              |  |                                      |  |
|  |                              |  |  [ Abrir Calculadora -> ]   Enter    |  |
|  +------------------------------+  +--------------------------------------+  |
|                                                                              |
|   100% Gratuito  •  Cálculo local no navegador  •  Sem cadastro  •  Open     |
+------------------------------------------------------------------------------+
|  [Footer Unificado]                                                          |
+------------------------------------------------------------------------------+
```

### 3.2 Mobile (`<= 900px`) — Direto ao Ponto (1 Toque)

```text
+----------------------------------------+
| [Navbar: Logo         Tema | Menu ☰ ]  |
+----------------------------------------+
| Ferramentas diretas para               |
| decisões financeiras.                  |
|                                        |
| [ 🔍 Buscar calculadora...          ]  |
|                                        |
| (Todas) (Investir) (Orçamento) (Crédito| <-- scroll horizontal suave
|                                        |
| +------------------------------------+ |
| | [ic] Juros Compostos             > | |
| |      Aportes e curva exponencial   | |
| +------------------------------------+ |
| | [ic] Reserva de Emergência       > | |
| |      Meta por perfil profissional  | |
| +------------------------------------+ |
| | [ic] Imposto de Renda (IRRF)     > | |
| |      Retenção e deduções legais    | |
| +------------------------------------+ |
| ... (todas as 7 acessíveis em 1 toque) |
|                                        |
| 100% Gratuito • Local no navegador     |
+----------------------------------------+
```

> **Decisão Mobile:** No mobile (`<= 900px`), o painel de preview lateral (`.portal-stage`) é ocultado para evitar duplicação de cliques e excesso de altura. Cada item do trilho passa a exibir também sua micro-descrição de 1 linha (`tagline`), funcionando como link direto de 1 toque.

### 3.3 Escalabilidade Garantida (Pensado para 10, 20 ou 30+ Calculadoras)

A arquitetura foi desenhada explicitamente para **não degradar** conforme o catálogo do CaniveteFinanceiro crescer (incluindo os itens do `roadmap-backlog.md`: SAC vs. Price, CLT vs. PJ, CDB vs. LCI/LCA, FIRE e futuras ferramentas):

1. **Desktop — Workbench de Altura Contida (Sem "Muro Infinito"):**
   - O container `.portal-hub` mantém altura equilibrada (ex.: `clamp(430px, 60vh, 520px)`), de modo que o **Palco Protagonista** nunca fica deformado nem cercado por espaços vazios.
   - Com 7 ferramentas, todas cabem de forma confortável. Ao passar de 8–9 ferramentas, o trilho esquerdo (`.tool-rail-list`) ativa **rolagem vertical interna suave** (`overflow-y: auto`) com scrollbar discreta e **máscara de fade sutil** na base/topo indicando que há mais ferramentas abaixo.
   - A navegação por teclado (`↑` / `↓`) chama `scrollIntoView({ block: 'nearest', behavior: 'smooth' })`, acompanhando a seleção automaticamente mesmo em listas com 30 itens.
   - Um rodapé minimalista no próprio trilho exibe o contador dinâmico (`7 ferramentas` ou `2 de 15 filtradas`), mantendo clareza total sem poluir a tela.
2. **Mobile — Busca & Filtros Fixos (*Sticky*) + Densidade Compacta:**
   - A barra de busca e os filtros de categoria utilizam comportamento **sticky** no topo ao rolar listas maiores, permitindo filtrar ou buscar a qualquer momento sem precisar subir a página.
   - Os itens são renderizados como linhas compactas dentro de uma superfície unificada com divisores sutis (`~60px` por item), em vez de cards altos espaçados — mantendo o scroll curto e agradável mesmo com 15+ ferramentas.
3. **Numeração, Contadores e Categorias 100% Dinâmicos:**
   - Zero contadores hardcoded: tanto a numeração (`01 / 07`, `01 / 15`...) quanto as contagens nos pills de categoria (`Todas`, `Investimentos`, `Orçamento`, `Crédito & Negócios`) são derivadas automaticamente de `PORTAL_TOOLS` em `src/data/portalTools.ts`.
   - As categorias são declarativas (`PORTAL_CATEGORIES`) e a faixa de filtros suporta scroll horizontal suave, permitindo adicionar ou desdobrar novas categorias no futuro (ex.: separar *Crédito* e *Negócios*) sem quebrar o layout.
4. **Manutenção em 2 Passos para Novas Calculadoras:**
   - Para adicionar a 8ª, 9ª ou 20ª calculadora na Home, basta: (1) registrar 1 objeto em `src/data/portalTools.ts` e (2) adicionar 1 bloco `<a>` enxuto em `index.html` (garantindo rastreamento estático pelo Googlebot).
   - O [`03-guia-criacao-novas-features.md`](../03-guia-criacao-novas-features.md) será atualizado junto com a implementação para refletir esse novo padrão.

---

## 4. Catálogo Estruturado & Taxonomia (`src/data/portalTools.ts`)

Fonte única de verdade em TypeScript estrito (`PortalTool[]`):

| # | ID / Rota | Nome Curto | Categoria | Tagline (1 linha) | Mini-Preview Visual (SVG/CSS) | Palavras-Chave de Busca |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `juros-compostos` (`./juros-compostos/`) | **Juros Compostos** | `investimentos` | Projeção patrimonial com aportes mensais e tempo | Curva exponencial estilizada com área verde-lima e marcador de patrimônio | juros, compostos, investir, aporte, rendimento, patrimonio, selic, cdi, tesouro |
| `02` | `reserva-emergencia` (`./reserva-emergencia/`) | **Reserva de Emergência** | `orcamento` | Meta ideal de proteção (3, 6 ou 12 meses) | Medidor de cobertura em 3 faixas (CLT / Servidor / Autônomo) | reserva, emergencia, seguranca, clt, mei, autonomo, servidor, custo fixo, poupanca |
| `03` | `imposto-de-renda` (`./imposto-de-renda/`) | **Imposto de Renda** | `credito-negocios` | Cálculo de IRRF, INSS e deduções legais | Barras de faixas progressivas (Isento -> 27,5%) com alíquota efetiva | imposto, renda, irrf, irpf, inss, salario, desconto, receita, dependente, deducao |
| `04` | `fundos-imobiliarios` (`./fundos-imobiliarios/`) | **Fundos Imobiliários** | `investimentos` | Efeito bola de neve e Magic Number em FIIs | Colunas crescentes de dividendos reinvestidos com destaque do ponto Magic Number | fii, fiis, fundos, imobiliarios, dividendos, cotas, renda passiva, bola de neve, magic number |
| `05` | `financiamento` (`./financiamento/`) | **Financiamento Price** | `credito-negocios` | Prestações fixas, juros reais e amortização | Linha do tempo de parcelas fixas (Juros decrescentes + Amortização crescente) | financiamento, parcela, prestacao, price, banco central, veiculo, imovel, emprestimo, cdc, taxa |
| `06` | `margem-de-lucro` (`./margem-de-lucro/`) | **Margem de Lucro** | `credito-negocios` | Formação de preço de venda e Markup | Barra de composição Preço = Custo + Lucro + indicador de Markup | margem, lucro, markup, preco, venda, custo, precificacao, loja, negocio, produto |
| `07` | `regra-50-30-20` (`./regra-50-30-20/`) | **Regra 50/30/20** | `orcamento` | Divisão do salário, lista de gastos e PDF | Barra segmentada proporcional 50% (Fixos) / 30% (Variáveis) / 20% (Investir) | 50, 30, 20, 50/30/20, orcamento, salario, gastos, despesas, pdf, dividas, planejamento |

### Categorias de Filtro
1. `todas` — **Todas** (exibe contador dinâmico)
2. `investimentos` — **Investimentos** (`Juros Compostos`, `Fundos Imobiliários`)
3. `orcamento` — **Orçamento** (`Reserva de Emergência`, `Regra 50/30/20`)
4. `credito-negocios` — **Crédito & Negócios** (`Imposto de Renda`, `Financiamento Price`, `Margem de Lucro`)

---

## 5. Interações, Atalhos & Comportamento (`src/portalMain.ts`)

### 5.1 Busca Instantânea (Normalizada)
- Ignora acentuação e caixa alta/baixa (`String.prototype.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()`).
- Filtra simultaneamente por `title`, `tagline`, `description`, `categoryLabel` e `keywords`.
- Ao filtrar, se a ferramenta ativa no palco ficar oculta, seleciona automaticamente o primeiro item visível.
- Se nenhum resultado for encontrado, exibe um estado vazio limpo com botão **"Limpar filtros"** e sugere redefinir a busca.
- Botão `X` discreto dentro do campo de busca aparece quando há texto digitado.

### 5.2 Navegação por Teclado (Power User / Acessibilidade)
- Tecla **`/`** (quando o foco não estiver em um input): foca automaticamente a barra de busca.
- Tecla **`Escape`**: limpa a busca (se preenchida) ou remove o foco do input.
- Teclas **`ArrowDown` / `ArrowUp`** (no desktop): alternam a ferramenta selecionada no Palco Interativo de forma circular entre os itens visíveis.
- Tecla **`Enter`** (quando navegando no trilho ou com 1 único resultado na busca): navega diretamente para a calculadora ativa.

### 5.3 Troca de Palco Interativo (Desktop)
- **Hover (`mouseenter`)** ou **Foco (`focus`)** em qualquer item da lista à esquerda atualiza o Palco à direita de forma imediata e fluida.
- **Clique (`click`)** no item da lista navega diretamente para o `href` da calculadora (sem exigir dois cliques).
- **Transição GSAP sutil:** Ao trocar o conteúdo do palco, anima opacidade e deslocamento suave (`y: 6 -> 0`, `duration: 0.22s`, `ease: 'power2.out'`), respeitando integralmente `prefers-reduced-motion`.

---

## 6. Requisitos de SEO, Acessibilidade & Performance

1. **Indexabilidade 100% Estática (Google Search Console):**
   - Todos os 7 itens da lista (`.tool-rail-item`) são renderizados estaticamente no HTML de `index.html` como links semânticos reais `<a href="./juros-compostos/">`, `<a href="./reserva-emergencia/">`, etc., garantindo que o Googlebot rastreie todas as rotas sem depender de JS.
   - O palco inicial já vem pré-populado no HTML com a ferramenta `01` (**Calculadora de Juros Compostos**) para evitar CLS (*Cumulative Layout Shift*) e flash vazio no primeiro render.
2. **Hierarquia Semântica:**
   - Exatamente **1 `<h1>`** no Hero compacto.
   - `<h2>` no título da ferramenta em destaque no palco e `aria-live="polite"` para anunciar mudanças assistivas quando apropriado.
   - `<input type="search" aria-label="Buscar calculadora financeira">`.
   - Filtros de categoria com `role="tablist"` / `aria-pressed`.
3. **Tokens & Temas:**
   - 100% aderente às variáveis de `src/styles/tokens.css` (`--green`, `--lime`, `--ink`, `--muted`, `--bg`, `--card-bg`, `--line`).
   - Contraste WCAG AA garantido no Light Mode e no Dark Mode (incluindo os mini-previews SVG/CSS).
4. **Zero Dependências Extras:**
   - Mantém o stack puro (HTML + CSS + TypeScript + GSAP já instalado).

---

## 7. Plano de Implementação (Checklist de Arquivos)

1. **Criar [`src/data/portalTools.ts`](../../src/data/portalTools.ts):**
   - Definir interfaces `PortalToolCategory`, `PortalTool` e o catálogo completo das 7 calculadoras + geradores de markup SVG puro para cada mini-preview visual.
2. **Refatorar [`index.html`](../../index.html):**
   - Preservar integralmente o `<head>` (SEO, Canonical, Open Graph, Twitter Cards, Schema.org, Google Verification).
   - Substituir o Hero largo + `.mobile-portal-banner` + `.portal-grid` (7 cards grandes) + `.portal-features-section` (3 cards) pela nova estrutura:
     - Hero compacto + Barra de Busca Integrada
     - Filtros de Categoria (Pills)
     - Split-View (`.portal-hub`: `.tool-rail` estático com os 7 links reais + `.portal-stage` protagonista)
     - Barra discreta de confiança (`.portal-trust-strip`)
3. **Refatorar [`src/portalMain.ts`](../../src/portalMain.ts):**
   - Implementar busca normalizada, filtro por categoria, atualização reativa do Palco Interativo (`.portal-stage`), atalhos de teclado (`/`, `Esc`, `↑`, `↓`, `Enter`) e animações GSAP suaves respeitando `prefers-reduced-motion`.
4. **Atualizar [`src/styles/components.css`](../../src/styles/components.css) e [`src/styles/responsive.css`](../../src/styles/responsive.css):**
   - Substituir estilos antigos exclusivos da Home (`.portal-grid`, `.tool-card`, `.mobile-portal-banner`, `.portal-features-grid`) pelos novos estilos da arquitetura `.portal-hub`, `.portal-command-bar`, `.tool-rail`, `.portal-stage`, `.stage-preview` e `.portal-trust-strip` (Light & Dark Mode).
   - Garantir responsividade impecável nos breakpoints `<= 900px`, `<= 768px` e `<= 480px`.
5. **Verificação & Qualidade:**
   - Executar `npm run build` (`tsc && vite build`) com zero erros.
   - Validar layout Desktop (Light/Dark), Mobile (Light/Dark), busca, filtros, navegação por teclado e todos os 7 links.
   - Atualizar [`ai-sdd/features/04-portal-e-navegacao.md`](./04-portal-e-navegacao.md) e o Passo 8 de [`ai-sdd/03-guia-criacao-novas-features.md`](../03-guia-criacao-novas-features.md) após a implementação para manter a documentação viva sincronizada.
