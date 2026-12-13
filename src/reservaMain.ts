import { attachCurrencyMask, formatCurrencyInputValue, parseCurrencyInput } from './utils/masks';
import { formatCurrency, formatPercent } from './utils/formatters';
import { calculateEmergencyReserve } from './services/reservaCalculator';
import { reservaChartManager } from './charts/reservaChartManager';
import { reservaAnimManager } from './animations/reservaAnimManager';
import { setupNavbar } from './utils/navbar';
import { setupPdfExport } from './utils/pdfExport';
import { setupShareCardImage } from './utils/shareCardImage';
import { setupPresetChips } from './utils/uiPolish';
import { bindTactileSlider, type TactileSliderController } from './utils/tactileSlider';
import {
  clearShareParamsFromUrl,
  readNumberParam,
  readStringParam,
  setupShareUrl,
} from './utils/shareUrl';
import type {
  WorkModel,
  ReservaInput,
  ReservaResult,
} from './types/reserva';

// Elementos do DOM
const form = document.getElementById('reserva-form') as HTMLFormElement;
const workModelSelect = document.getElementById('work-model') as HTMLSelectElement;
const salaryInput = document.getElementById('monthly-salary') as HTMLInputElement;
const expensesInput = document.getElementById('monthly-expenses') as HTMLInputElement;
const savingsInput = document.getElementById('monthly-savings') as HTMLInputElement;
const currentSavingsInput = document.getElementById('current-savings') as HTMLInputElement;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement;

// Tabela e Toggles
const toggleMonthlyBtn = document.getElementById('toggle-monthly') as HTMLButtonElement;
const toggleYearlyBtn = document.getElementById('toggle-yearly') as HTMLButtonElement;
const tableHeaderPeriod = document.getElementById('th-period') as HTMLTableCellElement;
const tableBody = document.getElementById('table-body') as HTMLTableSectionElement;

let currentResult: ReservaResult | null = null;
let currentGrouping: 'months' | 'years' = 'months';
let syncSavingsSlider: () => void = () => {};

/**
 * Renderiza as linhas da tabela de evolução da reserva
 */
function renderTable(result: ReservaResult, grouping: 'months' | 'years'): void {
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (grouping === 'years') {
    tableHeaderPeriod.textContent = 'Ano';
    const fragment = document.createDocumentFragment();

    result.yearlyRecords.forEach((record) => {
      const tr = document.createElement('tr');
      const badgeStatus = record.isTargetReached
        ? '<span style="color: var(--positive); font-weight: 700;">Meta Atingida!</span>'
        : formatCurrency(record.remainingToTarget);

      tr.innerHTML = `
        <td><strong>Ano ${record.year}</strong></td>
        <td>${formatCurrency(record.totalDepositedYear)}</td>
        <td class="col-highlight-total">${formatCurrency(record.accumulated)}</td>
        <td class="col-highlight-profit">${formatPercent(record.percentReached, 1)}</td>
        <td>${badgeStatus}</td>
      `;
      fragment.appendChild(tr);
    });

    tableBody.appendChild(fragment);
  } else {
    tableHeaderPeriod.textContent = 'Mês';
    const fragment = document.createDocumentFragment();

    result.monthlyRecords.forEach((record) => {
      const tr = document.createElement('tr');
      const badgeStatus = record.isTargetReached
        ? '<span style="color: var(--positive); font-weight: 700;">Meta Atingida!</span>'
        : formatCurrency(record.remainingToTarget);

      tr.innerHTML = `
        <td>Mês ${record.month} <span style="color: var(--muted); font-size: 11px;">(Ano ${record.year})</span></td>
        <td>${formatCurrency(record.deposit)}</td>
        <td class="col-highlight-total">${formatCurrency(record.accumulated)}</td>
        <td class="col-highlight-profit">${formatPercent(record.percentReached, 1)}</td>
        <td>${badgeStatus}</td>
      `;
      fragment.appendChild(tr);
    });

    tableBody.appendChild(fragment);
  }
}

function getFormData(): ReservaInput {
  return {
    workModel: workModelSelect.value as WorkModel,
    monthlySalary: parseCurrencyInput(salaryInput.value),
    monthlyExpenses: parseCurrencyInput(expensesInput.value),
    monthlySavings: parseCurrencyInput(savingsInput.value),
    currentSavings: parseCurrencyInput(currentSavingsInput.value),
  };
}

function executeSimulation(instant = false): void {
  const input = getFormData();
  currentResult = calculateEmergencyReserve(input);

  // Anima contadores dos KPIs via GSAP
  reservaAnimManager.animateCounters(
    currentResult.targetReserve,
    currentResult.monthsToTarget,
    currentResult.savingsRate
  );

  // Atualiza gráficos Chart.js
  const preferYearly = currentGrouping === 'years' || currentResult.monthlyRecords.length > 36;
  reservaChartManager.updateCharts(currentResult, preferYearly, instant);

  // Renderiza tabela
  renderTable(currentResult, currentGrouping);
}

