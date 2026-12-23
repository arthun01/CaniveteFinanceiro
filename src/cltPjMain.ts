import { setupNavbar } from './utils/navbar';
import { setupPdfExport } from './utils/pdfExport';
import { setupShareCardImage } from './utils/shareCardImage';
import { setupScenarioCompare, type ScenarioCompareController } from './utils/scenarioCompare';
import { setupPresetChips } from './utils/uiPolish';
import { bindTactileSlider, type TactileSliderController } from './utils/tactileSlider';
import {
  clearShareParamsFromUrl,
  readNumberParam,
  readStringParam,
  setupShareUrl,
} from './utils/shareUrl';
import {
  attachCurrencyMask,
  formatCurrencyInputValue,
  parseCurrencyInput,
  parsePercentageInput,
} from './utils/masks';
import { formatCurrency, formatPercent } from './utils/formatters';
import { calculateCltVsPj } from './services/cltPjCalculator';
import { cltPjChartManager } from './charts/cltPjChartManager';
import { cltPjAnimManager } from './animations/cltPjAnimManager';
import type { CltPjInput, CltPjResult, PjTaxRegime } from './types/cltPj';

type TableTab = 'breakdown' | 'sensitivity';

// Elementos do Formulário
const form = document.getElementById('clt-pj-form') as HTMLFormElement | null;
const cltGrossInput = document.getElementById('clt-gross') as HTMLInputElement | null;
const cltBenefitsInput = document.getElementById('clt-benefits') as HTMLInputElement | null;
const cltPlrInput = document.getElementById('clt-plr') as HTMLInputElement | null;
const cltDependentsInput = document.getElementById('clt-dependents') as HTMLInputElement | null;
const segFgts = document.getElementById('seg-fgts') as HTMLElement | null;

const pjRevenueInput = document.getElementById('pj-revenue') as HTMLInputElement | null;
const segPjRegime = document.getElementById('seg-pj-regime') as HTMLElement | null;
const pjCustomTaxGroup = document.getElementById('pj-custom-tax-group') as HTMLElement | null;
const pjCustomTaxInput = document.getElementById('pj-custom-tax') as HTMLInputElement | null;
const pjCostsInput = document.getElementById('pj-costs') as HTMLInputElement | null;
const segPjMonths = document.getElementById('seg-pj-months') as HTMLElement | null;
const limitAlertEl = document.getElementById('clt-pj-limit-alert') as HTMLElement | null;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement | null;

// Elementos de KPI
const kpiVerdictTitle = document.getElementById('kpi-verdict-title') as HTMLElement | null;
const kpiVerdictSub = document.getElementById('kpi-verdict-sub') as HTMLElement | null;
const kpiCltSub = document.getElementById('kpi-clt-sub') as HTMLElement | null;
const kpiPjSub = document.getElementById('kpi-pj-sub') as HTMLElement | null;
const kpiEquivalentSub = document.getElementById('kpi-equivalent-sub') as HTMLElement | null;

// Tabela e Alternadores
const tabBreakdownBtn = document.getElementById('tab-breakdown') as HTMLButtonElement | null;
const tabSensitivityBtn = document.getElementById('tab-sensitivity') as HTMLButtonElement | null;
const tableHead = document.getElementById('clt-pj-table-head') as HTMLTableSectionElement | null;
const tableBody = document.getElementById('clt-pj-table-body') as HTMLTableSectionElement | null;
const tableBadge = document.getElementById('clt-pj-table-badge') as HTMLElement | null;

// Estado local
let includeFgts = true;
let pjRegime: PjTaxRegime = 'simples-iii-fator-r';
let pjBilledMonths: 11 | 12 = 12;
let currentTab: TableTab = 'breakdown';
let currentResult: CltPjResult | null = null;

let cltGrossSliderCtrl: TactileSliderController | null = null;
let pjRevenueSliderCtrl: TactileSliderController | null = null;
let pjCustomTaxSliderCtrl: TactileSliderController | null = null;
let scenarioCompare: ScenarioCompareController | null = null;

function setSegmentedActive(container: HTMLElement | null, value: string): void {
  if (!container) return;
  container.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.val === value);
  });
}

function updateCustomTaxVisibility(): void {
  if (!pjCustomTaxGroup) return;
  const isCustom = pjRegime === 'personalizado';
  pjCustomTaxGroup.hidden = !isCustom;
  if (isCustom) {
    pjCustomTaxSliderCtrl?.syncFromInput();
  }
}

