# Backlog Priorizado de Ideias & Evoluções — CaniveteFinanceiro

> **Objetivo:** Centralizar e priorizar as próximas evoluções de **experiência visual (UX/UI)**, plataforma e novas calculadoras do **CaniveteFinanceiro**, respeitando os princípios do projeto (100% estático no GitHub Pages, zero backend, privacidade local no navegador, SEO técnico forte e Design System unificado).  
> **Complementa:** [`roadmap-backlog.md`](./roadmap-backlog.md) (especificações iniciais do roadmap original).

---

## Matriz Rápida de Prioridades

| Prioridade | # | Feature | Categoria | Esforço | Impacto |
| :--- | :---: | :--- | :--- | :---: | :---: |
| **P0 — Concluído** | 1 | ~~Padronização da Exportação em PDF (A4 Executivo)~~ *(Concluído)* | Plataforma | Médio | Muito Alto |
| **P0 — Concluído** | 2 | ~~Link Compartilhável da Simulação (Query Params)~~ *(Concluído)* | Plataforma | Baixo/Médio | Muito Alto |
| **P1 — Alta (UX/UI)** | 3 | ~~Palco Interativo da Home "Vivo" (Mini-Previews Animados + Spotlight)~~ *(Concluído)* | Design & UX | Baixo | Muito Alto (Visual) |
| **P1 — Alta (UX/UI)** | 4 | ~~Transição Circular no Dark/Light Mode + Textura Dot-Grid Editorial~~ *(Concluído)* | Design & UX | Baixo | Muito Alto (Visual) |
| **P1 — Alta (UX/UI)** | 5 | ~~Micro-Interações de Marca (Logo "Canivete" Viva + Acabamento Tátil)~~ *(Concluído)* | Design & UX | Baixo | Alto (Identidade) |
| **P1 — Alta (UX/UI)** | 6 | ~~Sliders Táteis com Cálculo "Ao Vivo" (Live Feedback)~~ *(Concluído)* | Design & UX | Médio | Muito Alto (Uso) |
| **P1 — Alta (UX/UI)** | 7 | ~~Command Palette Global (`Ctrl+K` / `⌘K`) em Todas as Páginas~~ *(Concluído)* | Design & UX | Médio | Muito Alto (App Feel) |
| **P1 — Alta (UX/UI)** | 8 | ~~Card Resumo em PNG para WhatsApp / Stories (Canvas Local)~~ *(Concluído)* | Design & UX | Médio | Muito Alto (Viral) |
| **P1 — Alta (UX/UI)** | 9 | ~~Modo "Comparar Cenário A vs. B" com Delta Visual ao Vivo~~ *(Concluído)* | Design & UX | Médio | Muito Alto (Decisão) |
| **P1 — Institucional** | 10 | ~~Política de Privacidade & Termos de Uso (Links Ultraminimalistas)~~ *(Concluído)* | Plataforma / Legal | Baixo | Alto (Confiança & SEO) |
| **P2 — Expansão** | 11 | Comparador CLT vs. PJ | Nova Calculadora | Alto | Muito Alto (SEO) |
| **P2 — Expansão** | 12 | Comparador Renda Fixa (CDB vs. LCI/LCA) | Nova Calculadora | Baixo | Alto (SEO) |
| **P2 — Expansão** | 13 | Amortização Extraordinária & SAC vs. Price | Evolução | Médio | Alto |
| **P2 — Expansão** | 14 | Quitação de Dívidas (Avalanche vs. Bola de Neve) | Nova Calculadora | Médio | Alto |
| **P2 — Expansão** | 15 | Alugar vs. Financiar Imóvel | Nova Calculadora | Médio | Alto (Viral) |
| **P2 — Expansão** | 16 | Favoritos & Recentes na Home (`localStorage`) | Plataforma | Baixo | Médio |
| **P3 — Concluído** | 17 | ~~Independência Financeira — FIRE (Regra dos 4%)~~ *(Concluído)* | Nova Calculadora | Médio | Muito Alto (SEO & Viral) |
| **P3 — Futuro** | 18 | Divisão Proporcional de Contas (Casal / República) | Nova Calculadora | Baixo | Médio (Diferencial) |
| **P3 — Futuro** | 19 | Férias, 13º Salário & Rescisão CLT | Nova Calculadora | Médio/Alto | Muito Alto (SEO) |
| **P3 — Futuro** | 20 | Custo em Tempo de Vida ("Vale a Pena Comprar?") | Nova Calculadora | Baixo | Médio (Viral) |

