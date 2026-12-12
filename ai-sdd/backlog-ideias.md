# Backlog Priorizado de Ideias & Evoluções — CaniveteFinanceiro

> **Objetivo:** Centralizar e priorizar as próximas funcionalidades de plataforma e novas calculadoras do **CaniveteFinanceiro**, respeitando os princípios do projeto (100% estático no GitHub Pages, zero backend, privacidade local no navegador, SEO técnico forte e Design System unificado).  
> **Complementa:** [`roadmap-backlog.md`](./roadmap-backlog.md) (especificações iniciais do roadmap original).

---

## Matriz Rápida de Prioridades

| Prioridade | # | Feature | Categoria | Esforço | Impacto |
| :--- | :---: | :--- | :--- | :---: | :---: |
| **P0 — Urgente** | 1 | ~~Padronização da Exportação em PDF (A4 Executivo)~~ *(Concluído)* | Plataforma | Médio | Muito Alto |
| **P0 — Urgente** | 2 | ~~Link Compartilhável da Simulação (Query Params)~~ *(Concluído)* | Plataforma | Baixo/Médio | Muito Alto |
| **P1 — Alta** | 3 | Comparador CLT vs. PJ | Nova Calculadora | Alto | Muito Alto (SEO) |
| **P1 — Alta** | 4 | Comparador Renda Fixa (CDB vs. LCI/LCA) | Nova Calculadora | Baixo | Alto (SEO) |
| **P1 — Alta** | 5 | Amortização Extraordinária & SAC vs. Price | Evolução | Médio | Alto |
| **P2 — Média** | 6 | Quitação de Dívidas (Avalanche vs. Bola de Neve) | Nova Calculadora | Médio | Alto |
| **P2 — Média** | 7 | Alugar vs. Financiar Imóvel | Nova Calculadora | Médio | Alto (Viral) |
| **P2 — Média** | 8 | Favoritos & Recentes na Home (`localStorage`) | Plataforma | Baixo | Médio |
| **P3 — Futuro** | 9 | Independência Financeira — FIRE (Regra dos 4%) | Nova Calculadora | Baixo/Médio | Médio/Alto |
| **P3 — Futuro** | 10 | Divisão Proporcional de Contas (Casal / República) | Nova Calculadora | Baixo | Médio (Diferencial) |
| **P3 — Futuro** | 11 | Férias, 13º Salário & Rescisão CLT | Nova Calculadora | Médio/Alto | Muito Alto (SEO) |
| **P3 — Futuro** | 12 | Custo em Tempo de Vida ("Vale a Pena Comprar?") | Nova Calculadora | Baixo | Médio (Viral) |

---

## P0 — Mais Urgentes (Fundação de Plataforma)

### 1. Padronização da Exportação em PDF Executivo em Todas as Calculadoras *(Concluído)*
- **Status Atual:** Implementado e padronizado em todas as 7 calculadoras via [`src/utils/pdfExport.ts`](../src/utils/pdfExport.ts) e [`features/11-exportacao-pdf-unificada.md`](./features/11-exportacao-pdf-unificada.md).
- **Proposta:** Levar o botão **"Exportar PDF"** (via `@media print` nativo + snapshots de gráficos em alta resolução) para todas as outras 6 calculadoras existentes e transformá-lo em padrão obrigatório para futuras ferramentas.
- **Escopo Técnico:**
  - Criar utilitário reutilizável `src/utils/pdfExport.ts` (atualização de cabeçalho com data/hora e parâmetros base, preparação de imagens dos gráficos Chart.js em paleta clara e gatilho de `window.print()` com suporte a `beforeprint`/`afterprint`).
  - Aplicar em: `juros-compostos`, `reserva-emergencia`, `imposto-de-renda`, `fundos-imobiliarios`, `financiamento` e `margem-de-lucro`.
  - Garantir layout A4 limpo, texto vetorial selecionável e zero dependências externas (0 KB extra de biblioteca).
- **Por que é P0:** Eleva instantaneamente toda a suíte para um patamar profissional e resolve casos reais (enviar simulação de financiamento, preço/margem ou orçamento para sócio, cliente ou família).

---