function getInputs(): CltPjInput {
  const cltGrossSalary = parseCurrencyInput(cltGrossInput?.value ?? '');
  const cltBenefits = parseCurrencyInput(cltBenefitsInput?.value ?? '');
  const cltAnnualPlr = parseCurrencyInput(cltPlrInput?.value ?? '');
  const dependentsCount = Math.max(0, Math.min(20, parseInt(cltDependentsInput?.value ?? '0', 10) || 0));

  const pjMonthlyRevenue = parseCurrencyInput(pjRevenueInput?.value ?? '');
  const rawCustomTax = (pjCustomTaxInput?.value ?? '').trim();
  const pjCustomTaxRatePct = rawCustomTax ? parsePercentageInput(rawCustomTax) : 11.33;
  const pjMonthlyCosts = parseCurrencyInput(pjCostsInput?.value ?? '');

  return {
    cltGrossSalary,
    cltBenefits,
    cltAnnualPlr,
    dependentsCount,
    includeFgts,
    pjMonthlyRevenue,
    pjRegime,
    pjCustomTaxRatePct,
    pjMonthlyCosts,
    pjBilledMonths,
  };
}

function syncAllSliders(): void {
  const cltGross = parseCurrencyInput(cltGrossInput?.value ?? '');
  const pjRev = parseCurrencyInput(pjRevenueInput?.value ?? '');

  const cltMax = Math.max(30_000, Math.ceil(cltGross / 5_000) * 5_000);
  cltGrossSliderCtrl?.setBounds({
    min: 0,
    max: cltMax,
    step: 250,
    minLabel: 'R$ 0',
    maxLabel: `R$ ${Math.round(cltMax / 1000)} mil`,
  });

  const pjMax = Math.max(45_000, Math.ceil(Math.max(pjRev, cltGross * 2) / 5_000) * 5_000);
  pjRevenueSliderCtrl?.setBounds({
    min: 0,
    max: pjMax,
    step: 250,
    minLabel: 'R$ 0',
    maxLabel: `R$ ${Math.round(pjMax / 1000)} mil`,
  });

  pjCustomTaxSliderCtrl?.syncFromInput();
}