---

## P0 — Concluídos (Fundação de Plataforma)

### 1. Padronização da Exportação em PDF Executivo em Todas as Calculadoras *(Concluído)*
- **Status Atual:** Implementado e padronizado em todas as 7 calculadoras via [`src/utils/pdfExport.ts`](../src/utils/pdfExport.ts) e [`features/11-exportacao-pdf-unificada.md`](./features/11-exportacao-pdf-unificada.md).
- **Escopo Entregue:**
  - Utilitário reutilizável `src/utils/pdfExport.ts` com cabeçalho executivo A4 (data/hora e resumo dos parâmetros), rodapé institucional e snapshots PNG em modo claro dos gráficos Chart.js.
  - Botão `#btn-export-pdf` integrado nas 7 calculadoras + suporte a `Ctrl+P` / `Cmd+P` e folha `@media print` unificada.

---

### 2. Link Compartilhável da Simulação (via Query Params na URL) *(Concluído)*
- **Status Atual:** Implementado e padronizado em todas as 7 calculadoras via [`src/utils/shareUrl.ts`](../src/utils/shareUrl.ts) e [`features/12-link-compartilhavel.md`](./features/12-link-compartilhavel.md).
- **Escopo Entregue:**
  - Serialização limpa via `URLSearchParams` em `src/utils/shareUrl.ts` (100% client-side, zero backend), botão `#btn-share-link` com feedback visual + toast discreto, hidratação automática na abertura e limpeza da URL ao resetar.
  - Preserva `<link rel="canonical">` limpa para SEO no Google Search Console.

---

## P1 — Alta Prioridade (Design, UX & Acabamento Visual)

> **Foco Estratégico Atual:** A base matemática de 7 calculadoras já está sólida e funcional. Esta onda prioriza o **"fator uau" visual e tátil** — como o usuário sente e interage com a plataforma — mantendo leveza, zero poluição visual e respeito total a `prefers-reduced-motion`.

### 3. Palco Interativo da Home "Vivo" (Mini-Previews Animados + Spotlight Sutil) *(Concluído)*
- **Status Atual:** Implementado em [`src/portalMain.ts`](../src/portalMain.ts), [`src/data/portalTools.ts`](../src/data/portalTools.ts), [`index.html`](../index.html) e [`src/styles/components.css`](../src/styles/components.css).
- **Onde atua:** Home (`index.html`, `src/portalMain.ts`, `src/data/portalTools.ts`, `src/styles/components.css`).
- **Proposta:**
  - Animar os 7 mini-previews SVG/CSS via GSAP sempre que o usuário alternar de calculadora no trilho:
    - **Juros Compostos:** curva exponencial desenhada suavemente (`stroke-dashoffset`) + pulso discreto no ponto final;
    - **FIIs / IRRF / Price:** barras subindo em cascata (*stagger* fluido de `0,25s`);
    - **Reserva / 50/30/20 / Margem de Lucro:** segmentos e faixas expandindo proporcionalmente da esquerda para a direita.
  - Adicionar um **brilho radial sutil (Spotlight)** que acompanha suavemente a posição do cursor sobre o card protagonista `.portal-stage` (inspiração Linear/Vercel, usando variáveis CSS `--mx`/`--my` e opacidade ultradiscreta em verde-lima).
- **Cuidados Técnicos:** Respeitar `prefers-reduced-motion` e desabilitar tracking de mouse em telas touch (`@media (hover: hover)`).

---

