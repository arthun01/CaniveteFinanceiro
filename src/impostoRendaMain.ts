import { setupNavbar } from './utils/navbar';
import { setupPdfExport } from './utils/pdfExport';
import { setupShareCardImage } from './utils/shareCardImage';
import { setupPresetChips } from './utils/uiPolish';
import {
  clearShareParamsFromUrl,
  readIntParam,
  readNumberParam,
  setupShareUrl,
} from './utils/shareUrl';
import {
  attachCurrencyMask,
  formatCurrencyInputValue,
  parseCurrencyInput,
  parseIntegerInput,
} from './utils/masks';
import { formatCurrency, formatPercent } from './utils/formatters';
import {
  calculateImpostoRenda,
  DEDUCAO_POR_DEPENDENTE_MENSAL,
} from './services/impostoRendaCalculator';
import type {
  ImpostoRendaInput,
  ImpostoRendaResult,
} from './types/impostoRenda';
import { impostoRendaAnimManager } from './animations/impostoRendaAnimManager';

// Elementos do Formulário
const form = document.getElementById('ir-form') as HTMLFormElement | null;
const grossSalaryInput = document.getElementById('gross-salary') as HTMLInputElement;
const dependentsInput = document.getElementById('dependents-count') as HTMLInputElement;
const educationInput = document.getElementById('education-expenses') as HTMLInputElement;
const alimonyInput = document.getElementById('alimony-expenses') as HTMLInputElement;
const medicalInput = document.getElementById('medical-expenses') as HTMLInputElement;
const btnClear = document.getElementById('btn-clear');

// Elementos das Tabelas de Resultados
const tableEntradasBody = document.getElementById('table-entradas-body');
const tableDeducoesBody = document.getElementById('table-deducoes-body');
const tableCalculoBody = document.getElementById('table-calculo-body');

// Elementos de Feedback do Hero Balance Card
const kpiFaixaBadge = document.getElementById('kpi-faixa-badge');
const kpiSummaryText = document.getElementById('kpi-summary-text');

let currentResult: ImpostoRendaResult | null = null;

function readFormInputs(): ImpostoRendaInput {
  return {
    grossSalary: parseCurrencyInput(grossSalaryInput.value),
    dependentsCount: parseIntegerInput(dependentsInput.value),
    educationExpenses: parseCurrencyInput(educationInput.value),
    alimonyExpenses: parseCurrencyInput(alimonyInput.value),
    medicalExpenses: parseCurrencyInput(medicalInput.value),
  };
}

/**
 * Renderiza as 3 tabelas requeridas por ideia-3.md:
 * 1. Entrada e valores
 * 2. Deduções e valores
 * 3. Base de cálculo, alíquota e valor do imposto
 */
