import { attachCurrencyMask, formatCurrencyInputValue, parseCurrencyInput } from './utils/masks';
import { formatCurrency } from './utils/formatters';
import { calculateCompoundInterest } from './services/calculator';
import { chartManager } from './charts/chartManager';
import { animManager } from './animations/animManager';
import { setupNavbar } from './utils/navbar';
import { setupPdfExport } from './utils/pdfExport';
import { setupShareCardImage } from './utils/shareCardImage';
import { setupScenarioCompare, type ScenarioCompareController } from './utils/scenarioCompare';
import { setupPresetChips } from './utils/uiPolish';
import { bindTactileSlider, type TactileSliderController } from './utils/tactileSlider';
import {
  clearShareParamsFromUrl,
  readIntParam,
  readNumberParam,
  readStringParam,
  setupShareUrl,
} from './utils/shareUrl';
import {
  RateFrequency,
  PeriodType,
  SimulationInput,
  SimulationResult,
  TableGrouping,
} from './types/finance';

// Elementos do DOM
const form = document.getElementById('calc-form') as HTMLFormElement;
const initialValueInput = document.getElementById('initial-value') as HTMLInputElement;
const monthlyDepositInput = document.getElementById('monthly-deposit') as HTMLInputElement;
const interestRateInput = document.getElementById('interest-rate') as HTMLInputElement;
const rateFrequencySelect = document.getElementById('rate-frequency') as HTMLSelectElement;
const periodInput = document.getElementById('period') as HTMLInputElement;
const periodTypeSelect = document.getElementById('period-type') as HTMLSelectElement;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement;

// Tabela e Toggles
const toggleMonthlyBtn = document.getElementById('toggle-monthly') as HTMLButtonElement;
const toggleYearlyBtn = document.getElementById('toggle-yearly') as HTMLButtonElement;
const tableHeaderPeriod = document.getElementById('th-period') as HTMLTableCellElement;
const tableBody = document.getElementById('table-body') as HTMLTableSectionElement;

// Estado da Aplicação
let currentResult: SimulationResult | null = null;
let currentTableGrouping: TableGrouping = 'months';
let syncSliders: () => void = () => {};
let scenarioCompare: ScenarioCompareController | null = null;

/**
 * Renderiza as linhas da tabela de amortização com base no agrupamento (mês ou ano)
 */
function renderTable(result: SimulationResult, grouping: TableGrouping): void {
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (grouping === 'years') {
    tableHeaderPeriod.textContent = 'Ano';
    const fragment = document.createDocumentFragment();

    result.yearlyRecords.forEach((record) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>Ano ${record.year}</strong></td>
        <td class="col-highlight-profit">${formatCurrency(record.interestYear)}</td>
        <td>${formatCurrency(record.totalInvested)}</td>
        <td class="col-highlight-profit">${formatCurrency(record.totalInterest)}</td>
        <td class="col-highlight-total">${formatCurrency(record.accumulated)}</td>
      `;
      fragment.appendChild(tr);
    });

    tableBody.appendChild(fragment);
  } else {
    tableHeaderPeriod.textContent = 'Mês';
    const fragment = document.createDocumentFragment();

    result.monthlyRecords.forEach((record) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>Mês ${record.period} <span style="color: var(--text-subtle); font-size: 0.75rem;">(Ano ${record.year})</span></td>
        <td class="col-highlight-profit">${formatCurrency(record.interestMonth)}</td>
        <td>${formatCurrency(record.totalInvested)}</td>
        <td class="col-highlight-profit">${formatCurrency(record.totalInterest)}</td>
        <td class="col-highlight-total">${formatCurrency(record.accumulated)}</td>
      `;
      fragment.appendChild(tr);
    });

    tableBody.appendChild(fragment);
  }
}

/**
 * Lê os dados dos inputs e retorna o objeto formatado
 */
function getFormData(): SimulationInput {
  const initialValue = parseCurrencyInput(initialValueInput.value);
  const monthlyDeposit = parseCurrencyInput(monthlyDepositInput.value);
  const interestRate = parseFloat(interestRateInput.value) || 0;
  const rateFrequency = rateFrequencySelect.value as RateFrequency;
  const period = parseInt(periodInput.value, 10) || 1;
  const periodType = periodTypeSelect.value as PeriodType;

  return {
    initialValue,
    monthlyDeposit,
    interestRate,
    rateFrequency,
    period,
    periodType,
  };
}

/**
 * Executa a simulação e atualiza a interface
 */