### 4. Transição Circular no Dark/Light Mode (View Transitions API) + Textura Editorial Dot-Grid *(Concluído)*
- **Status Atual:** Implementado globalmente em [`src/utils/navbar.ts`](../src/utils/navbar.ts), [`src/styles/base.css`](../src/styles/base.css) e [`src/styles/components.css`](../src/styles/components.css) (oculto em `@media print`).
- **Onde atua:** Global (`src/utils/navbar.ts`, `src/styles/base.css`, `src/styles/components.css`).
- **Proposta:**
  - **Troca de Tema Circular:** Ao clicar no alternador de Lua/Sol, utilizar `document.startViewTransition()` com `clip-path: circle(...)` partindo exatamente das coordenadas do botão clicado para revelar o novo tema em onda circular fluida (com fallback instantâneo em navegadores sem suporte ou quando `prefers-reduced-motion` estiver ativo).
  - **Fundo Editorial Dot-Grid:** Aplicar uma malha de pontinhos arquitetônicos ultra-sutil no topo da página com máscara radial suave (evocando papel milimetrado financeiro moderno), trazendo profundidade sem poluir o fundo.

---

### 5. Micro-Interações de Marca (Logo "Canivete" Viva + Acabamento Tátil) *(Concluído)*
- **Status Atual:** Implementado globalmente em [`src/styles/components.css`](../src/styles/components.css) com respeito integral a `prefers-reduced-motion` e exclusão em `@media print`.
- **Onde atua:** Global (`src/styles/components.css`).
- **Proposta:**
  - **Logo Viva:** No hover da marca `CaniveteFinanceiro` na navbar, as duas lâminas inclinadas do ícone (`.logo-icon::before` e `::after`) fazem uma micro-abertura elegante em ângulo, reforçando visualmente o conceito de *canivete*.
  - **Acabamento Tátil em KPIs e Botões:** Micro-reflexo sutil ao passar o mouse nos cards protagonistas (`.kpi-final` / `.balance-card`), feedback de clique físico (`active: scale(0.985)`) e alinhamento tabular firme nos números.

---

### 6. Sliders Táteis com Cálculo "Ao Vivo" (Live Feedback) *(Concluído)*
- **Status Atual:** Implementado via utilitário compartilhado [`src/utils/tactileSlider.ts`](../src/utils/tactileSlider.ts), estilização Light/Dark em [`src/styles/components.css`](../src/styles/components.css), modo `instant` nos ChartManagers (zero flickering a 60fps) e integração nas 5 calculadoras alvo (`juros-compostos`, `reserva-emergencia`, `fundos-imobiliarios`, `financiamento`, `margem-de-lucro`).
- **Onde atua:** Calculadoras principais (`juros-compostos`, `margem-de-lucro`, `financiamento`, `fundos-imobiliarios`, `reserva-emergencia`).
- **Proposta:**
  - Adicionar controles deslizantes (`<input type="range">`) estilizados com a paleta verde floresta/lima integrados aos campos de maior experimentação (ex.: *Taxa de juros* e *Prazo* em Juros Compostos; *Margem %* em Margem de Lucro; *Prazo* em FIIs/Financiamento).
  - Sincronização bidirecional instantânea entre o campo digitado e o slider, recalculando KPIs e atualizando gráficos **ao vivo** enquanto o usuário arrasta (com `requestAnimationFrame` / debounce leve para manter 60fps suaves sem flickering no Chart.js).

---

### 7. Command Palette Global (`Ctrl+K` / `⌘K`) em Todas as Páginas *(Concluído)*
- **Status Atual:** Implementado globalmente em [`src/utils/commandPalette.ts`](../src/utils/commandPalette.ts), [`src/partials/navbar.html`](../src/partials/navbar.html), [`src/utils/navbar.ts`](../src/utils/navbar.ts) e [`src/styles/components.css`](../src/styles/components.css), com glassmorphism em Light/Dark Mode, busca sem acentos por sinônimos, navegação 100% por teclado (`Ctrl+K`/`⌘K`, `↑`/`↓`, `Enter`, `Esc`) e ações rápidas contextuais.
- **Onde atua:** Global (`src/partials/navbar.html`, novo `src/utils/commandPalette.ts`, `src/styles/components.css`).
- **Proposta:**
  - Botão discreto de busca/atalho `⌘K` na navbar + atalho global `Ctrl+K` / `⌘K` abrindo um modal translúcido (glassmorphism) em qualquer página do site.
  - Permite em segundos, sem tirar as mãos do teclado:
    - Navegar para qualquer uma das calculadoras (reaproveitando `PORTAL_TOOLS` de `src/data/portalTools.ts` com busca sem acentos e sinônimos);
    - Executar ações rápidas na página atual (**Exportar PDF**, **Compartilhar Link**, **Alternar Dark/Light Mode**, **Apoiar o Projeto**).