function renderBreakdownTables(res: ImpostoRendaResult): void {
  // 1. Tabela de Entradas
  if (tableEntradasBody) {
    tableEntradasBody.innerHTML = `
      <tr>
        <td><strong>Renda Mensal Bruta (Salário)</strong></td>
        <td>Rendimento formalizado antes dos descontos</td>
        <td class="col-highlight-total">${formatCurrency(res.grossSalary)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total de Entradas Brutas</strong></td>
        <td>Base inicial para apuração tributária</td>
        <td class="col-highlight-total"><strong>${formatCurrency(res.grossSalary)}</strong></td>
      </tr>
    `;
  }

  // 2. Tabela de Deduções
  if (tableDeducoesBody) {
    const dependentesText =
      res.dependentsCount > 0
        ? `${res.dependentsCount} dependente(s) × ${formatCurrency(DEDUCAO_POR_DEPENDENTE_MENSAL)}/mês`
        : 'Nenhum dependente informado';

    tableDeducoesBody.innerHTML = `
      <tr class="table-row-highlight">
        <td><strong>Previdência Oficial (INSS)</strong></td>
        <td>Desconto progressivo automático (${formatPercent(res.inssEffectiveRate, 2)} efetivo)</td>
        <td class="col-highlight-profit"><strong>${formatCurrency(res.inssDiscount)}</strong></td>
      </tr>
      <tr>
        <td><strong>Dedução por Dependentes</strong></td>
        <td>${dependentesText}</td>
        <td>${formatCurrency(res.dependentsDeduction)}</td>
      </tr>
      <tr>
        <td><strong>Pensão Alimentícia</strong></td>
        <td>Valor mensal fixado judicialmente</td>
        <td>${formatCurrency(res.alimonyExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas Médicas</strong></td>
        <td>Gastos com saúde, planos e consultas</td>
        <td>${formatCurrency(res.medicalExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas com Ensino</strong></td>
        <td>Instrução, escolas, faculdades e cursos</td>
        <td>${formatCurrency(res.educationExpenses)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total Geral de Deduções</strong></td>
        <td>Soma do INSS e demais deduções legais</td>
        <td class="col-highlight-profit"><strong>${formatCurrency(res.totalDeductions)}</strong></td>
      </tr>
    `;
  }

  // 3. Tabela de Base de Cálculo, Alíquota e Imposto
  if (tableCalculoBody) {
    const statusIsencao = res.isExempt
      ? '<span style="color: var(--positive); font-weight: 700;">Isento de IRRF</span>'
      : `<span style="color: var(--ink); font-weight: 700;">${res.faixa.label}</span>`;

    const parcelaTexto =
      res.deductionParcel > 0
        ? formatCurrency(res.deductionParcel)
        : 'R$ 0,00 (Faixa Isenta)';

    tableCalculoBody.innerHTML = `
      <tr>
        <td><strong>Base de Cálculo do Imposto</strong></td>
        <td>Salário Bruto (${formatCurrency(res.grossSalary)}) – Deduções Totais (${formatCurrency(res.totalDeductions)})</td>
        <td class="col-highlight-total"><strong>${formatCurrency(res.taxableBase)}</strong></td>
      </tr>
      <tr>
        <td><strong>Faixa da Tabela Progressiva</strong></td>
        <td>Enquadramento pela base de cálculo</td>
        <td>${statusIsencao}</td>
      </tr>
      <tr>
        <td><strong>Alíquota Nominal da Faixa</strong></td>
        <td>Percentual aplicado sobre a base de cálculo</td>
        <td><strong>${formatPercent(res.aliquotaNominal, 1)}</strong></td>
      </tr>
      <tr>
        <td><strong>Parcela a Deduzir</strong></td>
        <td>Abatimento legal correspondente à faixa</td>
        <td>${parcelaTexto}</td>
      </tr>
      <tr class="table-row-highlight">
        <td><strong>Imposto Retido na Fonte (IRRF)</strong></td>
        <td>(Base de Cálculo × Alíquota) – Parcela a Deduzir</td>
        <td class="col-highlight-profit" style="font-size: 16px;"><strong>${formatCurrency(res.taxDue)}</strong></td>
      </tr>
      <tr>
        <td><strong>Alíquota Efetiva do IRRF</strong></td>
        <td>Percentual do imposto retido sobre o salário bruto total</td>
        <td><strong>${formatPercent(res.effectiveRate, 2)}</strong></td>
      </tr>
      <tr>
        <td><strong>Total Descontado em Folha</strong></td>
        <td>Desconto do INSS (${formatCurrency(res.inssDiscount)}) + IRRF (${formatCurrency(res.taxDue)})</td>
        <td class="col-highlight-profit"><strong>${formatCurrency(res.totalMandatoryDiscounts)}</strong></td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Salário Líquido Estimado</strong></td>
        <td>Renda bruta mensal menos os descontos obrigatórios (INSS + IRRF)</td>
        <td class="col-highlight-total" style="font-size: 16px;"><strong>${formatCurrency(res.netSalary)}</strong></td>
      </tr>
    `;
  }
}

/**
 * Executa a simulação e atualiza contadores e tabelas
 */
