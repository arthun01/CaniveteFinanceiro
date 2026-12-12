# Feature Spec — Exportação em PDF Executivo Unificada (A4 Nativo)

> **Origem:** Item P0 #1 de [`backlog-ideias.md`](../backlog-ideias.md).  
> **Escopo:** Todas as 7 calculadoras do CaniveteFinanceiro (`juros-compostos`, `reserva-emergencia`, `imposto-de-renda`, `fundos-imobiliarios`, `financiamento`, `margem-de-lucro`, `regra-50-30-20`) + padrão obrigatório para futuras ferramentas.  
> **Arquivos Centrais:** `src/utils/pdfExport.ts`, `src/styles/components.css` (`@media print`), ChartManagers e controladores `*Main.ts`.

---

## 1. Objetivo

Padronizar o recurso de **Exportação em PDF Executivo A4** em toda a suíte CaniveteFinanceiro mantendo o projeto **100% estático (zero bibliotecas pesadas, zero backend, zero envio de dados)**, entregando relatórios limpos, vetoriais e auditáveis tanto pelo botão **"Exportar PDF"** quanto pelo atalho nativo `Ctrl+P` / `Cmd+P`.

---

## 2. Arquitetura Compartilhada (`src/utils/pdfExport.ts`)

Em vez de duplicar marcação de cabeçalho/rodapé e lógica de snapshots em cada página, o utilitário `setupPdfExport(options)` centraliza o ciclo completo:

1. **Injeção/Reuso Automático de Chrome de Impressão:**
   - Garante `<header class="print-only print-header">` no topo de `<main>` com marca (`Canivete Financeiro`), subtítulo da ferramenta, data/hora exata da emissão e linha de resumo dos parâmetros de entrada (`getSummary()`).
   - Garante `<footer class="print-only print-footer">` ao final de `<main>` com URL institucional e aviso didático.
2. **Snapshots Nítidos dos Gráficos (`toDataURL`):**
   - Executa `renderChartsForPrint()` (forçando paleta clara + `animation: false` para evitar gráficos cortados no meio da animação ou texto branco em papel branco no Dark Mode).
   - Converte automaticamente todos os `<canvas>` dentro de `.chart-canvas-wrapper` em imagens `<img class="chart-print-img">` temporárias em memória (RAM), evitando distorções de proporção do motor de impressão.
   - Restaura o tema ativo do usuário em `afterprint`.
3. **Validação Opcional:**
   - Permite que cada calculadora valide se existem dados preenchidos antes de disparar `window.print()`.

---

## 3. Regras Globais de `@media print` (`src/styles/components.css`)

- **Ocultos na impressão:** Navbar, menu mobile (`#mobile-menu`), rodapé do site, modal de doação, Hero, formulário de entrada, botões de ação, toggles de tabela (`.table-toggles`, `.seg`), dicas de scroll horizontal e seção didática longa (`.education-section`).
- **Forçados para alto contraste A4:** Fundo branco `#ffffff`, tipografia escura `#0f172a`, bordas sutis `#cbd5e1`, `-webkit-print-color-adjust: exact` e remoção de sombras/vidro/pseudo-elementos ornamentais.
- **Grids & Cards adaptados:**
  - `.results-grid` e `.kpi-grid` ajustados para exibição compacta em linha (3 ou 4 colunas conforme a página) sem quebrar cards ao meio (`break-inside: avoid`).
  - `.charts-grid` (2 gráficos lado a lado em Juros Compostos e Reserva) mantém layout equilibrado em 2 colunas na folha A4.
  - Tabelas (`.evolution-table` e `.breakdown-table`) expandem 100% sem scroll interno (`max-height: none; overflow: visible;`), com `thead { display: table-header-group; }` para repetir o cabeçalho caso tabelas longas (ex.: 36+ parcelas) virem de página.
- **Banners de Viabilidade & Alertas:** Mantidos com contraste nítido (ex.: banner de lucro/prejuízo em Margem de Lucro e card de resumo em Imposto de Renda).

---

## 4. Resumo por Calculadora

| Calculadora | Botão `#btn-export-pdf` | Gráficos Adaptados (`forceLight`) | Linha de Resumo no Cabeçalho PDF |
| :--- | :---: | :--- | :--- |
| **Juros Compostos** | Sim | `#chart-pie` + `#chart-evolution` | Inicial, Aporte Mensal, Taxa e Prazo |
| **Reserva de Emergência** | Sim | `#chart-pie` + `#chart-evolution` | Perfil (CLT/Servidor/Autônomo), Salário, Custos Fixos e Aporte |
| **Imposto de Renda (IRRF)** | Sim | *(Sem gráficos — 3 tabelas contábeis)* | Renda Bruta, Dependentes e Deduções |
| **Fundos Imobiliários (FIIs)** | Sim | `#chart-pie` | Ticker (se houver), Cota, DY, Cotas Iniciais/Mensais e Prazo |
| **Financiamento Price** | Sim | `#chart-pie` | Valor Financiado, Prestação, Taxa Mensal e Prazo |
| **Margem de Lucro & Markup** | Sim | `#chart-pie` | Quantidade, Custo Unitário e Preço de Venda |
| **Regra 50/30/20** | Sim | `#chart-pie` + `#chart-bars` | Renda Líquida Base |