---

### 8. Card Resumo em PNG para WhatsApp / Stories (Canvas Local) *(Concluído)*
- **Status Atual:** Implementado via utilitário 100% client-side [`src/utils/shareCardImage.ts`](../src/utils/shareCardImage.ts), estilização em [`src/styles/components.css`](../src/styles/components.css), botão `#btn-share-card` nas 7 calculadoras e ação rápida na Command Palette (`Ctrl+K`), gerando cartões em alta resolução **WhatsApp / Feed (1080×1080)** e **Stories / Status (1080×1920)** com download PNG, cópia direta para a área de transferência e Web Share nativo no mobile.
- **Onde atua:** Utilitário compartilhado (`src/utils/shareCardImage.ts`) integrado às calculadoras.
- **Proposta:**
  - Complementando o PDF A4 (relatório formal) e o Link Compartilhável, oferecer a opção **"Baixar Imagem Resumo"** que desenha na hora — **100% em `<canvas>` local no navegador (zero backend)** — um cartão visual elegante (estilo Nubank / Wrapped) com fundo verde floresta + detalhes em lima, KPI principal em destaque, 2–3 métricas-chave e assinatura discreta `CaniveteFinanceiro`.
  - Formatos otimizados para compartilhamento instantâneo no WhatsApp, Instagram Stories ou X/LinkedIn.

---

### 9. Modo "Comparar Cenário A vs. B" com Delta Visual ao Vivo *(Concluído)*
- **Status Atual:** Implementado via utilitário reutilizável [`src/utils/scenarioCompare.ts`](../src/utils/scenarioCompare.ts), estilização Light/Dark em [`src/styles/components.css`](../src/styles/components.css), integração nos 3 simuladores de projeção (`juros-compostos`, `financiamento`, `fundos-imobiliarios`) e atalho contextual na Command Palette (`Ctrl+K`). Exibe deltas numéricos e percentuais em tempo real (60fps com sliders) e polaridade semântica inteligente (ex.: menos juros no Financiamento = verde positivo).
- **Pacote Complementar de Polimento Visual Global *(Concluído)*:** Documentado em [`features/13-evolucao-ux-ui-onda-p1.md`](./features/13-evolucao-ux-ui-onda-p1.md) — inclui menu compacto `Compartilhar / Exportar ▾`, chips de *Exemplos Rápidos* em 1 clique, breadcrumb nas 7 subpáginas, navbar sticky translúcida, sufixos sem quebra de linha, KPI cards uniformes e scroll fade lateral em tabelas mobile (`src/utils/uiPolish.ts`).
- **Onde atua:** Simuladores de projeção (`juros-compostos`, `financiamento`, `fundos-imobiliarios`).
- **Proposta:**
  - Botão discreto **"Fixar Cenário A"** que congela os KPIs atuais em memória local como referência e libera o usuário para alterar aportes, taxa ou prazo no **Cenário B**.
  - Exibe badges visuais de diferença ao vivo diretamente nos cards de resultado (ex.: `+ R$ 24.500,00 (+28%)` em verde-lima ou `- 18 meses no prazo`), tornando comparações de decisão imediatas e muito mais visuais.

---

