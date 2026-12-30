# Backlog Priorizado — CaniveteFinanceiro

> **Backlog único** de evoluções de UX/UI, plataforma e novas calculadoras do **CaniveteFinanceiro** (unifica os antigos `backlog-ideias.md` e `roadmap-backlog.md`).  
> Todos os itens respeitam os princípios de [`arquitetura.md`](./arquitetura.md) (100% estático no GitHub Pages, zero backend, privacidade local, SEO técnico e Design System unificado).

---

## Matriz Rápida de Prioridades

| Prioridade | # | Feature | Categoria | Esforço | Impacto |
| :--- | :---: | :--- | :--- | :---: | :---: |
| **P0 — Concluído** | 1 | ~~Padronização da Exportação em PDF (A4 Executivo)~~ *(Concluído)* | Plataforma | Médio | Muito Alto |
| **P0 — Concluído** | 2 | ~~Link Compartilhável da Simulação (Query Params)~~ *(Concluído)* | Plataforma | Baixo/Médio | Muito Alto |
| **P1 — Concluído** | 3 | ~~Palco Interativo da Home "Vivo" (Mini-Previews Animados + Spotlight)~~ *(Concluído)* | Design & UX | Baixo | Muito Alto (Visual) |
| **P1 — Concluído** | 4 | ~~Transição Circular no Dark/Light Mode + Textura Dot-Grid Editorial~~ *(Concluído)* | Design & UX | Baixo | Muito Alto (Visual) |
| **P1 — Concluído** | 5 | ~~Micro-Interações de Marca (Logo "Canivete" Viva + Acabamento Tátil)~~ *(Concluído)* | Design & UX | Baixo | Alto (Identidade) |
| **P1 — Concluído** | 6 | ~~Sliders Táteis com Cálculo "Ao Vivo" (Live Feedback)~~ *(Concluído)* | Design & UX | Médio | Muito Alto (Uso) |
| **P1 — Concluído** | 7 | ~~Command Palette Global (`Ctrl+K` / `⌘K`) em Todas as Páginas~~ *(Concluído)* | Design & UX | Médio | Muito Alto (App Feel) |
| **P1 — Concluído** | 8 | ~~Card Resumo em PNG para WhatsApp / Stories (Canvas Local)~~ *(Concluído)* | Design & UX | Médio | Muito Alto (Viral) |
| **P1 — Concluído** | 9 | ~~Modo "Comparar Cenário A vs. B" com Delta Visual ao Vivo~~ *(Concluído)* | Design & UX | Médio | Muito Alto (Decisão) |
| **P1 — Concluído** | 10 | ~~Política de Privacidade & Termos de Uso (Links Ultraminimalistas)~~ *(Concluído)* | Plataforma / Legal | Baixo | Alto (Confiança & SEO) |
| **P1 — Concluído** | 10-B | ~~Domínio Próprio (`canivetefinanceiro.com.br`), SEO On-Page, FAQ Estruturado & Interlinking~~ *(Concluído)* | Plataforma / SEO | Baixo/Médio | Muito Alto (Orgânico) |
| **P2 — Concluído** | 11 | ~~Comparador Salarial: CLT vs. PJ~~ *(Concluído)* | Nova Calculadora | Alto | Muito Alto (SEO) |
| **P2 — Concluído** | 12 | ~~Comparador Renda Fixa (CDB vs. LCI/LCA vs. Tesouro Selic)~~ *(Concluído)* | Nova Calculadora | Baixo | Alto (SEO) |
| **P2 — Expansão** | 13 | Amortização Extraordinária & SAC vs. Price | Evolução | Médio | Alto |
| **P2 — Expansão** | 14 | Quitação de Dívidas (Avalanche vs. Bola de Neve) | Nova Calculadora | Médio | Alto |
| **P2 — Expansão** | 15 | Alugar vs. Financiar Imóvel | Nova Calculadora | Médio | Alto (Viral) |
| **P2 — Expansão** | 16 | Favoritos & Recentes na Home (`localStorage`) | Plataforma | Baixo | Médio |
| **P2 — Concluído** | 16-B | ~~Base Diária de FIIs (IFIX) & Autocomplete via GitHub Actions~~ *(Concluído)* | Evolução | Médio | Muito Alto (Uso) |
| **P3 — Concluído** | 17 | ~~Independência Financeira — FIRE (Regra dos 4%)~~ *(Concluído)* | Nova Calculadora | Médio | Muito Alto (SEO & Viral) |
| **P3 — Futuro** | 18 | Divisão Proporcional de Contas (Casal / República) | Nova Calculadora | Baixo | Médio (Diferencial) |
| **P3 — Futuro** | 19 | Férias, 13º Salário & Rescisão CLT | Nova Calculadora | Médio/Alto | Muito Alto (SEO) |
| **P3 — Futuro** | 20 | Custo em Tempo de Vida ("Vale a Pena Comprar?") | Nova Calculadora | Baixo | Médio (Viral) |

