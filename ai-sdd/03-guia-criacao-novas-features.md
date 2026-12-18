# 🚀 03 — Guia Passo a Passo para Criar Novas Features

> **Playbook Operacional para Agentes de IA e Desenvolvedores.**  
> Siga rigorosamente este checklist de 10 passos para implementar uma nova calculadora ou simulador em tempo recorde sem quebrar a consistência da plataforma.

---

## 📋 Checklist de Execução

```markdown
- [ ] 1. Definir Modelo e Tipos (`src/types/<feature>.ts`)
- [ ] 2. Implementar Motor Matemático Puro (`src/services/<feature>Calculator.ts`)
- [ ] 3. Criar a Página HTML (`<feature-slug>/index.html`)
- [ ] 4. Registrar a Página no Bundler (`vite.config.ts`)
- [ ] 5. Criar o Controlador de Tela (`src/<feature>Main.ts`)
- [ ] 6. (Opcional) Implementar Gráficos Chart.js (`src/charts/<feature>ChartManager.ts`)
- [ ] 7. Sincronizar o Navbar em Todas as Páginas Existentes
- [ ] 8. Adicionar o Card de Acesso no Portal (`index.html`)
- [ ] 9. Testar Responsividade e Dark Mode
- [ ] 10. Validar Build e Tipagem (`npm run build`)
```

---

## Passo 1: Definir Modelo e Tipos (`src/types/<feature>.ts`)
Crie a interface que define os inputs e outputs financeiros.

```typescript
// Exemplo: src/types/financiamento.ts
export interface FinanciamentoInput {
  valorImovel: number;
  valorEntrada: number;
  taxaJurosAnual: number;
  prazoMeses: number;
  sistemaAmortizacao: 'SAC' | 'PRICE';
}

export interface ParcelaFinanciamento {
  mes: number;
  parcela: number;
  amortizacao: number;
  juros: number;
  saldoDevedor: number;
}

export interface FinanciamentoResult {
  totalPago: number;
  totalJuros: number;
  primeiraParcela: number;
  ultimaParcela: number;
  cronograma: ParcelaFinanciamento[];
}
```

---

## Passo 2: Implementar Motor Matemático Puro (`src/services/<feature>Calculator.ts`)
**Regra de Ouro:** Este arquivo não pode importar nada de DOM (`document`, `window`, etc.). Deve conter apenas funções matemáticas puras com fórmulas auditáveis.

```typescript
// Exemplo: src/services/financiamentoCalculator.ts
import { FinanciamentoInput, FinanciamentoResult } from '../types/financiamento';

export function calcularFinanciamento(input: FinanciamentoInput): FinanciamentoResult {
  const saldoInicial = input.valorImovel - input.valorEntrada;
  // ... cálculos puramente matemáticos ...
  return {
    totalPago,
    totalJuros,
    primeiraParcela,
    ultimaParcela,
    cronograma,
  };
}
```

---

## Passo 3: Criar a Página HTML (`<feature-slug>/index.html`)
Crie a pasta na raiz do projeto (ex: `financiamento-imobiliario/index.html`).
Copie a casca semântica de uma página existente (ex: `reserva-emergencia/index.html`):
1. **Head:** Meta tags SEO, title, link para fonts (`DM Sans` e `Manrope`) e CSS (`../src/styles/...`).
2. **Navbar:** Header padrão com logo, links de navegação, badge "Apoie", toggle dark mode e menu mobile.
3. **Hero:** Título principal, subtítulo explicativo e tags contextuais.
4. **Grid Principal:**
   - Coluna 1: `.calculator-form-card` com inputs e botões (Calcular / Limpar).
   - Coluna 2: Cards de KPI (`.stat`), gráficos (se aplicável) e tabela de amortização.
5. **Seção Didática:** Explicação de como a fórmula funciona, dicas financeiras e alertas legais.
6. **Footer:** Rodapé unificado com o link para "Conheça o Saldo ©" e créditos ao autor.
7. **Modal Apoie:** Tag `<dialog id="donate-dialog" class="donate-dialog">` no final do body.
8. **Script:** `<script type="module" src="../src/<feature>Main.ts"></script>`.

---

## Passo 4: Registrar no Bundler (`vite.config.ts`)
Abra `vite.config.ts` e inclua o novo ponto de entrada:

```typescript
// vite.config.ts
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        juros: resolve(__dirname, 'juros-compostos/index.html'),
        reserva: resolve(__dirname, 'reserva-emergencia/index.html'),
        ir: resolve(__dirname, 'imposto-de-renda/index.html'),
        // Adicione aqui:
        financiamento: resolve(__dirname, 'financiamento-imobiliario/index.html'),
      },
    },
  },
});
```

---