function clearAll(): void {
  salaryInput.value = '';
  expensesInput.value = '';
  savingsInput.value = '';
  currentSavingsInput.value = '';

  attachCurrencyMask(salaryInput, 0);
  attachCurrencyMask(expensesInput, 0);
  attachCurrencyMask(savingsInput, 0);
  attachCurrencyMask(currentSavingsInput, 0);

  workModelSelect.value = 'clt';

  currentResult = null;
  reservaAnimManager.animateReset();
  if (tableBody) tableBody.innerHTML = '';
  reservaChartManager.destroy();
  clearShareParamsFromUrl();
  syncSavingsSlider();
}

function setupTableToggles(): void {
  toggleMonthlyBtn?.addEventListener('click', () => {
    if (currentGrouping === 'months') return;
    currentGrouping = 'months';
    toggleMonthlyBtn.classList.add('active');
    toggleYearlyBtn.classList.remove('active');

    if (currentResult) {
      renderTable(currentResult, 'months');
      reservaChartManager.updateCharts(currentResult, false);
    }
  });

  toggleYearlyBtn?.addEventListener('click', () => {
    if (currentGrouping === 'years') return;
    currentGrouping = 'years';
    toggleYearlyBtn.classList.add('active');
    toggleMonthlyBtn.classList.remove('active');

    if (currentResult) {
      renderTable(currentResult, 'years');
      reservaChartManager.updateCharts(currentResult, true);
    }
  });
}