function renderTable(result: CltPjResult): void {
  if (!tableHead || !tableBody) return;

  const hasData = result.input.cltGrossSalary > 0 || result.input.pjMonthlyRevenue > 0;
  if (!hasData) {
    tableHead.innerHTML = `
      <tr>
        <th scope="col">Componente</th>
        <th scope="col">CLT (Mensal)</th>
        <th scope="col">CLT (Anual)</th>
        <th scope="col">PJ (Mensal)</th>
        <th scope="col">PJ (Anual)</th>
      </tr>
    `;
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--muted); padding: 24px;">
          Informe o salário CLT e o faturamento PJ (ou clique em um exemplo rápido acima) para auditar a conta completa.
        </td>
      </tr>
    `;
    if (tableBadge) tableBadge.textContent = 'Aguardando simulação';
    return;
  }

  if (currentTab === 'breakdown') {
    const { clt, pj, input } = result;
    if (tableBadge) {
      tableBadge.textContent = `${pj.regimeLabel} • ${pj.billedMonths} meses faturados/ano • FGTS ${input.includeFgts ? 'incluído' : 'oculto'}`;
    }

    tableHead.innerHTML = `
      <tr>
        <th scope="col">Componente</th>
        <th scope="col">CLT (Mensal)</th>
        <th scope="col">CLT (Anual)</th>
        <th scope="col">PJ (Mensal)</th>
        <th scope="col">PJ (Anual)</th>
      </tr>
    `;

    const pjDasAnnual = pj.dasMonthly * pj.billedMonths;
    const pjInssAnnual = pj.inssProLaboreMonthly * pj.billedMonths;
    const pjIrrfAnnual = pj.irrfProLaboreMonthly * pj.billedMonths;

    const rows: Array<{
      label: string;
      cltM: string;
      cltA: string;
      pjM: string;
      pjA: string;
      rowClass?: string;
    }> = [
      {
        label: 'Bruto / Faturamento',
        cltM: formatCurrency(clt.grossMonthly),
        cltA: formatCurrency(clt.grossAnnual),
        pjM: formatCurrency(pj.revenueMonthly),
        pjA: formatCurrency(pj.grossAnnual),
      },
      {
        label: `DAS / Imposto NF (${formatPercent(pj.dasEffectiveRatePct, 2)})`,
        cltM: '—',
        cltA: '—',
        pjM: pj.dasMonthly > 0 ? `− ${formatCurrency(pj.dasMonthly)}` : formatCurrency(0),
        pjA: pjDasAnnual > 0 ? `− ${formatCurrency(pjDasAnnual)}` : formatCurrency(0),
      },
      {
        label: 'INSS (Holerite vs. Pró-labore 11%)',
        cltM: clt.inssMonthly > 0 ? `− ${formatCurrency(clt.inssMonthly)}` : formatCurrency(0),
        cltA: clt.inssAnnual > 0 ? `− ${formatCurrency(clt.inssAnnual)}` : formatCurrency(0),
        pjM: pj.inssProLaboreMonthly > 0 ? `− ${formatCurrency(pj.inssProLaboreMonthly)}` : formatCurrency(0),
        pjA: pjInssAnnual > 0 ? `− ${formatCurrency(pjInssAnnual)}` : formatCurrency(0),
      },
      {
        label: 'IRRF (Holerite vs. Pró-labore)',
        cltM: clt.irrfMonthly > 0 ? `− ${formatCurrency(clt.irrfMonthly)}` : formatCurrency(0),
        cltA: clt.irrfAnnual > 0 ? `− ${formatCurrency(clt.irrfAnnual)}` : formatCurrency(0),
        pjM: pj.irrfProLaboreMonthly > 0 ? `− ${formatCurrency(pj.irrfProLaboreMonthly)}` : formatCurrency(0),
        pjA: pjIrrfAnnual > 0 ? `− ${formatCurrency(pjIrrfAnnual)}` : formatCurrency(0),
      },
      {
        label: 'Custos Fixos PJ (Contador, NF, Saúde)',
        cltM: '—',
        cltA: '—',
        pjM: pj.fixedCostsMonthly > 0 ? `− ${formatCurrency(pj.fixedCostsMonthly)}` : formatCurrency(0),
        pjA: pj.fixedCostsAnnual > 0 ? `− ${formatCurrency(pj.fixedCostsAnnual)}` : formatCurrency(0),
      },
      {
        label: 'Líquido no Mês Regular (Holerite vs. Mês Faturado)',
        cltM: formatCurrency(clt.netMonthlyPayslip),
        cltA: formatCurrency(clt.netMonthlyPayslip * 12),
        pjM: formatCurrency(pj.netMonthlyBilled),
        pjA: formatCurrency(pj.totalNetAnnual),
      },
      {
        label: '13º Salário + 1/3 Férias (Líquido)',
        cltM: formatCurrency((clt.thirteenthNetAnnual + clt.vacationOneThirdNetAnnual) / 12),
        cltA: formatCurrency(clt.thirteenthNetAnnual + clt.vacationOneThirdNetAnnual),
        pjM: '—',
        pjA: '—',
      },
      {
        label: 'Benefícios Mensais + PLR',
        cltM: formatCurrency((clt.benefitsAnnual + clt.plrAnnual) / 12),
        cltA: formatCurrency(clt.benefitsAnnual + clt.plrAnnual),
        pjM: '—',
        pjA: '—',
      },
      {
        label: input.includeFgts ? 'FGTS (8% incluído no pacote)' : 'FGTS (8% — apenas informativo)',
        cltM: formatCurrency(clt.fgtsMonthlyEquivalent),
        cltA: formatCurrency(clt.fgtsAnnual),
        pjM: '—',
        pjA: '—',
      },
      {
        label: 'Líquido Real Equivalente (Anual ÷ 12)',
        cltM: formatCurrency(clt.totalNetMonthlyEquivalent),
        cltA: formatCurrency(clt.totalNetAnnual),
        pjM: formatCurrency(pj.totalNetMonthlyEquivalent),
        pjA: formatCurrency(pj.totalNetAnnual),
        rowClass: 'table-row-total',
      },
    ];

    tableBody.innerHTML = rows
      .map(
        (r) => `
          <tr${r.rowClass ? ` class="${r.rowClass}"` : ''}>
            <td><strong>${r.label}</strong></td>
            <td>${r.cltM}</td>
            <td>${r.cltA}</td>
            <td>${r.pjM}</td>
            <td>${r.pjA}</td>
          </tr>
        `
      )
      .join('');
    return;
  }

  // Aba 2: Faixas de proposta PJ (1,1x a 2,0x do salário bruto CLT)
  if (result.sensitivity.length === 0) {
    tableHead.innerHTML = `
      <tr>
        <th scope="col">Proposta PJ</th>
        <th scope="col">Faturamento PJ</th>
        <th scope="col">Líquido Equiv./mês</th>
        <th scope="col">Imposto Efetivo</th>
        <th scope="col">Saldo vs. CLT</th>
      </tr>
    `;
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--muted); padding: 24px;">
          Informe o salário bruto CLT para simular propostas PJ de 1,1× a 2,0×.
        </td>
      </tr>
    `;
    if (tableBadge) tableBadge.textContent = 'Informe o salário CLT';
    return;
  }

  if (tableBadge) {
    tableBadge.textContent = 'Clique em qualquer linha para aplicar essa proposta PJ no simulador';
  }

  tableHead.innerHTML = `
    <tr>
      <th scope="col">Multiplicador</th>
      <th scope="col">Faturamento PJ/mês</th>
      <th scope="col">Líquido Equiv. PJ</th>
      <th scope="col">Carga Tributária PJ</th>
      <th scope="col">Diferença vs. CLT</th>
    </tr>
  `;

  tableBody.innerHTML = result.sensitivity
    .map((row) => {
      const sign = row.monthlyDiffVsClt >= 0 ? '+' : '− ';
      const diffFormatted = `${sign}${formatCurrency(Math.abs(row.monthlyDiffVsClt))}/mês`;
      const isNearCurrent =
        result.input.pjMonthlyRevenue > 0 &&
        Math.abs(row.pjMonthlyRevenue - result.input.pjMonthlyRevenue) < 50;
      const diffColor = row.pjWins ? 'var(--positive)' : 'var(--red)';

      return `
        <tr class="clt-pj-clickable-row${isNearCurrent ? ' table-row-highlight' : ''}" data-apply-pj="${row.pjMonthlyRevenue}">
          <td><strong>${row.multiplier.toFixed(2).replace('.', ',')}× CLT</strong></td>
          <td>${formatCurrency(row.pjMonthlyRevenue)}</td>
          <td><strong>${formatCurrency(row.pjNetMonthlyEquivalent)}/mês</strong></td>
          <td>${formatPercent(row.pjEffectiveTaxRatePct, 1)}</td>
          <td style="color: ${diffColor}; font-weight: 700;">${diffFormatted}</td>
        </tr>
      `;
    })
    .join('');

  tableBody.querySelectorAll<HTMLTableRowElement>('tr[data-apply-pj]').forEach((tr) => {
    tr.addEventListener('click', () => {
      const val = Number(tr.dataset.applyPj);
      if (Number.isFinite(val) && val > 0 && pjRevenueInput) {
        pjRevenueInput.value = formatCurrencyInputValue(val);
        syncAllSliders();
        runCalculation(false);
      }
    });
  });
}