function executeSimulation(instant = false): void {
  const input = getFormData();
  currentResult = calculateCompoundInterest(input);

  // Anima números nos KPI Cards via GSAP
  animManager.animateKpiCounters(
    currentResult.totalInvested,
    currentResult.totalInterest,
    currentResult.totalFinal
  );

  // Atualiza gráficos Chart.js (modo instantâneo evita flicker durante arrasto de slider)
  const preferYearly = currentTableGrouping === 'years' || currentResult.totalMonths > 36;
  chartManager.updateCharts(currentResult, preferYearly, instant);

  // Renderiza tabela
  renderTable(currentResult, currentTableGrouping);

  // Atualiza deltas de comparação Cenário A vs. B ao vivo
  scenarioCompare?.update();
}

/**
 * Limpa todos os campos e reseta os resultados
 */
function clearAll(): void {
  initialValueInput.value = '';
  monthlyDepositInput.value = '';
  attachCurrencyMask(initialValueInput, 0);
  attachCurrencyMask(monthlyDepositInput, 0);

  interestRateInput.value = '10';
  rateFrequencySelect.value = 'yearly';
  periodInput.value = '5';
  periodTypeSelect.value = 'years';

  currentResult = null;
  animManager.animateReset();
  if (tableBody) tableBody.innerHTML = '';
  chartManager.destroy();
  clearShareParamsFromUrl();
  scenarioCompare?.clear();
  syncSliders();
}

/**
 * Configuração dos botões de alternância da tabela
 */
function setupTableToggles(): void {
  toggleMonthlyBtn.addEventListener('click', () => {
    if (currentTableGrouping === 'months') return;
    currentTableGrouping = 'months';
    toggleMonthlyBtn.classList.add('active');
    toggleYearlyBtn.classList.remove('active');

    if (currentResult) {
      renderTable(currentResult, 'months');
      chartManager.updateCharts(currentResult, false);
    }
  });

  toggleYearlyBtn.addEventListener('click', () => {
    if (currentTableGrouping === 'years') return;
    currentTableGrouping = 'years';
    toggleYearlyBtn.classList.add('active');
    toggleMonthlyBtn.classList.remove('active');

    if (currentResult) {
      renderTable(currentResult, 'years');
      chartManager.updateCharts(currentResult, true);
    }
  });
}

/**
 * Inicialização da Aplicação
 */
