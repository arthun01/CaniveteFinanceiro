import { setupNavbar } from './utils/navbar';
import { setupPdfExport } from './utils/pdfExport';
import { setupShareCardImage } from './utils/shareCardImage';
import { setupScenarioCompare, type ScenarioCompareController } from './utils/scenarioCompare';
import { setupPresetChips } from './utils/uiPolish';
import { bindTactileSlider, type TactileSliderController } from './utils/tactileSlider';
import {
  clearShareParamsFromUrl,
  readNumberParam,
  setupShareUrl,
} from './utils/shareUrl';
import {
  attachCurrencyMask,
  formatCurrencyInputValue,
  parseCurrencyInput,
  parsePercentageInput,
} from './utils/masks';
import { formatCurrency, formatPercent } from './utils/formatters';
import { calculateFire } from './services/fireCalculator';
import { fireChartManager } from './charts/fireChartManager';
import { fireAnimManager } from './animations/fireAnimManager';
import type { FireInput, FireResult } from './types/fire';

type TableTab = 'trajectory' | 'sensitivity';

// Elementos do Formulário
const form = document.getElementById('fire-form') as HTMLFormElement;
const expenseInput = document.getElementById('fire-expense') as HTMLInputElement;
const currentInput = document.getElementById('fire-current') as HTMLInputElement;
const contributionInput = document.getElementById('fire-contribution') as HTMLInputElement;
const returnInput = document.getElementById('fire-return') as HTMLInputElement;
const swrInput = document.getElementById('fire-swr') as HTMLInputElement;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement;

// Elementos de KPI
const kpiFireSub = document.getElementById('kpi-fire-sub') as HTMLElement;
const kpiTimeVal = document.getElementById('kpi-time-to-fire') as HTMLElement;
const kpiTimeSub = document.getElementById('kpi-time-sub') as HTMLElement;
const kpiPassiveSub = document.getElementById('kpi-passive-sub') as HTMLElement;
const kpiInterestSub = document.getElementById('kpi-interest-sub') as HTMLElement;

// Tabela e Alternadores
const tabTrajectoryBtn = document.getElementById('tab-trajectory') as HTMLButtonElement;
const tabSensitivityBtn = document.getElementById('tab-sensitivity') as HTMLButtonElement;
const tableHead = document.getElementById('fire-table-head') as HTMLTableSectionElement;
const tableBody = document.getElementById('fire-table-body') as HTMLTableSectionElement;
const tableBadge = document.getElementById('fire-table-badge') as HTMLElement;

let currentResult: FireResult | null = null;
let currentTab: TableTab = 'trajectory';
let contributionSliderCtrl: TactileSliderController | null = null;
let returnSliderCtrl: TactileSliderController | null = null;
let swrSliderCtrl: TactileSliderController | null = null;
let scenarioCompare: ScenarioCompareController | null = null;

function formatYearsMonths(monthsTotal: number | null, alreadyFire = false): string {
  if (alreadyFire) return 'Atingido!';
  if (monthsTotal === null) return '+60 anos';
  const years = Math.floor(monthsTotal / 12);
  const months = monthsTotal % 12;
  if (years === 0) {
    return `${months} ${months === 1 ? 'mês' : 'meses'}`;
  }
  if (months === 0) {
    return `${years} ${years === 1 ? 'ano' : 'anos'}`;
  }
  return `${years}a ${months}m`;
}

function getInputs(): FireInput {
  const monthlyExpense = parseCurrencyInput(expenseInput.value);
  const currentNetWorth = parseCurrencyInput(currentInput.value);
  const monthlyContribution = parseCurrencyInput(contributionInput.value);
  const rawReturn = returnInput.value.trim();
  const rawSwr = swrInput.value.trim();

  const realAnnualReturnPct = rawReturn ? parsePercentageInput(rawReturn) : 6;
  const safeWithdrawalRatePct = rawSwr ? Math.max(1, parsePercentageInput(rawSwr)) : 4;

  return {
    monthlyExpense,
    currentNetWorth,
    monthlyContribution,
    realAnnualReturnPct,
    safeWithdrawalRatePct,
  };
}