### 10. Política de Privacidade & Termos de Uso (Links Ultraminimalistas) *(Concluído)*
- **Status Atual:** Implementado em [`privacidade/index.html`](../privacidade/index.html), [`termos/index.html`](../termos/index.html), [`src/legalMain.ts`](../src/legalMain.ts), [`src/partials/footer.html`](../src/partials/footer.html) (removendo também o antigo link "Conheça o Saldo"), [`vite.config.ts`](../vite.config.ts), [`public/sitemap.xml`](../public/sitemap.xml), [`src/utils/commandPalette.ts`](../src/utils/commandPalette.ts) e [`src/styles/components.css`](../src/styles/components.css).
- **Prioridade:** Próximo item (`P1 — Institucional / Confiança`)
- **Onde atua:** Rodapé global ([`src/partials/footer.html`](../src/partials/footer.html)), duas novas páginas estáticas leves (`privacidade/index.html` e `termos/index.html`), `vite.config.ts`, `public/sitemap.xml` e `src/styles/components.css`.
- **Diretriz Visual (Extremamente Minimalista):**
  - Como não é um elemento central da experiência do produto, o acesso deve ser **quase invisível no dia a dia** — presente apenas para transparência, credibilidade e conformidade básica.
  - **Posicionamento:** exclusivamente no rodapé (`src/partials/footer.html`), como micro-links discretos (`Privacidade · Termos`) em fonte reduzida (`11.5px`–`12px`), cor `var(--muted)` e opacidade suave (`~0.65`, realçando apenas no hover), sem ícones chamativos e sem competir com o link do Saldo ou do autor.
  - **Restrições explícitas:** **não** colocar na navbar, **não** adicionar no trilho de ferramentas da Home, **não** exibir banners de cookies (o site não utiliza cookies de rastreamento) e manter oculto em `@media print`.
  - Opcionalmente pesquisável via Command Palette (`Ctrl+K`) para quem procurar por *"privacidade"* ou *"termos"*.
- **Arquitetura das Páginas (`/privacidade/` e `/termos/`):**
  - Duas páginas HTML estáticas dedicadas com URL própria (ideal para compartilhamento, validação em buscadores e GitHub Pages via `{{root}}/privacidade/` e `{{root}}/termos/`).
  - Reutilizam `<include-navbar />`, `<include-footer />`, Light/Dark Mode e tipografia editorial limpa em container de leitura estreito (`max-width: 760px`), sem carregar Chart.js ou GSAP.
- **Conteúdo — Política de Privacidade (`/privacidade/`):**
  1. **Processamento 100% Local (Zero-Knowledge):** esclarece que todos os dados financeiros informados (salários, aportes, custos, dívidas, patrimônio) são calculados estritamente no navegador do visitante e **nunca trafegam nem são armazenados em servidores**.
  2. **Zero Cadastro, Zero Anúncios e Zero Cookies de Rastreamento:** não há login, coleta de dados pessoais (nome, e-mail, CPF) ou trackers publicitários.
  3. **Uso Mínimo de `localStorage`:** transparência sobre o armazenamento estritamente funcional no dispositivo (preferência de tema Claro/Escuro em `canivete-financeiro-theme`).
  4. **Links Compartilháveis (Query Params):** aviso claro de que, ao usar voluntariamente o recurso *"Copiar Link"*, os parâmetros da simulação ficam contidos na URL compartilhada sob responsabilidade do próprio usuário.
  5. **Exportações Locais (PDF A4 e Imagem PNG):** confirma que a impressão em PDF e a geração de imagem via `<canvas>` ocorrem integralmente no dispositivo local.
  6. **Hospedagem, Serviços de Terceiros e Contato:** menção objetiva à infraestrutura estática (GitHub Pages), fontes web (Google Fonts), links externos opcionais (GitHub / Saldo / apoio voluntário via Pix), canal de contato para dúvidas e data da última atualização.
- **Conteúdo — Termos de Uso (`/termos/`):**
  1. **Caráter Educacional e Informativo:** define que as calculadoras são ferramentas de apoio didático e estimativa — **não substituem aconselhamento financeiro, contábil, tributário ou jurídico** nem representam recomendação de investimentos.
  2. **Precisão e Mudanças Legais/Econômicas:** esclarece que alíquotas, tabelas progressivas (INSS/IRRF), taxas de mercado e arredondamentos podem variar ou sofrer alterações oficiais; cabe ao usuário validar valores com contador ou instituição financeira antes de decisões definitivas.
  3. **Gratuidade e Disponibilidade ("Como Está"):** serviço gratuito, de código aberto e sem garantia de disponibilidade ininterrupta; contribuições via Pix são estritamente voluntárias e não criam vínculo contratual.
  4. **Propriedade Intelectual & Licença:** referência ao código-fonte público no GitHub (`CaniveteFinanceiro`) e uso permitido.
  5. **Alterações nos Termos:** aviso conciso de que o documento pode ser atualizado periodicamente, exibindo sempre a data de vigência no topo.