## Passo 5: Criar o Controlador de Tela (`src/<feature>Main.ts`)
Conecta os eventos da página ao motor matemático:
1. Importe `setupNavbar` de `./utils/navbar` (ativa automaticamente tema circular, menu mobile, modal Pix, Command Palette `Ctrl+K`, sticky glass navbar, breadcrumb, menu `Compartilhar / Exportar ▾` e scroll fade das tabelas).
2. Importe formatadores de `./utils/formatters` (`formatCurrency`, `formatPercent`, etc.) e máscaras de `./utils/masks`.
3. Aplique máscaras de digitação em tempo real em inputs monetários.
4. Conecte os botões de saída padrão em `.form-actions` (serão agrupados automaticamente no popover `Compartilhar / Exportar ▾`):
   - **Link Compartilhável (`#btn-share-link`):** `setupShareUrl` e `clearShareParamsFromUrl` de `./utils/shareUrl` ([`features/12-link-compartilhavel.md`](./features/12-link-compartilhavel.md)).
   - **Imagem Resumo PNG (`#btn-share-card`):** `setupShareCardImage` de `./utils/shareCardImage` ([`features/13-evolucao-ux-ui-onda-p1.md`](./features/13-evolucao-ux-ui-onda-p1.md)).
   - **PDF Executivo A4 (`#btn-export-pdf`):** `setupPdfExport` de `./utils/pdfExport` ([`features/11-exportacao-pdf-unificada.md`](./features/11-exportacao-pdf-unificada.md)).
5. Adicione 2 a 3 cenários prontos em 1 clique usando `setupPresetChips` de `./utils/uiPolish`.
6. Para campos de experimentação contínua (taxas, prazos, aportes, percentuais), integre `bindTactileSlider` de `./utils/tactileSlider` passando `instant = true` para o `ChartManager`.
7. Para simuladores de projeção, integre `setupScenarioCompare` de `./utils/scenarioCompare` para habilitar o modo **Comparar Cenário A vs. B**.

---

## Passo 6: Gráficos Chart.js (Se Aplicável)
Se a ferramenta incluir gráficos:
- Crie `src/charts/<feature>ChartManager.ts`.
- Aceite `instant = false` no método de atualização (`animation: forceLight || instant ? false : undefined`) para evitar *flickering* ao arrastar sliders a 60fps.
- Exponha `renderChartsForPrint(...)` em paleta clara para captura PNG nítida na exportação A4.
- Leia cores dinamicamente das variáveis CSS e atualize ao escutar o evento `theme-changed`.

---

## Passo 7: Sincronizar o Navbar (`src/partials/navbar.html` + `vite.config.ts`)
O projeto utiliza injeção de partials via plugin Vite (`<include-navbar />` e `<include-footer />`):
1. Adicione o link da nova calculadora uma única vez em `src/partials/navbar.html` com `href="{{root}}/<slug>/"`, `class="mobile-nav-link {{active-<slug>}}"` e `data-nav="<slug>"`.
2. Registre a detecção de `activePage` para `<slug>` em `vite.config.ts` (o breadcrumb, a marcação `.active` e a Command Palette passam a reconhecer a página automaticamente).

---

## Passo 8: Registrar a Nova Calculadora no Portal (`src/data/portalTools.ts` + `index.html`)
A Home utiliza o layout **Bento Grid Assimétrico com Prévia Interativa Ao Vivo** (detalhado em [`features/10-refatoracao-home.md`](./features/10-refatoracao-home.md)). Para adicionar uma nova ferramenta (9ª, 10ª, 20ª...):
1. **Catálogo Tipado (`src/data/portalTools.ts`):**
   - Adicione um novo objeto em `PORTAL_TOOLS` com `id`, `href`, `title`, `shortTitle`, `category`, `categoryLabel`, `tagline`, `description`, `highlights`, `keywords`, `previewType` e `liveDemo` (mini-simulador com slider 60fps e `queryString` para deep-link).
   - Contadores de categoria e numeração (`01 / N`) são atualizados automaticamente.
2. **Card Estático para SEO (`index.html`):**
   - Insira 1 card `<a href="./<slug>/" class="bento-card bento-span-4" data-tool-id="<slug>" data-category="<categoria>">` dentro de `#bento-grid` com ícone SVG limpo, tag, título curto e tagline. Isso garante rastreamento estático imediato no Googlebot sem depender de JS e encaixe automático em 3 colunas no desktop, 2 no tablet e 1 no mobile.

---

## Passo 9: Verificação de UI & Responsividade
Teste os seguintes cenários:
- [ ] Telas de celular estreito (360px a 390px): nada transborda horizontalmente (`overflow-x`).
- [ ] Dark Mode: contraste de textos legível e fundo escuro coerente (`#0c1512` / `#14221d`).
- [ ] Modal Apoie: abre corretamente via botão da navbar e do menu mobile.
- [ ] Chave Pix: botão "Copiar" copia com sucesso e altera o texto para "Copiado! ✓".

---

## Passo 10: Validar Build e Tipagem
Rode no terminal:
```bash
npm run build
```
Certifique-se de que o comando `tsc && vite build` termine com **código 0** e todos os arquivos HTML e JS sejam gerados em `dist/`.