### 2. Link Compartilhável da Simulação (via Query Params na URL) *(Concluído)*
- **Status Atual:** Implementado e padronizado em todas as 7 calculadoras via [`src/utils/shareUrl.ts`](../src/utils/shareUrl.ts) e [`features/12-link-compartilhavel.md`](./features/12-link-compartilhavel.md).
- **Como Funciona (100% Estático / Zero Backend):**
  - Ao clicar, serializa os valores preenchidos na URL via `URLSearchParams` (ex.: `/juros-compostos/?inicial=5000&mensal=800&taxa=10&periodo=10&unidade=anos`).
  - Copia o link para a área de transferência com feedback visual (*"Link copiado"*).
  - Ao abrir uma página com parâmetros na URL, o controlador preenche os campos automaticamente e executa o cálculo no carregamento.
- **Cuidados de SEO & Privacidade:**
  - Manter a `<link rel="canonical">` apontando sempre para a URL limpa (sem query params) para evitar duplicação no Google Search Console.
  - Nenhum dado passa por servidor: tudo trafega apenas no link que o próprio usuário decide compartilhar.
- **Por que é P0:** Motor orgânico fortíssimo de crescimento (compartilhamento natural no WhatsApp, Telegram e e-mail) com implementação enxuta e reutilizável (`src/utils/shareUrl.ts`).

---

## P1 — Alta Prioridade (SEO + Expansão Estratégica)

### 3. Comparador Salarial: CLT vs. PJ
- **Categoria na Home:** `Crédito & Negócios`
- **Proposta:** Descobrir quanto um profissional precisa faturar como PJ para empatar (ou superar) o ganho líquido real da CLT — e vice-versa.
- **Inputs Principais:** Salário bruto CLT, benefícios (VR/VA, plano de saúde, PLR, VT), provisão de 13º, férias + 1/3 e FGTS; no lado PJ: faturamento mensal, alíquota Simples Nacional (Anexo III / V ou Fator R), contador e pró-labore/INSS.
- **Outputs & Gráficos:** Ganho líquido mensal e anualizado lado a lado, gráfico de barras comparando *Líquido no bolso vs. Impostos vs. Benefícios* e ponto de equivalência salarial.
- **Potencial:** Uma das palavras-chave financeiras mais buscadas no Brasil, fortemente alinhada ao público da plataforma.

---

### 4. Comparador de Renda Fixa: CDB vs. LCI/LCA vs. Tesouro Selic
- **Categoria na Home:** `Investimentos`
- **Proposta:** Comparar aplicações tributadas (com tabela regressiva de IR: 22,5% a 15%) contra títulos isentos (LCI, LCA, CRI, CRA).
- **Inputs Principais:** Valor aplicado, prazo (dias/meses), taxa CDI/Selic anual, % do CDI do CDB e % do CDI da LCI/LCA.
- **Outputs & Gráficos:** Rendimento líquido final de cada opção, imposto retido, diferença em reais e **taxa de equivalência** (ex.: *"Para vencer este CDB de 110% do CDI, a LCI precisa pagar pelo menos 90,75% do CDI"*).
- **Potencial:** Implementação rápida, altíssima utilidade prática e ótimo ranqueamento orgânico.

---

### 5. Evolução do Financiamento: Amortização Extraordinária + SAC vs. Price
- **Categoria na Home:** Evolução de `/financiamento/` (ou nova aba/modo dentro do simulador).
- **Proposta:**
  1. Comparar **Tabela SAC** (parcelas decrescentes) versus **Tabela Price** (parcelas fixas) lado a lado.
  2. Simular **amortização extraordinária** (ex.: usar FGTS ou 13º) comparando economia de juros ao **reduzir o prazo** vs. **reduzir o valor da parcela**.
- **Outputs & Gráficos:** Economia total em juros, meses eliminados do contrato e curva comparativa do saldo devedor.

---

## P2 — Média Prioridade (Engajamento & Retenção)