- **Critérios de Aceite:**
  - Micro-links `Privacidade · Termos` ultradiscretos no rodapé em todas as páginas (desktop e mobile sem quebrar o equilíbrio do footer).
  - Páginas `/privacidade/` e `/termos/` legíveis em Light/Dark Mode, responsivas, com `<link rel="canonical">` correta, adicionadas ao `vite.config.ts` e `public/sitemap.xml`, e build (`npm run build`) passando com zero erros.

---

## P2 — Expansão Estratégica de Calculadoras (SEO & Utilidade)

### 11. Comparador Salarial: CLT vs. PJ
- **Categoria na Home:** `Crédito & Negócios`
- **Proposta:** Descobrir quanto um profissional precisa faturar como PJ para empatar (ou superar) o ganho líquido real da CLT — e vice-versa.
- **Inputs Principais:** Salário bruto CLT, benefícios (VR/VA, plano de saúde, PLR, VT), provisão de 13º, férias + 1/3 e FGTS; no lado PJ: faturamento mensal, alíquota Simples Nacional (Anexo III / V ou Fator R), contador e pró-labore/INSS.
- **Outputs & Gráficos:** Ganho líquido mensal e anualizado lado a lado, gráfico de barras comparando *Líquido no bolso vs. Impostos vs. Benefícios* e ponto de equivalência salarial.
- **Potencial:** Uma das palavras-chave financeiras mais buscadas no Brasil, fortemente alinhada ao público da plataforma.

---

### 12. Comparador de Renda Fixa: CDB vs. LCI/LCA vs. Tesouro Selic
- **Categoria na Home:** `Investimentos`
- **Proposta:** Comparar aplicações tributadas (com tabela regressiva de IR: 22,5% a 15%) contra títulos isentos (LCI, LCA, CRI, CRA).
- **Inputs Principais:** Valor aplicado, prazo (dias/meses), taxa CDI/Selic anual, % do CDI do CDB e % do CDI da LCI/LCA.
- **Outputs & Gráficos:** Rendimento líquido final de cada opção, imposto retido, diferença em reais e **taxa de equivalência** (ex.: *"Para vencer este CDB de 110% do CDI, a LCI precisa pagar pelo menos 90,75% do CDI"*).
- **Potencial:** Implementação rápida, altíssima utilidade prática e ótimo ranqueamento orgânico.

---

### 13. Evolução do Financiamento: Amortização Extraordinária + SAC vs. Price
- **Categoria na Home:** Evolução de `/financiamento/` (ou nova aba/modo dentro do simulador).
- **Proposta:**
  1. Comparar **Tabela SAC** (parcelas decrescentes) versus **Tabela Price** (parcelas fixas) lado a lado.
  2. Simular **amortização extraordinária** (ex.: usar FGTS ou 13º) comparando economia de juros ao **reduzir o prazo** vs. **reduzir o valor da parcela**.
- **Outputs & Gráficos:** Economia total em juros, meses eliminados do contrato e curva comparativa do saldo devedor.

---

### 14. Quitação de Dívidas: Método Avalanche vs. Bola de Neve
- **Categoria na Home:** `Orçamento`
- **Proposta:** Permitir que o usuário cadastre de 2 a 6 dívidas (nome, saldo devedor, taxa de juros mensal e parcela mínima) + valor extra disponível por mês para aceleração.
- **Outputs & Gráficos:** Compara a ordem ideal de quitação pelo método **Avalanche** (menor custo total em juros) versus **Bola de Neve** (primeiras dívidas quitadas mais rápido para ganho psicológico), com cronograma mês a mês.
- **Sinergia:** Conversa diretamente com os 20% de *"Investir ou Reduzir Dívidas"* da Regra 50/30/20.