function executeSimulation(animateReveal = false): void {
  const input = readFormInputs();
  currentResult = calculateImpostoRenda(input);

  // Atualiza o badge do card Hero
  if (kpiFaixaBadge) {
    if (currentResult.isExempt) {
      kpiFaixaBadge.textContent = 'Isento de IRRF';
      kpiFaixaBadge.className = 'lime-chip';
    } else {
      kpiFaixaBadge.textContent = `Faixa ${currentResult.faixa.faixaIndex} (${formatPercent(currentResult.aliquotaNominal, 1)})`;
      kpiFaixaBadge.className = 'lime-chip';
    }
  }

  // Atualiza o texto resumo do card Hero
  if (kpiSummaryText) {
    if (currentResult.grossSalary === 0) {
      kpiSummaryText.textContent = 'Informe sua renda mensal para calcular a retenção.';
    } else if (currentResult.isExempt) {
      kpiSummaryText.textContent = `Base de ${formatCurrency(
        currentResult.taxableBase
      )} isenta de IRRF (INSS de ${formatCurrency(currentResult.inssDiscount)} deduzido).`;
    } else {
      kpiSummaryText.textContent = `Alíquota efetiva de ${formatPercent(
        currentResult.effectiveRate,
        2
      )} sobre a renda bruta de ${formatCurrency(currentResult.grossSalary)} (INSS: ${formatCurrency(currentResult.inssDiscount)}).`;
    }
  }

  // Anima os números dos KPIs
  impostoRendaAnimManager.animateCounters(
    currentResult.taxDue,
    currentResult.grossSalary,
    currentResult.inssDiscount,
    currentResult.totalDeductions,
    currentResult.taxableBase,
    currentResult.effectiveRate,
    currentResult.netSalary
  );

  // Renderiza as 3 tabelas
  renderBreakdownTables(currentResult);

  if (animateReveal) {
    impostoRendaAnimManager.animateResultsReveal();
  }
}

/**
 * Limpa todos os campos para 0 e recalcula
 */
function clearAll(): void {
  attachCurrencyMask(grossSalaryInput, 0);
  dependentsInput.value = '0';
  attachCurrencyMask(educationInput, 0);
  attachCurrencyMask(alimonyInput, 0);
  attachCurrencyMask(medicalInput, 0);

  clearShareParamsFromUrl();
  executeSimulation(false);
}