function init(): void {
  // Configura a navegação (Dark Mode & Menu Hambúrguer)
  setupNavbar();

  // Inicializa todos os campos de entrada rigorosamente com 0
  attachCurrencyMask(salaryInput, 0);
  attachCurrencyMask(expensesInput, 0);
  attachCurrencyMask(savingsInput, 0);
  attachCurrencyMask(currentSavingsInput, 0);

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    executeSimulation();
  });

  btnClear?.addEventListener('click', clearAll);

  setupTableToggles();
  reservaAnimManager.initEntranceAnimations();

  // Redesenha gráficos se o tema for alternado
  window.addEventListener('theme-changed', () => {
    if (currentResult) {
      const preferYearly = currentGrouping === 'years' || currentResult.monthlyRecords.length > 36;
      reservaChartManager.updateCharts(currentResult, preferYearly);
    }
  });

  // Configura Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Planejamento de Reserva de Emergência',
    ensureCalculated: () => {
      if (!currentResult) executeSimulation();
    },
    getSummary: () => {
      const input = getFormData();
      const perfilMap: Record<WorkModel, string> = {
        clt: 'CLT (6m)',
        servidor_publico: 'Servidor Público (3m)',
        autonomo: 'Autônomo/MEI (12m)',
      };
      return `Perfil: ${perfilMap[input.workModel]} • Custo Fixo: ${formatCurrency(input.monthlyExpenses)} • Aporte: ${formatCurrency(input.monthlySavings)}/mês`;
    },
    renderChartsForPrint: () => {
      if (currentResult) {
        const preferYearly = currentGrouping === 'years' || currentResult.monthlyRecords.length > 36;
        reservaChartManager.renderChartsForPrint(currentResult, preferYearly);
      }
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) {
        const preferYearly = currentGrouping === 'years' || currentResult.monthlyRecords.length > 36;
        reservaChartManager.updateCharts(currentResult, preferYearly);
      }
    },
  });

  // Configura Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) executeSimulation();
    },
    getPayload: () => {
      if (!currentResult) return null;
      const input = getFormData();
      const modelLabel =
        input.workModel === 'servidor_publico'
          ? 'Servidor Público'
          : input.workModel === 'autonomo'
            ? 'Autônomo / MEI'
            : 'CLT';
      const reachedPct =
        currentResult.targetReserve > 0
          ? Math.min(100, (currentResult.currentSavings / currentResult.targetReserve) * 100)
          : 0;
      const remainingPct = Math.max(0, 100 - reachedPct);
      const timeLabel =
        currentResult.neededAmount <= 0
          ? 'Meta já atingida'
          : currentResult.monthsToTarget > 0
            ? `${currentResult.monthsToTarget} ${currentResult.monthsToTarget === 1 ? 'mês' : 'meses'}`
            : 'Sem aporte';

      return {
        badge: 'Reserva de Emergência',
        title: `Colchão de Segurança • Perfil ${modelLabel}`,
        heroLabel: 'Meta Ideal da Reserva',
        heroValue: formatCurrency(currentResult.targetReserve),
        heroSubtitle: `Cobertura recomendada de ${currentResult.recommendedMonths} meses de custo fixo mensal`,
        proportionBar:
          currentResult.targetReserve > 0
            ? [
                { label: 'Já Acumulado', pct: reachedPct, color: '#d7f58b' },
                { label: 'Falta Acumular', pct: remainingPct, color: '#476e5e' },
              ]
            : undefined,
        metrics: [
          { label: 'Tempo Estimado', value: timeLabel, accent: 'lime' },
          { label: 'Aporte Mensal', value: formatCurrency(input.monthlySavings) },
          { label: 'Taxa Poupança', value: formatPercent(currentResult.savingsRate, 1) },
        ],
        paramsLine: `${modelLabel} • Custo Fixo: ${formatCurrency(input.monthlyExpenses)}/mês • Saldo Atual: ${formatCurrency(currentResult.currentSavings)}`,
        fileSlug: 'reserva-emergencia',
      };
    },
  });

  // Configura Slider Tátil de Aporte Mensal com cálculo ao vivo (60fps)
  const savingsSlider: TactileSliderController = bindTactileSlider({
    sliderEl: document.getElementById('slider-monthly-savings') as HTMLInputElement | null,
    inputEl: savingsInput,
    parseInput: parseCurrencyInput,
    formatToInput: (val) => formatCurrencyInputValue(val),
    onLiveChange: () => executeSimulation(true),
  });

  syncSavingsSlider = () => {
    const salary = parseCurrencyInput(salaryInput.value);
    const dynamicMax = salary > 10000 ? Math.ceil(salary / 1000) * 1000 : 10000;
    const maxLabel =
      dynamicMax >= 1000 ? `R$ ${Math.round(dynamicMax / 1000)} mil` : `R$ ${dynamicMax}`;
    savingsSlider.setBounds({ min: 0, max: dynamicMax, step: 100, minLabel: 'R$ 0', maxLabel });
  };

  salaryInput.addEventListener('change', syncSavingsSlider);

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'CLT · Custo R$ 3.500',
      apply: () => {
        workModelSelect.value = 'clt';
        salaryInput.value = formatCurrencyInputValue(5000);
        expensesInput.value = formatCurrencyInputValue(3500);
        savingsInput.value = formatCurrencyInputValue(1000);
        currentSavingsInput.value = formatCurrencyInputValue(2000);
        syncSavingsSlider();
        executeSimulation();
      },
    },
    {
      label: 'Autônomo · Custo R$ 5.000',
      apply: () => {
        workModelSelect.value = 'autonomo';
        salaryInput.value = formatCurrencyInputValue(8000);
        expensesInput.value = formatCurrencyInputValue(5000);
        savingsInput.value = formatCurrencyInputValue(1800);
        currentSavingsInput.value = formatCurrencyInputValue(5000);
        syncSavingsSlider();
        executeSimulation();
      },
    },
    {
      label: 'Servidor · Custo R$ 4.000',
      apply: () => {
        workModelSelect.value = 'servidor_publico';
        salaryInput.value = formatCurrencyInputValue(6500);
        expensesInput.value = formatCurrencyInputValue(4000);
        savingsInput.value = formatCurrencyInputValue(1500);
        currentSavingsInput.value = formatCurrencyInputValue(0);
        syncSavingsSlider();
        executeSimulation();
      },
    },
  ]);

  // Configura Link Compartilhável (Query Params)
  const hydratedFromUrl = setupShareUrl({
    getParams: () => {
      const input = getFormData();
      return {
        perfil: input.workModel,
        salario: input.monthlySalary,
        custos: input.monthlyExpenses,
        aporte: input.monthlySavings,
        atual: input.currentSavings ?? 0,
        tabela: currentGrouping,
      };
    },
    applyParams: (params) => {
      const perfil = readStringParam(params, 'perfil');
      const salario = readNumberParam(params, 'salario');
      const custos = readNumberParam(params, 'custos');
      const aporte = readNumberParam(params, 'aporte');
      const atual = readNumberParam(params, 'atual');
      const tabela = readStringParam(params, 'tabela');

      let changed = false;
      if (perfil === 'clt' || perfil === 'servidor_publico' || perfil === 'autonomo') {
        workModelSelect.value = perfil;
        changed = true;
      }
      if (salario !== null) {
        salaryInput.value = formatCurrencyInputValue(salario);
        changed = true;
      }
      if (custos !== null) {
        expensesInput.value = formatCurrencyInputValue(custos);
        changed = true;
      }
      if (aporte !== null) {
        savingsInput.value = formatCurrencyInputValue(aporte);
        changed = true;
      }
      if (atual !== null) {
        currentSavingsInput.value = formatCurrencyInputValue(atual);
        changed = true;
      }
      if (tabela === 'months' || tabela === 'years') {
        currentGrouping = tabela;
        toggleMonthlyBtn?.classList.toggle('active', tabela === 'months');
        toggleYearlyBtn?.classList.toggle('active', tabela === 'years');
      }
      return changed;
    },
    onAfterHydrate: () => {
      syncSavingsSlider();
      executeSimulation();
    },
  });

  // Executa simulação inicial com valores zerados (se não veio de link compartilhado)
  if (!hydratedFromUrl) {
    syncSavingsSlider();
    executeSimulation();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