---

### 15. Alugar vs. Financiar Imóvel
- **Categoria na Home:** `Crédito & Negócios` (ou `Investimentos`)
- **Proposta:** Responder matematicamente se compensa mais comprar financiado ou morar de aluguel investindo a entrada e a diferença mensal.
- **Inputs Principais:** Valor do imóvel, entrada, taxa de financiamento, prazo, valor do aluguel mensal, rendimento líquido esperado dos investimentos, reajuste anual do aluguel e valorização estimada do imóvel.
- **Outputs & Gráficos:** Curva de evolução patrimonial dos dois cenários ao longo de 10, 20 e 30 anos + ponto de cruzamento (*break-even*).

---

### 16. Favoritos & Usadas Recentemente na Home (`localStorage`)
- **Categoria:** Plataforma (`index.html` + `src/portalMain.ts`)
- **Proposta:** Conforme o catálogo passar de 10+ ferramentas, permitir marcar calculadoras favoritas (ícone discreto de estrela/pin) ou exibir um filtro rápido **"Recentes"** no Command Hub, tudo salvo estritamente no `localStorage` do usuário.
- **Benefício:** Torna a Home ainda mais rápida para quem volta toda semana para usar as mesmas 2 ou 3 calculadoras.

---

### 16-B. Base Diária de FIIs (IFIX) & Autocomplete no Simulador de FIIs *(Concluído)*
- **Status Atual:** Implementado em [`scripts/update-fiis-data.mjs`](../scripts/update-fiis-data.mjs), [`.github/workflows/update-fiis-data.yml`](../.github/workflows/update-fiis-data.yml), [`public/data/fiis.json`](../public/data/fiis.json), [`src/services/fiiCatalogService.ts`](../src/services/fiiCatalogService.ts), [`src/fiiMain.ts`](../src/fiiMain.ts) e documentado em [`features/15-base-diaria-fiis-ifix.md`](./features/15-base-diaria-fiis-ifix.md).
- **Categoria:** Evolução de `/fundos-imobiliarios/`
- **Proposta:** Gerar e atualizar automaticamente todos os dias úteis após o fechamento da B3 (via GitHub Actions, custo R$ 0) um arquivo estático `public/data/fiis.json` com cotação e Dividend Yield 12 meses dos principais FIIs líquidos da B3, alimentando um combobox com busca instantânea por ticker/nome/segmento e autopreenchimento editável no simulador.

---

## P3 — Próxima Onda (Cauda Longa & Ferramentas Virais)

### 17. Independência Financeira & Regra dos 4% (FIRE) *(Concluído)*
- **Status Atual:** Implementado em [`independencia-financeira/index.html`](../independencia-financeira/index.html), [`src/services/fireCalculator.ts`](../src/services/fireCalculator.ts), [`src/charts/fireChartManager.ts`](../src/charts/fireChartManager.ts), [`src/fireMain.ts`](../src/fireMain.ts) e documentado em [`features/14-independencia-financeira-fire.md`](./features/14-independencia-financeira-fire.md).
- **Categoria na Home:** `Investimentos` • **Rota:** `/independencia-financeira/`
- **Proposta:** Simulador completo de **Independência Financeira (FIRE — Financial Independence, Retire Early)** baseado no *Trinity Study* (Regra dos 4%) com taxa segura de retirada (SWR) totalmente configurável e cálculos em **valores reais** (poder de compra de hoje, já descontada a inflação).
- **Inputs Principais (com Sliders Táteis 60fps):**
  - **Custo de Vida Mensal Desejado (R\$/mês):** quanto o usuário precisa de renda passiva mensal para cobrir todas as despesas com tranquilidade.
  - **Patrimônio Investido Atual (R\$):** capital que já rende hoje (opcional, padrão R\$ 0).
  - **Aporte Mensal (R\$/mês):** quanto consegue investir regularmente todo mês (slider tátil dinâmico).
  - **Rentabilidade Real Anual (% a.a. acima da inflação):** retorno líquido real estimado da carteira (slider `2%` a `14% a.a.`, ex.: `6% a.a.`).
  - **Taxa Segura de Retirada — SWR (% a.a.):** percentual anual sacado do patrimônio na aposentadoria (slider `2,5%` a `6% a.a.`, padrão `4,0%` = multiplicador `25×` o custo anual).