function updateUI(result: CltPjResult, instant = false): void {
  const { clt, pj, winner, monthlyDiffPjMinusClt, annualDiffPjMinusClt, diffPctOverClt } = result;
  const hasAny = result.input.cltGrossSalary > 0 || result.input.pjMonthlyRevenue > 0;
  const diffAbs = Math.abs(monthlyDiffPjMinusClt);

  if (limitAlertEl) {
    limitAlertEl.hidden = !pj.exceedsSimplesLimit;
  }

  let verdictTitle = 'Resultado da Comparação';
  let verdictSub = 'Preencha os valores ou escolha um exemplo acima';
  let diffPrefix = '';

  if (hasAny) {
    if (winner === 'pj') {
      verdictTitle = 'PJ Compensa Mais';
      diffPrefix = '+';
      const pctText = clt.totalNetAnnual > 0 ? ` (+${formatPercent(Math.abs(diffPctOverClt), 1)})` : '';
      verdictSub = `Vantagem PJ de +${formatCurrency(Math.abs(annualDiffPjMinusClt))}/ano${pctText}`;
    } else if (winner === 'clt') {
      verdictTitle = 'CLT Compensa Mais';
      diffPrefix = '+';
      const pctText = clt.totalNetAnnual > 0 ? ` (${formatPercent(Math.abs(diffPctOverClt), 1)} acima do PJ)` : '';
      verdictSub = `Vantagem CLT de +${formatCurrency(Math.abs(annualDiffPjMinusClt))}/ano${pctText}`;
    } else {
      verdictTitle = 'Empate Técnico';
      verdictSub = 'Os dois regimes entregam praticamente o mesmo líquido no ano';
    }
  }

  if (kpiVerdictTitle) kpiVerdictTitle.textContent = verdictTitle;
  if (kpiVerdictSub) kpiVerdictSub.textContent = verdictSub;

  if (kpiCltSub) {
    kpiCltSub.textContent =
      clt.grossMonthly > 0
        ? `Holerite ${formatCurrency(clt.netMonthlyPayslip)} • ${formatCurrency(clt.totalNetAnnual)}/ano (IR+INSS ${formatPercent(clt.effectiveTaxRatePct, 1)})`
        : 'Holerite + 13º, 1/3 férias, benefícios e FGTS ÷ 12';
  }

  if (kpiPjSub) {
    kpiPjSub.textContent =
      pj.revenueMonthly > 0
        ? `Impostos ${formatPercent(pj.effectiveTotalTaxRatePct, 1)} (DAS ${formatPercent(pj.dasEffectiveRatePct, 1)}) • ${formatCurrency(pj.totalNetAnnual)}/ano`
        : 'Após DAS, INSS/IRRF pró-labore e custos fixos';
  }

  if (kpiEquivalentSub) {
    kpiEquivalentSub.textContent =
      result.equivalentMultiplier > 0
        ? `${result.equivalentMultiplier.toFixed(2).replace('.', ',')}× o salário bruto CLT para empatar no ano`
        : 'Faturamento mínimo para igualar o pacote CLT';
  }

  cltPjAnimManager.animateCounters(
    diffAbs,
    clt.totalNetMonthlyEquivalent,
    pj.totalNetMonthlyEquivalent,
    result.equivalentPjMonthlyRevenue,
    diffPrefix,
    instant
  );

  cltPjChartManager.updateCharts(result, instant);
  renderTable(result);
  scenarioCompare?.update();
}