### 6. Quitação de Dívidas: Método Avalanche vs. Bola de Neve
- **Categoria na Home:** `Orçamento`
- **Proposta:** Permitir que o usuário cadastre de 2 a 6 dívidas (nome, saldo devedor, taxa de juros mensal e parcela mínima) + valor extra disponível por mês para aceleração.
- **Outputs & Gráficos:** Compara a ordem ideal de quitação pelo método **Avalanche** (menor custo total em juros) versus **Bola de Neve** (primeiras dívidas quitadas mais rápido para ganho psicológico), com cronograma mês a mês.
- **Sinergia:** Conversa diretamente com os 20% de *"Investir ou Reduzir Dívidas"* da Regra 50/30/20.

---

### 7. Alugar vs. Financiar Imóvel
- **Categoria na Home:** `Crédito & Negócios` (ou `Investimentos`)
- **Proposta:** Responder matematicamente se compensa mais comprar financiado ou morar de aluguel investindo a entrada e a diferença mensal.
- **Inputs Principais:** Valor do imóvel, entrada, taxa de financiamento, prazo, valor do aluguel mensal, rendimento líquido esperado dos investimentos, reajuste anual do aluguel e valorização estimada do imóvel.
- **Outputs & Gráficos:** Curva de evolução patrimonial dos dois cenários ao longo de 10, 20 e 30 anos + ponto de cruzamento (*break-even*).

---

### 8. Favoritos & Usadas Recentemente na Home (`localStorage`)
- **Categoria:** Plataforma (`index.html` + `src/portalMain.ts`)
- **Proposta:** Conforme o catálogo passar de 10+ ferramentas, permitir marcar calculadoras favoritas (ícone discreto de estrela/pin) ou exibir um filtro rápido **"Recentes"** no Command Hub, tudo salvo estritamente no `localStorage` do usuário.
- **Benefício:** Torna a Home ainda mais rápida para quem volta toda semana para usar as mesmas 2 ou 3 calculadoras.

---

## P3 — Próxima Onda (Cauda Longa & Ferramentas Virais)

### 9. Independência Financeira & Regra dos 4% (FIRE)
- **Categoria na Home:** `Investimentos`
- **Proposta:** Calcular o "Número FIRE" (patrimônio necessário para viver de renda com taxa segura de retirada configurável) e quantos anos faltam considerando patrimônio atual, aportes mensais e rentabilidade real acima da inflação.

---

### 10. Divisão Proporcional de Contas (Casal / República)
- **Categoria na Home:** `Orçamento`
- **Proposta:** Informar a renda líquida de 2 ou mais pessoas e listar as despesas compartilhadas da casa (aluguel, energia, internet, mercado). A ferramenta calcula automaticamente quanto cada pessoa paga de forma **proporcional à sua renda** versus divisão 50/50.
- **Diferencial:** Simples, visual, muito prático no dia a dia e excelente para compartilhamento via link ou PDF.

---

### 11. Pacote Trabalhista CLT: Férias, 13º Salário & Rescisão
- **Categoria na Home:** `Crédito & Negócios`
- **Proposta:** Simuladores objetivos para os 3 cálculos trabalhistas mais procurados pelos brasileiros, reaproveitando o motor progressivo de INSS e IRRF já construído em `src/services/impostoRendaCalculator.ts`.

---

### 12. Custo em Tempo de Vida ("Vale a Pena Comprar?")
- **Categoria na Home:** `Orçamento`
- **Proposta:** Ferramenta leve e altamente compartilhável: o usuário informa sua renda líquida e horas trabalhadas por semana, digita o preço de um item desejado e descobre:
  1. Quantas **horas e dias de trabalho** aquela compra custa;
  2. Quanto esse mesmo dinheiro viraria se investido em **5, 10 ou 20 anos** (link direto para aprofundar na Calculadora de Juros Compostos).

---

## Fluxo Sugerido para Tirar uma Ideia do Backlog

Quando decidir implementar qualquer item acima:
1. Criar ou detalhar a spec em `ai-sdd/features/<NN>-<slug>.md` (processo AI-SDD).
2. Seguir o checklist operacional de [`03-guia-criacao-novas-features.md`](./03-guia-criacao-novas-features.md).
3. Atualizar `public/sitemap.xml`, `src/data/portalTools.ts`, `index.html` e `src/partials/navbar.html`.