function init(): void {
  // Configura navegação e tema
  setupNavbar();

  // Inicializa todos os campos monetários com 0
  attachCurrencyMask(grossSalaryInput, 0);
  dependentsInput.value = '0';
  attachCurrencyMask(educationInput, 0);
  attachCurrencyMask(alimonyInput, 0);
  attachCurrencyMask(medicalInput, 0);

  // Previne valores negativos no input de dependentes
  dependentsInput.addEventListener('input', () => {
    const val = parseIntegerInput(dependentsInput.value);
    dependentsInput.value = String(Math.max(0, val));
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    executeSimulation(true);
  });

  btnClear?.addEventListener('click', clearAll);

  // Configura Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Apuração de Imposto de Renda Retido na Fonte (IRRF)',
    ensureCalculated: () => {
      if (!currentResult) executeSimulation(false);
    },
    getSummary: () => {
      const input = readFormInputs();
      return `Renda Bruta: ${formatCurrency(input.grossSalary)} • Dependentes: ${input.dependentsCount}`;
    },
  });

  // Configura Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) executeSimulation(false);
    },
    getPayload: () => {
      if (!currentResult) return null;
      const gross = currentResult.grossSalary;
      const netPct = gross > 0 ? (currentResult.netSalary / gross) * 100 : 0;
      const inssPct = gross > 0 ? (currentResult.inssDiscount / gross) * 100 : 0;
      const irPct = gross > 0 ? (currentResult.taxDue / gross) * 100 : 0;

      return {
        badge: 'Imposto de Renda',
        title: 'Apuração Mensal de IRRF & INSS',
        heroLabel: 'Salário Líquido Estimado',
        heroValue: formatCurrency(currentResult.netSalary),
        heroSubtitle: currentResult.isExempt
          ? 'Isento de retenção de Imposto de Renda na fonte'
          : `Alíquota efetiva de IRRF: ${formatPercent(currentResult.effectiveRate, 2)} (${currentResult.faixa.label})`,
        proportionBar:
          gross > 0
            ? [
                { label: 'Líquido', pct: netPct, color: '#d7f58b' },
                { label: 'INSS', pct: inssPct, color: '#528a74' },
                { label: 'IRRF', pct: irPct, color: '#fb7185' },
              ]
            : undefined,
        metrics: [
          { label: 'Renda Bruta', value: formatCurrency(gross) },
          { label: 'INSS', value: formatCurrency(currentResult.inssDiscount) },
          {
            label: 'IRRF Retido',
            value: formatCurrency(currentResult.taxDue),
            accent: currentResult.taxDue > 0 ? 'danger' : 'lime',
          },
        ],
        paramsLine: `Bruto: ${formatCurrency(gross)} • Dependentes: ${currentResult.dependentsCount} • Deduções Totais: ${formatCurrency(currentResult.totalDeductions)}`,
        fileSlug: 'imposto-de-renda',
      };
    },
  });

  // Inicializa animações de entrada
  impostoRendaAnimManager.initEntranceAnimations();

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'Salário R$ 4.500',
      apply: () => {
        grossSalaryInput.value = formatCurrencyInputValue(4500);
        dependentsInput.value = '0';
        educationInput.value = formatCurrencyInputValue(0);
        alimonyInput.value = formatCurrencyInputValue(0);
        medicalInput.value = formatCurrencyInputValue(0);
        executeSimulation(true);
      },
    },
    {
      label: 'Salário R$ 7.500 + 1 dep.',
      apply: () => {
        grossSalaryInput.value = formatCurrencyInputValue(7500);
        dependentsInput.value = '1';
        educationInput.value = formatCurrencyInputValue(0);
        alimonyInput.value = formatCurrencyInputValue(0);
        medicalInput.value = formatCurrencyInputValue(0);
        executeSimulation(true);
      },
    },
    {
      label: 'Salário R$ 15.000 + 2 dep.',
      apply: () => {
        grossSalaryInput.value = formatCurrencyInputValue(15000);
        dependentsInput.value = '2';
        educationInput.value = formatCurrencyInputValue(0);
        alimonyInput.value = formatCurrencyInputValue(0);
        medicalInput.value = formatCurrencyInputValue(450);
        executeSimulation(true);
      },
    },
  ]);

  // Configura Link Compartilhável (Query Params)
  const hydratedFromUrl = setupShareUrl({
    getParams: () => {
      const input = readFormInputs();
      return {
        renda: input.grossSalary,
        dep: input.dependentsCount,
        ensino: input.educationExpenses > 0 ? input.educationExpenses : null,
        pensao: input.alimonyExpenses > 0 ? input.alimonyExpenses : null,
        saude: input.medicalExpenses > 0 ? input.medicalExpenses : null,
      };
    },
    applyParams: (params) => {
      const renda = readNumberParam(params, 'renda');
      const dep = readIntParam(params, 'dep');
      const ensino = readNumberParam(params, 'ensino');
      const pensao = readNumberParam(params, 'pensao');
      const saude = readNumberParam(params, 'saude');

      let changed = false;
      if (renda !== null) {
        grossSalaryInput.value = formatCurrencyInputValue(renda);
        changed = true;
      }
      if (dep !== null) {
        dependentsInput.value = String(dep);
        changed = true;
      }
      if (ensino !== null) {
        educationInput.value = formatCurrencyInputValue(ensino);
        changed = true;
      }
      if (pensao !== null) {
        alimonyInput.value = formatCurrencyInputValue(pensao);
        changed = true;
      }
      if (saude !== null) {
        medicalInput.value = formatCurrencyInputValue(saude);
        changed = true;
      }
      return changed;
    },
    onAfterHydrate: () => executeSimulation(true),
  });

  // Simulação inicial com campos zerados (se não veio de link compartilhado)
  if (!hydratedFromUrl) {
    executeSimulation(false);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