function init(): void {
  // 0. Configura a navegação (Dark Mode & Menu Hambúrguer)
  setupNavbar();

  // 1. Aplica máscaras monetárias aos inputs com valores zerados
  attachCurrencyMask(initialValueInput, 0);
  attachCurrencyMask(monthlyDepositInput, 0);
  interestRateInput.value = '0';
  periodInput.value = '0';

  // 2. Inicializa eventos de formulário
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    executeSimulation();
  });

  btnClear.addEventListener('click', () => {
    clearAll();
  });

  // 3. Configura Sliders Táteis com cálculo ao vivo (60fps)
  const monthlySlider: TactileSliderController = bindTactileSlider({
    sliderEl: document.getElementById('slider-monthly-deposit') as HTMLInputElement | null,
    inputEl: monthlyDepositInput,
    parseInput: parseCurrencyInput,
    formatToInput: (val) => formatCurrencyInputValue(val),
    onLiveChange: () => executeSimulation(true),
  });

  const rateSlider: TactileSliderController = bindTactileSlider({
    sliderEl: document.getElementById('slider-interest-rate') as HTMLInputElement | null,
    inputEl: interestRateInput,
    parseInput: (raw) => parseFloat(raw) || 0,
    formatToInput: (val) => String(Number(val.toFixed(2))),
    onLiveChange: () => executeSimulation(true),
  });

  const periodSlider: TactileSliderController = bindTactileSlider({
    sliderEl: document.getElementById('slider-period') as HTMLInputElement | null,
    inputEl: periodInput,
    parseInput: (raw) => parseInt(raw, 10) || 1,
    formatToInput: (val) => String(Math.round(val)),
    onLiveChange: () => executeSimulation(true),
  });

  const updateRateSliderBounds = (): void => {
    if (rateFrequencySelect.value === 'monthly') {
      rateSlider.setBounds({ min: 0, max: 4, step: 0.1, minLabel: '0%', maxLabel: '4% a.m.' });
    } else {
      rateSlider.setBounds({ min: 0, max: 30, step: 0.5, minLabel: '0%', maxLabel: '30% a.a.' });
    }
  };

  const updatePeriodSliderBounds = (): void => {
    if (periodTypeSelect.value === 'months') {
      periodSlider.setBounds({ min: 1, max: 120, step: 1, minLabel: '1 mês', maxLabel: '120 meses' });
    } else {
      periodSlider.setBounds({ min: 1, max: 40, step: 1, minLabel: '1 ano', maxLabel: '40 anos' });
    }
  };

  syncSliders = () => {
    updateRateSliderBounds();
    updatePeriodSliderBounds();
    monthlySlider.syncFromInput();
  };

  rateFrequencySelect.addEventListener('change', () => {
    updateRateSliderBounds();
    executeSimulation(true);
  });

  periodTypeSelect.addEventListener('change', () => {
    updatePeriodSliderBounds();
    executeSimulation(true);
  });

  // 4. Configura alternador de visualização da tabela
  setupTableToggles();

  // 4. Inicia animações de entrada GSAP
  animManager.initEntranceAnimations();

  // 5. Configura Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Simulação de Juros Compostos',
    ensureCalculated: () => {
      if (!currentResult) executeSimulation();
    },
    getSummary: () => {
      const input = getFormData();
      const rateLabel = input.rateFrequency === 'yearly' ? '% a.a.' : '% a.m.';
      const periodLabel = input.periodType === 'years' ? 'anos' : 'meses';
      return `Inicial: ${formatCurrency(input.initialValue)} • Mensal: ${formatCurrency(input.monthlyDeposit)} • ${input.interestRate}${rateLabel} • ${input.period} ${periodLabel}`;
    },
    renderChartsForPrint: () => {
      if (currentResult) {
        const preferYearly = currentTableGrouping === 'years' || currentResult.totalMonths > 36;
        chartManager.renderChartsForPrint(currentResult, preferYearly);
      }
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) {
        const preferYearly = currentTableGrouping === 'years' || currentResult.totalMonths > 36;
        chartManager.updateCharts(currentResult, preferYearly);
      }
    },
  });

  // 5b. Configura Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) executeSimulation();
    },
    getPayload: () => {
      if (!currentResult) return null;
      const input = getFormData();
      const rateLabel = input.rateFrequency === 'yearly' ? '% a.a.' : '% a.m.';
      const periodLabel = input.periodType === 'years' ? 'anos' : 'meses';
      const yieldPct =
        currentResult.totalInvested > 0
          ? (currentResult.totalInterest / currentResult.totalInvested) * 100
          : 0;
      const investedShare =
        currentResult.totalFinal > 0
          ? (currentResult.totalInvested / currentResult.totalFinal) * 100
          : 0;
      const interestShare = Math.max(0, 100 - investedShare);

      return {
        badge: 'Juros Compostos',
        title: 'Projeção de Crescimento Patrimonial',
        heroLabel: 'Valor Total Final',
        heroValue: formatCurrency(currentResult.totalFinal),
        heroSubtitle:
          currentResult.totalInterest > 0
            ? `+${yieldPct.toFixed(1).replace('.', ',')}% de rendimento acumulado sobre o capital investido`
            : 'Simulação pronta para comparar aportes e juros no tempo',
        proportionBar:
          currentResult.totalFinal > 0
            ? [
                { label: 'Investido', pct: investedShare, color: '#528a74' },
                { label: 'Juros', pct: interestShare, color: '#d7f58b' },
              ]
            : undefined,
        metrics: [
          { label: 'Total Investido', value: formatCurrency(currentResult.totalInvested) },
          { label: 'Total em Juros', value: formatCurrency(currentResult.totalInterest), accent: 'lime' },
          { label: 'Prazo', value: `${input.period} ${periodLabel}` },
        ],
        paramsLine: `Inicial: ${formatCurrency(input.initialValue)} • Aporte: ${formatCurrency(input.monthlyDeposit)}/mês • Taxa: ${input.interestRate}${rateLabel} • ${input.period} ${periodLabel}`,
        fileSlug: 'juros-compostos',
      };
    },
  });

  // 5c. Configura Comparador Cenário A vs. B com Delta Visual ao Vivo
  scenarioCompare = setupScenarioCompare({
    ensureCalculated: () => {
      if (!currentResult) executeSimulation();
    },
    getSnapshot: () => {
      if (!currentResult) return null;
      const input = getFormData();
      const rateLabel = input.rateFrequency === 'yearly' ? '% a.a.' : '% a.m.';
      const periodLabel = input.periodType === 'years' ? 'anos' : 'meses';
      return {
        summary: `Inicial ${formatCurrency(input.initialValue)} • Aporte ${formatCurrency(input.monthlyDeposit)}/mês • ${input.interestRate}${rateLabel} • ${input.period} ${periodLabel}`,
        metrics: [
          {
            elementId: 'kpi-invested',
            value: currentResult.totalInvested,
            format: 'currency',
            betterWhen: 'neutral',
          },
          {
            elementId: 'kpi-interest',
            value: currentResult.totalInterest,
            format: 'currency',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-final',
            value: currentResult.totalFinal,
            format: 'currency',
            betterWhen: 'higher',
          },
        ],
      };
    },
  });

  // 5d. Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'R$ 500/mês · 10 anos',
      apply: () => {
        initialValueInput.value = formatCurrencyInputValue(1000);
        monthlyDepositInput.value = formatCurrencyInputValue(500);
        interestRateInput.value = '12';
        rateFrequencySelect.value = 'yearly';
        periodInput.value = '10';
        periodTypeSelect.value = 'years';
        syncSliders();
        executeSimulation();
      },
    },
    {
      label: 'Rumo ao 1º Milhão',
      apply: () => {
        initialValueInput.value = formatCurrencyInputValue(10000);
        monthlyDepositInput.value = formatCurrencyInputValue(1500);
        interestRateInput.value = '12';
        rateFrequencySelect.value = 'yearly';
        periodInput.value = '18';
        periodTypeSelect.value = 'years';
        syncSliders();
        executeSimulation();
      },
    },
    {
      label: 'Longo Prazo · 30 anos',
      apply: () => {
        initialValueInput.value = formatCurrencyInputValue(5000);
        monthlyDepositInput.value = formatCurrencyInputValue(1000);
        interestRateInput.value = '11';
        rateFrequencySelect.value = 'yearly';
        periodInput.value = '30';
        periodTypeSelect.value = 'years';
        syncSliders();
        executeSimulation();
      },
    },
  ]);

  // 6. Redesenha gráficos ao alternar o tema
  window.addEventListener('theme-changed', () => {
    if (currentResult) {
      const preferYearly = currentTableGrouping === 'years' || currentResult.totalMonths > 36;
      chartManager.updateCharts(currentResult, preferYearly);
    }
  });

  // 7. Configura Link Compartilhável (Query Params) e hidrata se houver parâmetros na URL
  const hydratedFromUrl = setupShareUrl({
    getParams: () => {
      const input = getFormData();
      return {
        inicial: input.initialValue,
        mensal: input.monthlyDeposit,
        taxa: input.interestRate,
        freq: input.rateFrequency,
        prazo: input.period,
        un: input.periodType,
        tabela: currentTableGrouping,
      };
    },
    applyParams: (params) => {
      const inicial = readNumberParam(params, 'inicial');
      const mensal = readNumberParam(params, 'mensal');
      const taxa = readNumberParam(params, 'taxa');
      const freq = readStringParam(params, 'freq');
      const prazo = readIntParam(params, 'prazo');
      const un = readStringParam(params, 'un');
      const tabela = readStringParam(params, 'tabela');

      let changed = false;
      if (inicial !== null) {
        initialValueInput.value = formatCurrencyInputValue(inicial);
        changed = true;
      }
      if (mensal !== null) {
        monthlyDepositInput.value = formatCurrencyInputValue(mensal);
        changed = true;
      }
      if (taxa !== null) {
        interestRateInput.value = String(taxa);
        changed = true;
      }
      if (freq === 'monthly' || freq === 'yearly') {
        rateFrequencySelect.value = freq;
        changed = true;
      }
      if (prazo !== null && prazo > 0) {
        periodInput.value = String(prazo);
        changed = true;
      }
      if (un === 'months' || un === 'years') {
        periodTypeSelect.value = un;
        changed = true;
      }
      if (tabela === 'months' || tabela === 'years') {
        currentTableGrouping = tabela;
        toggleMonthlyBtn?.classList.toggle('active', tabela === 'months');
        toggleYearlyBtn?.classList.toggle('active', tabela === 'years');
      }
      return changed;
    },
    onAfterHydrate: () => {
      syncSliders();
      executeSimulation();
    },
  });

  // 8. Executa a primeira simulação inicial (caso não tenha sido hidratada da URL)
  if (!hydratedFromUrl) {
    syncSliders();
    executeSimulation();
  }
}

// Inicializa quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