- **Outputs, Gráficos & Tabelas:**
  - **4 KPI Cards:** *Número FIRE (Meta Patrimonial)*, *Tempo até a Independência* (anos/meses + ano previsto), *Renda Passiva Sustentável* e *Progresso Atual / Juros Reais Acumulados*.
  - **Gráfico 1 (Evolução vs. Meta FIRE):** barras empilhadas (*Capital Aportado* + *Juros Reais*) ano a ano com linha horizontal tracejada da **Meta FIRE** marcando o ponto de virada.
  - **Gráfico 2 (Composição do Patrimônio FIRE):** rosca separando *Patrimônio Inicial*, *Aportes Futuros* e *Juros Reais Compostos*.
  - **Tabela Alternável (`.seg`):** *Trajetória Ano a Ano* (com destaque no ano em que o FIRE é atingido e renda passiva crescente) + *Sensibilidade da Taxa de Retirada (3% a 5%)* clicável para testar perfis conservadores ou arrojados.
- **Recursos de Plataforma Integrados desde o Dia 1:**
  - 3 **Chips de Exemplos Rápidos** (*Lean FIRE*, *FIRE Clássico 4%*, *Conservador 3,5%*).
  - **Comparar Cenário A vs. B** ao vivo nos KPIs (ex.: impacto de aportar +R\$ 500/mês ou mudar SWR de 4% para 3,5%).
  - **Exportação em PDF Executivo (A4)**, **Card Resumo em PNG (WhatsApp/Stories)** e **Link Compartilhável via URL**.
  - Seção educacional explicando a **Regra dos 4% (Trinity Study)**, a diferença entre juros nominais e reais, e os perfis *Lean FIRE*, *FIRE Clássico* e *Fat FIRE*.

---

### 18. Divisão Proporcional de Contas (Casal / República)
- **Categoria na Home:** `Orçamento`
- **Proposta:** Informar a renda líquida de 2 ou mais pessoas e listar as despesas compartilhadas da casa (aluguel, energia, internet, mercado). A ferramenta calcula automaticamente quanto cada pessoa paga de forma **proporcional à sua renda** versus divisão 50/50.
- **Diferencial:** Simples, visual, muito prático no dia a dia e excelente para compartilhamento via link ou PDF.

---

### 19. Pacote Trabalhista CLT: Férias, 13º Salário & Rescisão
- **Categoria na Home:** `Crédito & Negócios`
- **Proposta:** Simuladores objetivos para os 3 cálculos trabalhistas mais procurados pelos brasileiros, reaproveitando o motor progressivo de INSS e IRRF já construído em `src/services/impostoRendaCalculator.ts`.

---

### 20. Custo em Tempo de Vida ("Vale a Pena Comprar?")
- **Categoria na Home:** `Orçamento`
- **Proposta:** Ferramenta leve e altamente compartilhável: o usuário informa sua renda líquida e horas trabalhadas por semana, digita o preço de um item desejado e descobre:
  1. Quantas **horas e dias de trabalho** aquela compra custa;
  2. Quanto esse mesmo dinheiro viraria se investido em **5, 10 ou 20 anos** (link direto para aprofundar na Calculadora de Juros Compostos).

---

## Fluxo Sugerido para Tirar uma Ideia do Backlog

Quando decidir implementar qualquer item acima:
1. Criar ou detalhar a spec em `ai-sdd/features/<NN>-<slug>.md` (processo AI-SDD).
2. Seguir o checklist operacional de [`03-guia-criacao-novas-features.md`](./03-guia-criacao-novas-features.md).
3. Atualizar `public/sitemap.xml`, `src/data/portalTools.ts`, `index.html` e `src/partials/navbar.html` (quando for nova calculadora).