function runCalculation(instant = false): void {
  const input = getInputs();
  currentResult = calculateCltVsPj(input);
  updateUI(currentResult, instant);
}

function resetForm(): void {
  if (cltGrossInput) cltGrossInput.value = '';
  if (cltBenefitsInput) cltBenefitsInput.value = '';
  if (cltPlrInput) cltPlrInput.value = '';
  if (cltDependentsInput) cltDependentsInput.value = '0';
  if (pjRevenueInput) pjRevenueInput.value = '';
  if (pjCustomTaxInput) pjCustomTaxInput.value = '11,33';
  if (pjCostsInput) pjCostsInput.value = '';

  includeFgts = true;
  pjRegime = 'simples-iii-fator-r';
  pjBilledMonths = 12;

  setSegmentedActive(segFgts, 'yes');
  setSegmentedActive(segPjRegime, 'simples-iii-fator-r');
  setSegmentedActive(segPjMonths, '12');
  updateCustomTaxVisibility();

  if (cltGrossInput) attachCurrencyMask(cltGrossInput, null);
  if (cltBenefitsInput) attachCurrencyMask(cltBenefitsInput, null);
  if (cltPlrInput) attachCurrencyMask(cltPlrInput, null);
  if (pjRevenueInput) attachCurrencyMask(pjRevenueInput, null);
  if (pjCostsInput) attachCurrencyMask(pjCostsInput, null);

  clearShareParamsFromUrl();
  scenarioCompare?.clear();
  cltPjAnimManager.resetCounters();
  syncAllSliders();
  runCalculation(true);
}