---

## P0 & P1 — Fundações e Onda UX/UI (Concluídos)

1. **Exportação em PDF Executivo (A4):** padronizada via [`src/utils/pdfExport.ts`](../src/utils/pdfExport.ts) — spec [`features/11-exportacao-pdf-unificada.md`](./features/11-exportacao-pdf-unificada.md).
2. **Link Compartilhável via Query Params:** padronizado via [`src/utils/shareUrl.ts`](../src/utils/shareUrl.ts) — spec [`features/12-link-compartilhavel.md`](./features/12-link-compartilhavel.md).
3. **Onda P1 de UX/UI + Polimento Visual Global (#3 a #9):** Palco animado + spotlight, transição circular de tema + dot-grid, logo viva, sliders 60fps (`tactileSlider.ts`), Command Palette `Ctrl+K` (`commandPalette.ts`), Card PNG 1:1 e 9:16 (`shareCardImage.ts`), Comparador A vs. B (`scenarioCompare.ts`) e polimento global (`uiPolish.ts`) — spec [`features/13-evolucao-ux-ui-onda-p1.md`](./features/13-evolucao-ux-ui-onda-p1.md).
4. **Política de Privacidade & Termos de Uso (#10):** implementados em [`privacidade/index.html`](../privacidade/index.html), [`termos/index.html`](../termos/index.html), [`src/legalMain.ts`](../src/legalMain.ts) e micro-links discretos em [`src/partials/footer.html`](../src/partials/footer.html).
5. **Domínio Próprio, SEO On-Page, FAQ Estruturado & Interlinking (#10-B):** migração para `canivetefinanceiro.com.br` (`public/CNAME`, `sitemap.xml`, `robots.txt`, `og-image`), calibração de `<title>` (≤ 65 chars) e `meta description` (≤ 160 chars) nas 13 páginas, Twitter Cards institucionais e injeção em build-time de FAQ visível + `FAQPage` JSON-LD + calculadoras relacionadas via [`src/data/seoContent.ts`](../src/data/seoContent.ts) e [`vite.config.ts`](../vite.config.ts) — spec [`features/18-otimizacao-seo-dominio-proprio.md`](./features/18-otimizacao-seo-dominio-proprio.md).

---

## P2 — Expansão Estratégica (Próximo Ciclo)

### 11. Comparador Salarial: CLT vs. PJ *(Concluído)*
- **Status Atual:** Implementado em [`clt-vs-pj/index.html`](../clt-vs-pj/index.html), [`src/services/cltPjCalculator.ts`](../src/services/cltPjCalculator.ts), [`src/charts/cltPjChartManager.ts`](../src/charts/cltPjChartManager.ts), [`src/cltPjMain.ts`](../src/cltPjMain.ts) e documentado em [`features/16-clt-vs-pj.md`](./features/16-clt-vs-pj.md).
- **Categoria na Home:** `Crédito & Negócios` • **Rota:** `/clt-vs-pj/`
- **Proposta:** Mostrar quanto um profissional precisa faturar como PJ para empatar (ou superar) o ganho líquido real da CLT — e vice-versa.
- **Inputs Principais:** Salário bruto CLT (ou valor/hora mensal PJ), benefícios CLT (VR/VA, plano de saúde, PLR, VT), provisão de 13º, férias + 1/3 e FGTS; no lado PJ: faturamento mensal, Simples Nacional (Anexo III / V ou Fator R), contador, emissão de nota, pró-labore/INSS e provisão própria de 13º/férias.
- **Outputs & Gráficos:** Ganho líquido mensal e anualizado lado a lado, gráfico de barras (*Líquido no bolso vs. Impostos vs. Benefícios*), tabela comparativa e ponto de equivalência salarial.
- **Potencial:** Uma das palavras-chave financeiras mais buscadas no Brasil.

---

### 12. Comparador de Renda Fixa: CDB vs. LCI/LCA vs. Tesouro Selic *(Concluído)*
- **Status Atual:** Implementado em [`renda-fixa/index.html`](../renda-fixa/index.html), [`src/services/rendaFixaCalculator.ts`](../src/services/rendaFixaCalculator.ts), [`src/charts/rendaFixaChartManager.ts`](../src/charts/rendaFixaChartManager.ts), [`src/rendaFixaMain.ts`](../src/rendaFixaMain.ts) e documentado em [`features/17-renda-fixa-cdb-lci-lca.md`](./features/17-renda-fixa-cdb-lci-lca.md).
- **Categoria na Home:** `Investimentos` • **Rota:** `/renda-fixa/`
- **Proposta:** Comparar aplicações tributadas (tabela regressiva de IR: 22,5% até 180 dias, 20% até 360, 17,5% até 720, 15% acima de 720 dias) contra títulos isentos (LCI, LCA, CRI, CRA).
- **Inputs Principais:** Valor aplicado, prazo (dias/meses), taxa CDI/Selic anual, % do CDI do CDB e % do CDI da LCI/LCA.
- **Outputs & Gráficos:** Rendimento líquido final de cada opção, imposto retido, diferença em reais e **taxa de equivalência / ponto de indiferença** (ex.: *"Para vencer este CDB de 110% do CDI, a LCI precisa pagar pelo menos 90,75% do CDI"*).
- **Potencial:** Implementação rápida, altíssima utilidade prática e ótimo ranqueamento orgânico.

---

### 13. Evolução do Financiamento: Amortização Extraordinária + SAC vs. Price
- **Categoria na Home:** Evolução de `/financiamento/` (ou nova aba/modo dentro do simulador — motor Price atual documentado em [`features/06-financiamento-prestacoes-fixas.md`](./features/06-financiamento-prestacoes-fixas.md)).
- **Proposta:**
  1. Comparar **Tabela SAC** (amortização constante, parcelas decrescentes) versus **Tabela Price** (parcelas fixas) lado a lado, com opção de custos adicionais mensais (seguros MIP/DFI e taxa de administração).
  2. Simular **amortização extraordinária** (ex.: FGTS ou 13º) comparando economia de juros ao **reduzir o prazo** vs. **reduzir o valor da parcela**.
- **Outputs & Gráficos:** Primeira e última parcela de cada sistema, economia total em juros, meses eliminados do contrato e curva comparativa do saldo devedor.

---

### 14. Quitação de Dívidas: Método Avalanche vs. Bola de Neve
- **Categoria na Home:** `Orçamento`
- **Proposta:** Permitir cadastrar de 2 a 6 dívidas (nome, saldo devedor, taxa de juros mensal e parcela mínima) + valor extra disponível por mês para aceleração.
- **Outputs & Gráficos:** Compara a ordem ideal de quitação pelo método **Avalanche** (menor custo total em juros) versus **Bola de Neve** (primeiras dívidas quitadas mais rápido), com cronograma mês a mês.
- **Sinergia:** Conversa diretamente com os 20% de *"Investir ou Reduzir Dívidas"* da Regra 50/30/20.

---

### 15. Alugar vs. Financiar Imóvel
- **Categoria na Home:** `Crédito & Negócios` (ou `Investimentos`)
- **Proposta:** Responder matematicamente se compensa mais comprar financiado ou morar de aluguel investindo a entrada e a diferença mensal.
- **Inputs Principais:** Valor do imóvel, entrada, taxa de financiamento, prazo, aluguel mensal, rendimento líquido esperado dos investimentos, reajuste anual do aluguel e valorização estimada do imóvel.
- **Outputs & Gráficos:** Curva de evolução patrimonial dos dois cenários ao longo de 10, 20 e 30 anos + ponto de cruzamento (*break-even*).

---

### 16. Favoritos & Usadas Recentemente na Home (`localStorage`)
- **Categoria:** Plataforma (`index.html` + `src/portalMain.ts`)
- **Proposta:** Conforme o catálogo passar de 10+ ferramentas, permitir marcar favoritas (estrela/pin) ou filtrar por **"Recentes"** no Command Hub, salvo estritamente em `localStorage`.

---

### 16-B. Base Diária de FIIs (IFIX) & Autocomplete no Simulador de FIIs *(Concluído)*
- **Status Atual:** Implementado em [`scripts/update-fiis-data.mjs`](../scripts/update-fiis-data.mjs), [`.github/workflows/update-fiis-data.yml`](../.github/workflows/update-fiis-data.yml), [`public/data/fiis.json`](../public/data/fiis.json), [`src/services/fiiCatalogService.ts`](../src/services/fiiCatalogService.ts) e [`src/fiiMain.ts`](../src/fiiMain.ts) — spec [`features/15-base-diaria-fiis-ifix.md`](./features/15-base-diaria-fiis-ifix.md).

---

## P3 — Próxima Onda (Cauda Longa & Ferramentas Virais)

### 17. Independência Financeira & Regra dos 4% (FIRE) *(Concluído)*
- **Status Atual:** Implementado em [`independencia-financeira/index.html`](../independencia-financeira/index.html), [`src/services/fireCalculator.ts`](../src/services/fireCalculator.ts), [`src/charts/fireChartManager.ts`](../src/charts/fireChartManager.ts) e [`src/fireMain.ts`](../src/fireMain.ts) — spec [`features/14-independencia-financeira-fire.md`](./features/14-independencia-financeira-fire.md).

---

### 18. Divisão Proporcional de Contas (Casal / República)
- **Categoria na Home:** `Orçamento`
- **Proposta:** Informar a renda líquida de 2 ou mais pessoas e listar as despesas compartilhadas da casa. Calcula automaticamente quanto cada pessoa paga de forma **proporcional à sua renda** versus divisão 50/50.

---

### 19. Pacote Trabalhista CLT: Férias, 13º Salário & Rescisão
- **Categoria na Home:** `Crédito & Negócios`
- **Proposta:** Simuladores objetivos para os 3 cálculos trabalhistas mais buscados no Brasil, reaproveitando o motor progressivo de INSS e IRRF já existente em [`src/services/impostoRendaCalculator.ts`](../src/services/impostoRendaCalculator.ts).

---

### 20. Custo em Tempo de Vida ("Vale a Pena Comprar?")
- **Categoria na Home:** `Orçamento`
- **Proposta:** O usuário informa renda líquida, horas trabalhadas por semana e preço de um item desejado para descobrir:
  1. Quantas **horas e dias de trabalho** aquela compra custa;
  2. Quanto esse valor renderia se investido em **5, 10 ou 20 anos** (deep-link para Juros Compostos).

---

## Como Tirar uma Ideia do Backlog

1. Siga a skill [`ai-sdd-workflow`](../.agents/skills/ai-sdd-workflow/SKILL.md) para criar `ai-sdd/features/<NN>-<slug>.md`.
2. Execute o playbook da skill [`nova-calculadora`](../.agents/skills/nova-calculadora/SKILL.md).
3. Ao concluir, marque o item aqui como concluído e sincronize [`ai-sdd/README.md`](./README.md) e [`README.md`](../README.md).