function renderTable(result: FireResult): void {
  if (!tableHead || !tableBody) return;

  if (result.fireNumber <= 0) {
    tableHead.innerHTML = `
      <tr>
        <th>Ano</th>
        <th>Total Aportado</th>
        <th>Juros Reais</th>
        <th>Patrimônio</th>
        <th>Renda Passiva/mês</th>
        <th>% da Meta</th>
      </tr>
    `;
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--muted); padding: 3rem 1rem; font-size: 14px;">
          Informe o custo de vida mensal desejado ou clique em um dos exemplos rápidos acima para ver sua trajetória até o FIRE.
        </td>
      </tr>
    `;
    if (tableBadge) tableBadge.textContent = 'Aguardando simulação';
    return;
  }

  if (currentTab === 'trajectory') {
    if (tableBadge) {
      tableBadge.textContent = result.isReachable
        ? `${result.yearlyRecords.length} ${result.yearlyRecords.length === 1 ? 'ano' : 'anos'} até a meta`
        : 'Horizonte de 30 anos';
    }

    tableHead.innerHTML = `
      <tr>
        <th>Ano</th>
        <th>Total Aportado</th>
        <th>Juros Reais</th>
        <th>Patrimônio Real</th>
        <th>Renda Passiva/mês</th>
        <th>% da Meta</th>
      </tr>
    `;

    const fragment = document.createDocumentFragment();
    result.yearlyRecords.forEach((row) => {
      const tr = document.createElement('tr');
      if (row.reachedFireThisYear) {
        tr.className = 'table-row-highlight';
      }
      const fireTag = row.reachedFireThisYear
        ? '<span style="display:inline-block;font-size:10px;background:var(--green);color:var(--lime);padding:2px 6px;border-radius:6px;font-weight:700;margin-left:6px;">FIRE</span>'
        : '';

      tr.innerHTML = `
        <td><strong>Ano ${row.year}</strong> <span style="color: var(--muted); font-size: 12px;">(${row.calendarYear})</span>${fireTag}</td>
        <td>${formatCurrency(row.contributedTotal)}</td>
        <td class="col-highlight-profit">+ ${formatCurrency(row.interestTotal)}</td>
        <td class="col-highlight-total">${formatCurrency(row.accumulated)}</td>
        <td><strong>${formatCurrency(row.monthlyPassiveIncome)}</strong></td>
        <td>${Math.min(999, row.percentOfFire).toFixed(1).replace('.', ',')}%</td>
      `;
      fragment.appendChild(tr);
    });

    tableBody.innerHTML = '';
    tableBody.appendChild(fragment);
  } else {
    if (tableBadge) tableBadge.textContent = 'Clique em uma faixa para aplicar';

    tableHead.innerHTML = `
      <tr>
        <th>Taxa Retirada (SWR)</th>
        <th style="text-align: left;">Perfil</th>
        <th>Multiplicador</th>
        <th>Número FIRE</th>
        <th>Tempo Estimado</th>
      </tr>
    `;

    const fragment = document.createDocumentFragment();
    result.swrSensitivity.forEach((band) => {
      const isCurrent = Math.abs(band.swrPct - result.input.safeWithdrawalRatePct) < 0.05;
      const tr = document.createElement('tr');
      tr.className = isCurrent ? 'table-row-highlight' : '';
      tr.style.cursor = 'pointer';
      tr.title = `Clique para simular com taxa segura de retirada de ${band.swrPct.toFixed(1).replace('.', ',')}% a.a.`;

      const badge = isCurrent
        ? ' <span style="display:inline-block;font-size:10px;background:var(--green);color:var(--lime);padding:2px 6px;border-radius:6px;font-weight:700;margin-left:6px;">Atual</span>'
        : '';

      tr.innerHTML = `
        <td><strong>${band.swrPct.toFixed(1).replace('.', ',')}% a.a.</strong>${badge}</td>
        <td style="text-align: left; color: var(--muted);">${band.profileLabel}</td>
        <td>${band.multiplierYears.toFixed(1).replace('.', ',')}× custo anual</td>
        <td class="col-highlight-total">${formatCurrency(band.fireNumber)}</td>
        <td><strong>${formatYearsMonths(band.monthsToFire, band.monthsToFire === 0)}</strong></td>
      `;

      tr.addEventListener('click', () => {
        swrInput.value = band.swrPct.toFixed(1).replace('.', ',');
        swrSliderCtrl?.syncFromInput();
        runCalculation(false);
      });

      fragment.appendChild(tr);
    });

    tableBody.innerHTML = '';
    tableBody.appendChild(fragment);
  }
}

function updateUI(result: FireResult, instant = false): void {
  currentResult = result;

  // 1. Animação numérica dos KPIs monetários
  fireAnimManager.animateCounters(
    result.fireNumber,
    result.input.monthlyExpense,
    result.totalInterestAtGoal,
    instant
  );

  // 2. KPI de Tempo até a Independência
  if (kpiTimeVal) {
    if (result.fireNumber <= 0) {
      kpiTimeVal.textContent = '0 anos';
    } else {
      kpiTimeVal.textContent = formatYearsMonths(result.monthsToFire, result.alreadyFire);
    }
  }

  // 3. Textos de apoio dos 4 KPIs
  if (kpiFireSub) {
    if (result.fireNumber <= 0) {
      kpiFireSub.textContent = 'Patrimônio necessário para viver de renda';
    } else if (result.alreadyFire) {
      kpiFireSub.textContent = `100% conquistado (${result.multiplierYears.toFixed(1).replace('.', ',')}× seu custo anual)`;
    } else {
      kpiFireSub.textContent = `${result.currentProgressPct.toFixed(1).replace('.', ',')}% já conquistado • ${result.multiplierYears.toFixed(1).replace('.', ',')}× custo anual`;
    }
  }

  if (kpiTimeSub) {
    if (result.fireNumber <= 0) {
      kpiTimeSub.textContent = 'Considerando aportes e juros reais';
    } else if (result.alreadyFire) {
      kpiTimeSub.textContent = 'Seu patrimônio atual já cobre seu custo de vida';
    } else if (result.isReachable && result.targetCalendarYear) {
      kpiTimeSub.textContent = `Previsão de conquista em ${result.targetCalendarYear}`;
    } else {
      kpiTimeSub.textContent = 'Aumente o aporte ou ajuste a meta para alcançar em até 60 anos';
    }
  }

  if (kpiPassiveSub) {
    if (result.fireNumber <= 0) {
      kpiPassiveSub.textContent = 'Poder de compra preservado (valores reais)';
    } else {
      kpiPassiveSub.textContent = `Retirada de ${formatPercent(result.input.safeWithdrawalRatePct, 1)} a.a. • Hoje gera ${formatCurrency(result.currentPassiveIncome)}/mês`;
    }
  }

  if (kpiInterestSub) {
    if (result.finalNetWorthAtGoal > 0) {
      const interestPct = (result.totalInterestAtGoal / result.finalNetWorthAtGoal) * 100;
      kpiInterestSub.textContent = `${interestPct.toFixed(1).replace('.', ',')}% do patrimônio final virá dos juros reais`;
    } else {
      kpiInterestSub.textContent = 'Rendimento composto acima da inflação';
    }
  }

  // 4. Gráficos (modo instant evita flicker durante arrasto de slider)
  fireChartManager.updateCharts(result, instant);

  // 5. Tabela
  renderTable(result);

  // 6. Deltas do Comparador Cenário A vs. B
  scenarioCompare?.update();
}

function runCalculation(instant = false): void {
  const inputs = getInputs();
  const result = calculateFire(inputs);
  updateUI(result, instant);
}

function syncAllSliders(): void {
  const expense = parseCurrencyInput(expenseInput.value);
  const contribution = parseCurrencyInput(contributionInput.value);
  const dynamicMax = Math.max(15000, Math.ceil(Math.max(expense * 2, contribution) / 1000) * 1000);
  const maxLabel = `R$ ${Math.round(dynamicMax / 1000)} mil`;
  contributionSliderCtrl?.setBounds({ min: 0, max: dynamicMax, step: 100, minLabel: 'R$ 0', maxLabel });
  returnSliderCtrl?.syncFromInput();
  swrSliderCtrl?.syncFromInput();
}

function resetForm(): void {
  expenseInput.value = '';
  currentInput.value = '';
  contributionInput.value = '';
  returnInput.value = '6,0';
  swrInput.value = '4,0';

  attachCurrencyMask(expenseInput, null);
  attachCurrencyMask(currentInput, null);
  attachCurrencyMask(contributionInput, null);

  clearShareParamsFromUrl();
  scenarioCompare?.clear();
  fireAnimManager.resetCounters();
  syncAllSliders();
  runCalculation(true);
}

function setActiveTab(tab: TableTab): void {
  if (currentTab === tab) return;
  currentTab = tab;
  tabTrajectoryBtn?.classList.toggle('active', tab === 'trajectory');
  tabSensitivityBtn?.classList.toggle('active', tab === 'sensitivity');
  if (currentResult) {
    renderTable(currentResult);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  fireAnimManager.initEntranceAnimations();

  // Máscaras monetárias (iniciam vazias para o usuário digitar ou usar exemplos rápidos)
  attachCurrencyMask(expenseInput, null);
  attachCurrencyMask(currentInput, null);
  attachCurrencyMask(contributionInput, null);

  // Padrões clássicos da Regra dos 4% (Trinity Study)
  returnInput.value = '6,0';
  swrInput.value = '4,0';

  // Sliders táteis (60fps ao vivo)
  contributionSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fire-contribution') as HTMLInputElement | null,
    inputEl: contributionInput,
    parseInput: parseCurrencyInput,
    formatToInput: (val) => formatCurrencyInputValue(val),
    onLiveChange: () => runCalculation(true),
  });

  returnSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fire-return') as HTMLInputElement | null,
    inputEl: returnInput,
    parseInput: parsePercentageInput,
    formatToInput: (val) => val.toFixed(1).replace('.', ','),
    onLiveChange: () => runCalculation(true),
  });

  swrSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fire-swr') as HTMLInputElement | null,
    inputEl: swrInput,
    parseInput: parsePercentageInput,
    formatToInput: (val) => val.toFixed(1).replace('.', ','),
    onLiveChange: () => runCalculation(true),
  });

  // Recálculo reativo ao digitar
  [expenseInput, currentInput, contributionInput, returnInput, swrInput].forEach((el) => {
    el?.addEventListener('input', () => runCalculation(true));
    el?.addEventListener('change', () => {
      syncAllSliders();
      runCalculation(false);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    syncAllSliders();
    runCalculation(false);
  });

  btnClear?.addEventListener('click', resetForm);

  tabTrajectoryBtn?.addEventListener('click', () => setActiveTab('trajectory'));
  tabSensitivityBtn?.addEventListener('click', () => setActiveTab('sensitivity'));

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'Lean FIRE · R$ 4 mil/mês',
      apply: () => {
        expenseInput.value = formatCurrencyInputValue(4000);
        currentInput.value = formatCurrencyInputValue(25000);
        contributionInput.value = formatCurrencyInputValue(2000);
        returnInput.value = '6,0';
        swrInput.value = '4,0';
        syncAllSliders();
        runCalculation(false);
      },
    },
    {
      label: 'FIRE Clássico · R$ 8 mil/mês',
      apply: () => {
        expenseInput.value = formatCurrencyInputValue(8000);
        currentInput.value = formatCurrencyInputValue(80000);
        contributionInput.value = formatCurrencyInputValue(3500);
        returnInput.value = '6,0';
        swrInput.value = '4,0';
        syncAllSliders();
        runCalculation(false);
      },
    },
    {
      label: 'Conservador · Retirada 3,5%',
      apply: () => {
        expenseInput.value = formatCurrencyInputValue(10000);
        currentInput.value = formatCurrencyInputValue(150000);
        contributionInput.value = formatCurrencyInputValue(4500);
        returnInput.value = '5,5';
        swrInput.value = '3,5';
        syncAllSliders();
        runCalculation(false);
      },
    },
  ]);

  // Comparador Cenário A vs. B ao vivo
  scenarioCompare = setupScenarioCompare({
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getSnapshot: () => {
      if (!currentResult || currentResult.fireNumber <= 0) return null;
      const i = currentResult.input;
      return {
        summary: `Gasto ${formatCurrency(i.monthlyExpense)}/mês • Aporte ${formatCurrency(i.monthlyContribution)}/mês • Real ${i.realAnnualReturnPct.toFixed(1).replace('.', ',')}% • SWR ${i.safeWithdrawalRatePct.toFixed(1).replace('.', ',')}%`,
        metrics: [
          {
            elementId: 'kpi-fire-number',
            value: currentResult.fireNumber,
            format: 'currency',
            betterWhen: 'lower',
          },
          {
            elementId: 'kpi-time-to-fire',
            value: currentResult.monthsToFire ?? 720,
            format: 'months',
            betterWhen: 'lower',
            skip: currentResult.monthsToFire === null,
          },
          {
            elementId: 'kpi-passive-income',
            value: i.monthlyExpense,
            format: 'currencyPerMonth',
            betterWhen: 'neutral',
          },
          {
            elementId: 'kpi-real-interest',
            value: currentResult.totalInterestAtGoal,
            format: 'currency',
            betterWhen: 'higher',
          },
        ],
      };
    },
  });

  // Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Simulador de Independência Financeira • Regra dos 4% (FIRE)',
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getSummary: () => {
      const i = getInputs();
      return `Gasto: ${formatCurrency(i.monthlyExpense)}/mês • Atual: ${formatCurrency(i.currentNetWorth)} • Aporte: ${formatCurrency(i.monthlyContribution)}/mês • Real: ${i.realAnnualReturnPct}% a.a. • SWR: ${i.safeWithdrawalRatePct}%`;
    },
    renderChartsForPrint: () => {
      if (currentResult) fireChartManager.renderChartsForPrint(currentResult);
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) fireChartManager.updateCharts(currentResult, true);
    },
  });

  // Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getPayload: () => {
      if (!currentResult || currentResult.fireNumber <= 0) return null;
      const i = currentResult.input;
      const total = Math.max(1, currentResult.finalNetWorthAtGoal);
      const contribPct = (currentResult.totalContributedAtGoal / total) * 100;
      const interestPct = Math.max(0, 100 - contribPct);

      return {
        badge: 'Independência FIRE',
        title: `Plano de Independência Financeira (${formatPercent(i.safeWithdrawalRatePct, 1)} a.a.)`,
        heroLabel: 'Número FIRE (Meta Patrimonial)',
        heroValue: formatCurrency(currentResult.fireNumber),
        heroSubtitle: currentResult.alreadyFire
          ? `Meta já conquistada para gerar ${formatCurrency(i.monthlyExpense)}/mês em valores de hoje`
          : currentResult.isReachable && currentResult.targetCalendarYear
            ? `Tempo estimado: ${formatYearsMonths(currentResult.monthsToFire)} (previsão em ${currentResult.targetCalendarYear})`
            : `Meta para gerar ${formatCurrency(i.monthlyExpense)}/mês com poder de compra preservado`,
        proportionBar:
          currentResult.finalNetWorthAtGoal > 0
            ? [
                { label: 'Aportado', pct: contribPct, color: '#528a74' },
                { label: 'Juros Reais', pct: interestPct, color: '#d7f58b' },
              ]
            : undefined,
        metrics: [
          {
            label: 'Tempo até FIRE',
            value: formatYearsMonths(currentResult.monthsToFire, currentResult.alreadyFire),
            accent: 'lime',
          },
          { label: 'Renda Passiva', value: `${formatCurrency(i.monthlyExpense)}/mês` },
          { label: 'Aporte Mensal', value: formatCurrency(i.monthlyContribution) },
        ],
        paramsLine: `Patrimônio Atual: ${formatCurrency(i.currentNetWorth)} • Rentabilidade Real: ${i.realAnnualReturnPct.toFixed(1).replace('.', ',')}% a.a. • Retirada (SWR): ${i.safeWithdrawalRatePct.toFixed(1).replace('.', ',')}% a.a.`,
        fileSlug: 'independencia-financeira-fire',
      };
    },
  });

  // Link Compartilhável (Query Params)
  const hydratedFromUrl = setupShareUrl({
    getParams: () => {
      const i = getInputs();
      return {
        gasto: i.monthlyExpense || null,
        atual: i.currentNetWorth || null,
        aporte: i.monthlyContribution || null,
        taxa: i.realAnnualReturnPct,
        swr: i.safeWithdrawalRatePct,
      };
    },
    applyParams: (params) => {
      const gasto = readNumberParam(params, 'gasto');
      const atual = readNumberParam(params, 'atual');
      const aporte = readNumberParam(params, 'aporte');
      const taxa = readNumberParam(params, 'taxa');
      const swr = readNumberParam(params, 'swr');

      let changed = false;
      if (gasto !== null) {
        expenseInput.value = formatCurrencyInputValue(gasto);
        changed = true;
      }
      if (atual !== null) {
        currentInput.value = formatCurrencyInputValue(atual);
        changed = true;
      }
      if (aporte !== null) {
        contributionInput.value = formatCurrencyInputValue(aporte);
        changed = true;
      }
      if (taxa !== null) {
        returnInput.value = String(taxa).replace('.', ',');
        changed = true;
      }
      if (swr !== null && swr >= 1) {
        swrInput.value = String(swr).replace('.', ',');
        changed = true;
      }
      return changed;
    },
    onAfterHydrate: () => {
      syncAllSliders();
      runCalculation(false);
    },
  });

  // Redesenha gráficos ao trocar tema Light/Dark
  window.addEventListener('theme-changed', () => {
    if (currentResult) {
      fireChartManager.updateCharts(currentResult, true);
    }
  });

  if (!hydratedFromUrl) {
    syncAllSliders();
    runCalculation(true);
  }
});