function setActiveTab(tab: TableTab): void {
  if (currentTab === tab) return;
  currentTab = tab;
  tabBreakdownBtn?.classList.toggle('active', tab === 'breakdown');
  tabSensitivityBtn?.classList.toggle('active', tab === 'sensitivity');
  if (currentResult) {
    renderTable(currentResult);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  cltPjAnimManager.initEntranceAnimations();

  // Máscaras monetárias
  if (cltGrossInput) attachCurrencyMask(cltGrossInput, null);
  if (cltBenefitsInput) attachCurrencyMask(cltBenefitsInput, null);
  if (cltPlrInput) attachCurrencyMask(cltPlrInput, null);
  if (pjRevenueInput) attachCurrencyMask(pjRevenueInput, null);
  if (pjCostsInput) attachCurrencyMask(pjCostsInput, null);
  if (pjCustomTaxInput) pjCustomTaxInput.value = '11,33';

  // Sliders táteis (60fps ao vivo)
  cltGrossSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-clt-gross') as HTMLInputElement | null,
    inputEl: cltGrossInput,
    parseInput: parseCurrencyInput,
    formatToInput: (val) => formatCurrencyInputValue(val),
    onLiveChange: () => runCalculation(true),
  });

  pjRevenueSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-pj-revenue') as HTMLInputElement | null,
    inputEl: pjRevenueInput,
    parseInput: parseCurrencyInput,
    formatToInput: (val) => formatCurrencyInputValue(val),
    onLiveChange: () => runCalculation(true),
  });

  pjCustomTaxSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-pj-custom-tax') as HTMLInputElement | null,
    inputEl: pjCustomTaxInput,
    parseInput: parsePercentageInput,
    formatToInput: (val) => val.toFixed(2).replace('.', ','),
    onLiveChange: () => runCalculation(true),
  });

  // Segmented Controls
  segFgts?.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      includeFgts = btn.dataset.val === 'yes';
      setSegmentedActive(segFgts, btn.dataset.val || 'yes');
      runCalculation(false);
    });
  });

  segPjRegime?.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.val as PjTaxRegime | undefined;
      if (!val) return;
      pjRegime = val;
      setSegmentedActive(segPjRegime, val);
      updateCustomTaxVisibility();
      runCalculation(false);
    });
  });

  segPjMonths?.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pjBilledMonths = btn.dataset.val === '11' ? 11 : 12;
      setSegmentedActive(segPjMonths, String(pjBilledMonths));
      runCalculation(false);
    });
  });

  // Recálculo reativo nos inputs
  [
    cltGrossInput,
    cltBenefitsInput,
    cltPlrInput,
    cltDependentsInput,
    pjRevenueInput,
    pjCustomTaxInput,
    pjCostsInput,
  ].forEach((el) => {
    el?.addEventListener('input', () => runCalculation(true));
    el?.addEventListener('change', () => {
      syncAllSliders();
      runCalculation(false);
    });
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    syncAllSliders();
    runCalculation(false);
  });

  btnClear?.addEventListener('click', resetForm);
  tabBreakdownBtn?.addEventListener('click', () => setActiveTab('breakdown'));
  tabSensitivityBtn?.addEventListener('click', () => setActiveTab('sensitivity'));

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'Pleno · CLT R$ 8k vs PJ R$ 12k',
      apply: () => {
        if (cltGrossInput) cltGrossInput.value = formatCurrencyInputValue(8000);
        if (cltBenefitsInput) cltBenefitsInput.value = formatCurrencyInputValue(1200);
        if (cltPlrInput) cltPlrInput.value = formatCurrencyInputValue(8000);
        if (cltDependentsInput) cltDependentsInput.value = '0';
        if (pjRevenueInput) pjRevenueInput.value = formatCurrencyInputValue(12000);
        if (pjCostsInput) pjCostsInput.value = formatCurrencyInputValue(500);
        includeFgts = true;
        pjRegime = 'simples-iii-fator-r';
        pjBilledMonths = 12;
        setSegmentedActive(segFgts, 'yes');
        setSegmentedActive(segPjRegime, pjRegime);
        setSegmentedActive(segPjMonths, '12');
        updateCustomTaxVisibility();
        syncAllSliders();
        runCalculation(false);
      },
    },
    {
      label: 'Sênior · CLT R$ 15k vs PJ R$ 22k',
      apply: () => {
        if (cltGrossInput) cltGrossInput.value = formatCurrencyInputValue(15000);
        if (cltBenefitsInput) cltBenefitsInput.value = formatCurrencyInputValue(1800);
        if (cltPlrInput) cltPlrInput.value = formatCurrencyInputValue(15000);
        if (cltDependentsInput) cltDependentsInput.value = '0';
        if (pjRevenueInput) pjRevenueInput.value = formatCurrencyInputValue(22000);
        if (pjCostsInput) pjCostsInput.value = formatCurrencyInputValue(800);
        includeFgts = true;
        pjRegime = 'simples-iii-fator-r';
        pjBilledMonths = 11;
        setSegmentedActive(segFgts, 'yes');
        setSegmentedActive(segPjRegime, pjRegime);
        setSegmentedActive(segPjMonths, '11');
        updateCustomTaxVisibility();
        syncAllSliders();
        runCalculation(false);
      },
    },
    {
      label: 'Liderança · CLT R$ 22k vs PJ R$ 35k',
      apply: () => {
        if (cltGrossInput) cltGrossInput.value = formatCurrencyInputValue(22000);
        if (cltBenefitsInput) cltBenefitsInput.value = formatCurrencyInputValue(2500);
        if (cltPlrInput) cltPlrInput.value = formatCurrencyInputValue(30000);
        if (cltDependentsInput) cltDependentsInput.value = '1';
        if (pjRevenueInput) pjRevenueInput.value = formatCurrencyInputValue(35000);
        if (pjCostsInput) pjCostsInput.value = formatCurrencyInputValue(1200);
        includeFgts = true;
        pjRegime = 'simples-iii-fator-r';
        pjBilledMonths = 11;
        setSegmentedActive(segFgts, 'yes');
        setSegmentedActive(segPjRegime, pjRegime);
        setSegmentedActive(segPjMonths, '11');
        updateCustomTaxVisibility();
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
      if (
        !currentResult ||
        (currentResult.input.cltGrossSalary <= 0 && currentResult.input.pjMonthlyRevenue <= 0)
      ) {
        return null;
      }
      const i = currentResult.input;
      return {
        summary: `CLT ${formatCurrency(i.cltGrossSalary)} vs PJ ${formatCurrency(i.pjMonthlyRevenue)} • ${currentResult.pj.billedMonths}m/ano • FGTS ${i.includeFgts ? 'Sim' : 'Não'}`,
        metrics: [
          {
            elementId: 'kpi-verdict-value',
            value: Math.abs(currentResult.monthlyDiffPjMinusClt),
            format: 'currencyPerMonth',
            betterWhen: 'neutral',
          },
          {
            elementId: 'kpi-clt-net',
            value: currentResult.clt.totalNetMonthlyEquivalent,
            format: 'currencyPerMonth',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-pj-net',
            value: currentResult.pj.totalNetMonthlyEquivalent,
            format: 'currencyPerMonth',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-equivalent-pj',
            value: currentResult.equivalentPjMonthlyRevenue,
            format: 'currencyPerMonth',
            betterWhen: 'lower',
          },
        ],
      };
    },
  });

  // Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Comparador Salarial CLT vs. PJ • Base Anualizada',
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getSummary: () => {
      const i = getInputs();
      return `CLT: ${formatCurrency(i.cltGrossSalary)} (Benefícios ${formatCurrency(i.cltBenefits)}/mês • PLR ${formatCurrency(i.cltAnnualPlr)} • FGTS ${i.includeFgts ? 'Sim' : 'Não'}) | PJ: ${formatCurrency(i.pjMonthlyRevenue)}/mês (${i.pjBilledMonths}m/ano • Custos ${formatCurrency(i.pjMonthlyCosts)}/mês)`;
    },
    renderChartsForPrint: () => {
      if (currentResult) cltPjChartManager.renderChartsForPrint(currentResult);
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) cltPjChartManager.updateCharts(currentResult, true);
    },
  });

  // Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getPayload: () => {
      if (
        !currentResult ||
        (currentResult.input.cltGrossSalary <= 0 && currentResult.input.pjMonthlyRevenue <= 0)
      ) {
        return null;
      }
      const { clt, pj, winner, monthlyDiffPjMinusClt, annualDiffPjMinusClt, equivalentPjMonthlyRevenue, equivalentMultiplier } =
        currentResult;
      const sumNet = Math.max(1, clt.totalNetMonthlyEquivalent + Math.max(0, pj.totalNetMonthlyEquivalent));
      const cltPct = (clt.totalNetMonthlyEquivalent / sumNet) * 100;
      const pjPct = Math.max(0, 100 - cltPct);

      const heroTitle =
        winner === 'pj'
          ? 'PJ Compensa Mais (Líquido Equivalente)'
          : winner === 'clt'
            ? 'CLT Compensa Mais (Líquido Equivalente)'
            : 'Empate Técnico CLT vs. PJ';

      return {
        badge: 'CLT vs. PJ',
        title: `CLT ${formatCurrency(clt.grossMonthly)} vs. PJ ${formatCurrency(pj.revenueMonthly)}`,
        heroLabel: heroTitle,
        heroValue: `+${formatCurrency(Math.abs(monthlyDiffPjMinusClt))}/mês`,
        heroSubtitle:
          winner === 'tie'
            ? 'Diferença anual desprezível entre os regimes'
            : `Vantagem anual de +${formatCurrency(Math.abs(annualDiffPjMinusClt))}/ano (${pj.regimeLabel})`,
        proportionBar: [
          { label: 'Líquido CLT', pct: cltPct, color: '#528a74' },
          { label: 'Líquido PJ', pct: pjPct, color: '#d7f58b' },
        ],
        metrics: [
          { label: 'Equiv. CLT', value: `${formatCurrency(clt.totalNetMonthlyEquivalent)}/mês` },
          { label: 'Equiv. PJ', value: `${formatCurrency(pj.totalNetMonthlyEquivalent)}/mês`, accent: 'lime' },
          {
            label: 'PJ Empate',
            value:
              equivalentMultiplier > 0
                ? `${formatCurrency(equivalentPjMonthlyRevenue)} (${equivalentMultiplier.toFixed(2).replace('.', ',')}×)`
                : formatCurrency(equivalentPjMonthlyRevenue),
          },
        ],
        paramsLine: `FGTS: ${currentResult.input.includeFgts ? 'Sim' : 'Não'} • Meses PJ: ${pj.billedMonths}/ano • Imposto Efetivo PJ: ${formatPercent(pj.effectiveTotalTaxRatePct, 1)}`,
        fileSlug: 'comparador-clt-vs-pj',
      };
    },
  });

  // Link Compartilhável (Query Params)
  const hydratedFromUrl = setupShareUrl({
    getParams: () => {
      const i = getInputs();
      return {
        clt: i.cltGrossSalary || null,
        benef: i.cltBenefits || null,
        plr: i.cltAnnualPlr || null,
        dep: i.dependentsCount || null,
        fgts: i.includeFgts ? 1 : 0,
        pj: i.pjMonthlyRevenue || null,
        regime: i.pjRegime,
        aliq: i.pjRegime === 'personalizado' ? i.pjCustomTaxRatePct : null,
        custos: i.pjMonthlyCosts || null,
        meses: i.pjBilledMonths,
      };
    },
    applyParams: (params) => {
      const clt = readNumberParam(params, 'clt');
      const benef = readNumberParam(params, 'benef');
      const plr = readNumberParam(params, 'plr');
      const dep = readNumberParam(params, 'dep');
      const fgts = readStringParam(params, 'fgts');
      const pj = readNumberParam(params, 'pj');
      const regime = readStringParam(params, 'regime');
      const aliq = readNumberParam(params, 'aliq');
      const custos = readNumberParam(params, 'custos');
      const meses = readNumberParam(params, 'meses');

      let changed = false;
      if (clt !== null && cltGrossInput) {
        cltGrossInput.value = formatCurrencyInputValue(clt);
        changed = true;
      }
      if (benef !== null && cltBenefitsInput) {
        cltBenefitsInput.value = formatCurrencyInputValue(benef);
        changed = true;
      }
      if (plr !== null && cltPlrInput) {
        cltPlrInput.value = formatCurrencyInputValue(plr);
        changed = true;
      }
      if (dep !== null && cltDependentsInput) {
        cltDependentsInput.value = String(Math.max(0, Math.min(20, Math.floor(dep))));
        changed = true;
      }
      if (fgts === '0' || fgts === '1') {
        includeFgts = fgts === '1';
        setSegmentedActive(segFgts, includeFgts ? 'yes' : 'no');
        changed = true;
      }
      if (pj !== null && pjRevenueInput) {
        pjRevenueInput.value = formatCurrencyInputValue(pj);
        changed = true;
      }
      if (
        regime === 'simples-iii-fator-r' ||
        regime === 'simples-v' ||
        regime === 'personalizado'
      ) {
        pjRegime = regime;
        setSegmentedActive(segPjRegime, regime);
        updateCustomTaxVisibility();
        changed = true;
      }
      if (aliq !== null && pjCustomTaxInput) {
        pjCustomTaxInput.value = String(aliq).replace('.', ',');
        changed = true;
      }
      if (custos !== null && pjCostsInput) {
        pjCostsInput.value = formatCurrencyInputValue(custos);
        changed = true;
      }
      if (meses === 11 || meses === 12) {
        pjBilledMonths = meses;
        setSegmentedActive(segPjMonths, String(meses));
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
      cltPjChartManager.updateCharts(currentResult, true);
    }
  });

  if (!hydratedFromUrl) {
    updateCustomTaxVisibility();
    syncAllSliders();
    runCalculation(true);
  }
});
