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
import { calculateRendaFixa } from './services/rendaFixaCalculator';
import { rendaFixaChartManager } from './charts/rendaFixaChartManager';
import { rendaFixaAnimManager } from './animations/rendaFixaAnimManager';
import type { RendaFixaInput, RendaFixaResult, RendaFixaTermUnit } from './types/rendaFixa';

type TableTab = 'comparison' | 'equivalence';

// Elementos do Formulário
const form = document.getElementById('rf-form') as HTMLFormElement | null;
const amountInput = document.getElementById('rf-amount') as HTMLInputElement | null;
const termInput = document.getElementById('rf-term') as HTMLInputElement | null;
const segUnit = document.getElementById('seg-rf-unit') as HTMLElement | null;
const termIrHint = document.getElementById('rf-term-ir-hint') as HTMLElement | null;
const cdiInput = document.getElementById('rf-cdi') as HTMLInputElement | null;
const cdbPctInput = document.getElementById('rf-cdb-pct') as HTMLInputElement | null;
const lciPctInput = document.getElementById('rf-lci-pct') as HTMLInputElement | null;
const selicSpreadInput = document.getElementById('rf-selic-spread') as HTMLInputElement | null;
const noticeBannerEl = document.getElementById('rf-notice-banner') as HTMLElement | null;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement | null;

// Elementos de KPI
const kpiWinnerTitle = document.getElementById('kpi-winner-title') as HTMLElement | null;
const kpiWinnerSub = document.getElementById('kpi-winner-sub') as HTMLElement | null;
const kpiCdbSub = document.getElementById('kpi-cdb-sub') as HTMLElement | null;
const kpiLciSub = document.getElementById('kpi-lci-sub') as HTMLElement | null;
const kpiEquivSub = document.getElementById('kpi-equiv-sub') as HTMLElement | null;

// Tabela e Alternadores
const tabComparisonBtn = document.getElementById('tab-comparison') as HTMLButtonElement | null;
const tabEquivalenceBtn = document.getElementById('tab-equivalence') as HTMLButtonElement | null;
const tableHead = document.getElementById('rf-table-head') as HTMLTableSectionElement | null;
const tableBody = document.getElementById('rf-table-body') as HTMLTableSectionElement | null;
const tableBadge = document.getElementById('rf-table-badge') as HTMLElement | null;

// Estado local
let termUnit: RendaFixaTermUnit = 'months';
let currentTab: TableTab = 'comparison';
let currentResult: RendaFixaResult | null = null;

let amountSliderCtrl: TactileSliderController | null = null;
let termSliderCtrl: TactileSliderController | null = null;
let cdiSliderCtrl: TactileSliderController | null = null;
let cdbSliderCtrl: TactileSliderController | null = null;
let lciSliderCtrl: TactileSliderController | null = null;
let scenarioCompare: ScenarioCompareController | null = null;

function setSegmentedActive(container: HTMLElement | null, value: string): void {
  if (!container) return;
  container.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.val === value);
  });
}

function getTermUnitLabel(unit: RendaFixaTermUnit, val: number): string {
  if (unit === 'days') return val === 1 ? 'dia' : 'dias';
  if (unit === 'months') return val === 1 ? 'mês' : 'meses';
  return val === 1 ? 'ano' : 'anos';
}

function getInputs(): RendaFixaInput {
  const principal = parseCurrencyInput(amountInput?.value ?? '');
  const rawTerm = parseInt(termInput?.value ?? '12', 10);
  const termValue = Number.isFinite(rawTerm) && rawTerm > 0 ? rawTerm : 1;

  const rawCdi = (cdiInput?.value ?? '').trim();
  const cdiAnnualPct = rawCdi ? parsePercentageInput(rawCdi) : 12;

  const rawCdb = (cdbPctInput?.value ?? '').trim();
  const cdbPctOfCdi = rawCdb ? parsePercentageInput(rawCdb) : 110;

  const rawLci = (lciPctInput?.value ?? '').trim();
  const lciPctOfCdi = rawLci ? parsePercentageInput(rawLci) : 90;

  const rawSpread = (selicSpreadInput?.value ?? '').trim();
  const selicSpreadPct = rawSpread ? parsePercentageInput(rawSpread) : 0.1;

  return {
    principal,
    termValue,
    termUnit,
    cdiAnnualPct,
    cdbPctOfCdi,
    lciPctOfCdi,
    selicSpreadPct,
  };
}

function syncAllSliders(): void {
  const principal = parseCurrencyInput(amountInput?.value ?? '');
  const amountMax = Math.max(200_000, Math.ceil(principal / 50_000) * 50_000);
  amountSliderCtrl?.setBounds({
    min: 0,
    max: amountMax,
    step: 1000,
    minLabel: 'R$ 0',
    maxLabel: `R$ ${Math.round(amountMax / 1000)} mil`,
  });

  const termVal = Math.max(1, parseInt(termInput?.value ?? '12', 10) || 1);
  if (termUnit === 'days') {
    const maxDays = Math.max(1095, Math.ceil(termVal / 90) * 90);
    termSliderCtrl?.setBounds({
      min: 1,
      max: maxDays,
      step: 1,
      minLabel: '1 dia',
      maxLabel: `${maxDays} dias`,
    });
  } else if (termUnit === 'months') {
    const maxMonths = Math.max(60, Math.ceil(termVal / 12) * 12);
    termSliderCtrl?.setBounds({
      min: 1,
      max: maxMonths,
      step: 1,
      minLabel: '1 mês',
      maxLabel: `${maxMonths} meses`,
    });
  } else {
    const maxYears = Math.max(10, Math.ceil(termVal / 5) * 5);
    termSliderCtrl?.setBounds({
      min: 1,
      max: maxYears,
      step: 1,
      minLabel: '1 ano',
      maxLabel: `${maxYears} anos`,
    });
  }

  cdiSliderCtrl?.syncFromInput();
  cdbSliderCtrl?.syncFromInput();
  lciSliderCtrl?.syncFromInput();
}

function renderTable(result: RendaFixaResult): void {
  if (!tableHead || !tableBody) return;

  if (currentTab === 'comparison') {
    const { cdb, lci, tesouroSelic, input, totalDays, irRatePct } = result;
    const hasPrincipal = input.principal > 0;

    if (!hasPrincipal) {
      tableHead.innerHTML = `
        <tr>
          <th scope="col">Métrica</th>
          <th scope="col">CDB / RDB</th>
          <th scope="col">LCI / LCA</th>
          <th scope="col">Tesouro Selic</th>
        </tr>
      `;
      tableBody.innerHTML = `
        <tr>
          <td colspan="4" style="text-align: center; color: var(--muted); padding: 24px;">
            Informe um valor a investir (ou escolha um exemplo rápido acima) para comparar os 3 títulos linha a linha.
          </td>
        </tr>
      `;
      if (tableBadge) tableBadge.textContent = 'Aguardando simulação';
      return;
    }

    if (tableBadge) {
      tableBadge.textContent = `Prazo: ${totalDays} dias corridos • Faixa IR: ${formatPercent(irRatePct, 1)} • CDI ${formatPercent(input.cdiAnnualPct, 2)} a.a.`;
    }

    tableHead.innerHTML = `
      <tr>
        <th scope="col">Métrica</th>
        <th scope="col">CDB (${formatPercent(input.cdbPctOfCdi, 1)} CDI)</th>
        <th scope="col">LCI/LCA (${formatPercent(input.lciPctOfCdi, 1)} CDI)</th>
        <th scope="col">Tesouro Selic (+${formatPercent(input.selicSpreadPct, 2)})</th>
      </tr>
    `;

    const rows: Array<{
      label: string;
      cdb: string;
      lci: string;
      selic: string;
      rowClass?: string;
    }> = [
      {
        label: 'Taxa Bruta Anual',
        cdb: `${formatPercent(cdb.grossAnnualRatePct, 2)} a.a.`,
        lci: `${formatPercent(lci.grossAnnualRatePct, 2)} a.a.`,
        selic: `${formatPercent(tesouroSelic.grossAnnualRatePct, 2)} a.a.`,
      },
      {
        label: 'Valor Bruto Final',
        cdb: formatCurrency(cdb.grossFinal),
        lci: formatCurrency(lci.grossFinal),
        selic: formatCurrency(tesouroSelic.grossFinal),
      },
      {
        label: 'Rendimento Bruto',
        cdb: `+${formatCurrency(cdb.grossProfit)}`,
        lci: `+${formatCurrency(lci.grossProfit)}`,
        selic: `+${formatCurrency(tesouroSelic.grossProfit)}`,
      },
      {
        label: `IOF (${formatPercent(cdb.iofRatePct, 0)})`,
        cdb: cdb.iofAmount > 0 ? `− ${formatCurrency(cdb.iofAmount)}` : 'Isento (R$ 0,00)',
        lci: 'Isento (R$ 0,00)',
        selic:
          tesouroSelic.iofAmount > 0
            ? `− ${formatCurrency(tesouroSelic.iofAmount)}`
            : 'Isento (R$ 0,00)',
      },
      {
        label: `Imposto de Renda (${formatPercent(irRatePct, 1)})`,
        cdb: cdb.irAmount > 0 ? `− ${formatCurrency(cdb.irAmount)}` : formatCurrency(0),
        lci: 'Isento (0%)',
        selic:
          tesouroSelic.irAmount > 0
            ? `− ${formatCurrency(tesouroSelic.irAmount)}`
            : formatCurrency(0),
      },
      {
        label: 'Taxa de Custódia B3 (0,20% > R$ 10k)',
        cdb: 'Isento',
        lci: 'Isento',
        selic:
          tesouroSelic.custodyFee > 0
            ? `− ${formatCurrency(tesouroSelic.custodyFee)}`
            : 'Isento (≤ R$ 10k)',
      },
      {
        label: 'Rendimento Líquido',
        cdb: `+${formatCurrency(cdb.netProfit)}`,
        lci: `+${formatCurrency(lci.netProfit)}`,
        selic: `+${formatCurrency(tesouroSelic.netProfit)}`,
      },
      {
        label: 'Rentabilidade Líquida (Período / a.a.)',
        cdb: `${formatPercent(cdb.netReturnPeriodPct, 2)} (${formatPercent(cdb.netAnnualRatePct, 2)} a.a.)`,
        lci: `${formatPercent(lci.netReturnPeriodPct, 2)} (${formatPercent(lci.netAnnualRatePct, 2)} a.a.)`,
        selic: `${formatPercent(tesouroSelic.netReturnPeriodPct, 2)} (${formatPercent(tesouroSelic.netAnnualRatePct, 2)} a.a.)`,
      },
      {
        label: 'Valor Líquido de Resgate',
        cdb: formatCurrency(cdb.netFinal),
        lci: formatCurrency(lci.netFinal),
        selic: formatCurrency(tesouroSelic.netFinal),
        rowClass: 'table-row-total',
      },
    ];

    tableBody.innerHTML = rows
      .map(
        (r) => `
          <tr${r.rowClass ? ` class="${r.rowClass}"` : ''}>
            <td><strong>${r.label}</strong></td>
            <td>${r.cdb}</td>
            <td>${r.lci}</td>
            <td>${r.selic}</td>
          </tr>
        `
      )
      .join('');
    return;
  }

  // Aba 2: Tabela de Equivalência por Faixa da Tabela Regressiva de IR (clicável)
  if (tableBadge) {
    tableBadge.textContent = `Clique em qualquer faixa de prazo para aplicar no simulador • CDB ${formatPercent(result.input.cdbPctOfCdi, 1)} vs LCI ${formatPercent(result.input.lciPctOfCdi, 1)}`;
  }

  tableHead.innerHTML = `
    <tr>
      <th scope="col">Faixa de Prazo</th>
      <th scope="col">Alíquota IR</th>
      <th scope="col">LCI p/ Bater o CDB</th>
      <th scope="col">CDB p/ Bater a LCI</th>
      <th scope="col">Melhor no Prazo</th>
    </tr>
  `;

  const activeBracketDays =
    result.totalDays <= 180
      ? 180
      : result.totalDays <= 360
        ? 360
        : result.totalDays <= 720
          ? 540
          : result.totalDays <= 1095
            ? 730
            : 1825;

  tableBody.innerHTML = result.equivalenceByBracket
    .map((row) => {
      const isCurrentBracket = row.days === activeBracketDays;
      const winnerLabel =
        row.winnerId === 'lci'
          ? 'LCI / LCA vence'
          : row.winnerId === 'cdb'
            ? 'CDB vence'
            : 'Empate';
      const winnerColor =
        row.winnerId === 'lci'
          ? 'var(--positive)'
          : row.winnerId === 'cdb'
            ? 'var(--ink)'
            : 'var(--muted)';

      return `
        <tr class="clt-pj-clickable-row${isCurrentBracket ? ' table-row-highlight' : ''}" data-apply-days="${row.days}">
          <td><strong>${row.label}</strong></td>
          <td>${formatPercent(row.irRatePct, 1)}</td>
          <td><strong>${formatPercent(row.equivalentLciPctOfCdi, 2)} CDI</strong></td>
          <td>${formatPercent(row.equivalentCdbPctOfCdi, 2)} CDI</td>
          <td style="color: ${winnerColor}; font-weight: 700;">${winnerLabel}</td>
        </tr>
      `;
    })
    .join('');

  tableBody.querySelectorAll<HTMLTableRowElement>('tr[data-apply-days]').forEach((tr) => {
    tr.addEventListener('click', () => {
      const days = Number(tr.dataset.applyDays);
      if (Number.isFinite(days) && days > 0 && termInput) {
        termUnit = 'days';
        setSegmentedActive(segUnit, 'days');
        termInput.value = String(days);
        syncAllSliders();
        runCalculation(false);
      }
    });
  });
}

function updateUI(result: RendaFixaResult, instant = false): void {
  const { cdb, lci, winner, runnerUp, winnerAdvantageBrl, isTie, input, totalDays } = result;
  const hasPrincipal = input.principal > 0;

  if (termIrHint) {
    const iofText = result.hasIofWarning ? ` + IOF ${result.iofRatePct}%` : '';
    termIrHint.textContent = `${totalDays}d · IR ${formatPercent(result.irRatePct, 1)}${iofText}`;
  }

  // Avisos regulatórios (IOF < 30 dias / Carência mínima LCI 270 dias)
  if (noticeBannerEl) {
    const notes: string[] = [];
    if (result.hasIofWarning) {
      notes.push(
        `Resgates em ${totalDays} ${totalDays === 1 ? 'dia' : 'dias'} sofrem IOF regressivo de ${result.iofRatePct}% sobre o rendimento em CDB e Tesouro Selic (isento a partir de 30 dias).`
      );
    }
    if (result.hasLciLockupWarning) {
      notes.push(
        `Lembrete regulatório (CMN 5.119/2024): novas emissões de LCI e LCA têm carência mínima de 9 meses (270 dias) antes do resgate.`
      );
    }
    if (notes.length > 0 && hasPrincipal) {
      noticeBannerEl.textContent = notes.join(' • ');
      noticeBannerEl.hidden = false;
    } else {
      noticeBannerEl.hidden = true;
    }
  }

  // KPI 1: Campeão
  if (!hasPrincipal) {
    if (kpiWinnerTitle) kpiWinnerTitle.textContent = 'Melhor Opção Líquida';
    if (kpiWinnerSub) kpiWinnerSub.textContent = 'Informe o valor ou clique em um exemplo acima';
  } else if (isTie) {
    if (kpiWinnerTitle) kpiWinnerTitle.textContent = 'Empate Técnico';
    if (kpiWinnerSub) {
      kpiWinnerSub.textContent = `Diferença inferior a R$ 0,05 entre ${winner.shortName} e ${runnerUp.shortName}`;
    }
  } else {
    if (kpiWinnerTitle) kpiWinnerTitle.textContent = `${winner.shortName} Vence`;
    if (kpiWinnerSub) {
      kpiWinnerSub.textContent = `+${formatCurrency(winnerAdvantageBrl)} líquido acima do ${runnerUp.shortName} (${formatPercent(winner.netAnnualRatePct, 2)} a.a. líq.)`;
    }
  }

  // KPI 2: CDB
  if (kpiCdbSub) {
    kpiCdbSub.textContent = hasPrincipal
      ? `Lucro +${formatCurrency(cdb.netProfit)} • Impostos −${formatCurrency(cdb.totalTaxesAndFees)} (${formatPercent(cdb.irRatePct, 1)} IR)`
      : 'Lucro líquido após tabela regressiva de IR';
  }

  // KPI 3: LCI / LCA
  if (kpiLciSub) {
    kpiLciSub.textContent = hasPrincipal
      ? `Lucro +${formatCurrency(lci.netProfit)} isento • ${formatPercent(lci.netAnnualRatePct, 2)} a.a. líquido`
      : '100% isento de Imposto de Renda e IOF';
  }

  // KPI 4: Equivalência
  if (kpiEquivSub) {
    kpiEquivSub.textContent =
      result.equivalentLciPctOfCdi > 0
        ? `Para bater a LCI de ${formatPercent(input.lciPctOfCdi, 1)}, o CDB precisa pagar ${formatPercent(result.equivalentCdbPctOfCdi, 2)} do CDI`
        : 'Mínimo na LCI/LCA para vencer o CDB informado';
  }

  rendaFixaAnimManager.animateCounters(
    hasPrincipal ? winner.netFinal : 0,
    cdb.netFinal,
    lci.netFinal,
    result.equivalentLciPctOfCdi,
    instant
  );

  rendaFixaChartManager.updateCharts(result, instant);
  renderTable(result);
  scenarioCompare?.update();
}

function runCalculation(instant = false): void {
  const input = getInputs();
  currentResult = calculateRendaFixa(input);
  updateUI(currentResult, instant);
}

function resetForm(): void {
  if (amountInput) amountInput.value = '';
  if (termInput) termInput.value = '12';
  if (cdiInput) cdiInput.value = '12,00';
  if (cdbPctInput) cdbPctInput.value = '110';
  if (lciPctInput) lciPctInput.value = '90';
  if (selicSpreadInput) selicSpreadInput.value = '0,10';

  termUnit = 'months';
  setSegmentedActive(segUnit, 'months');

  if (amountInput) attachCurrencyMask(amountInput, null);

  clearShareParamsFromUrl();
  scenarioCompare?.clear();
  rendaFixaAnimManager.resetCounters();
  syncAllSliders();
  runCalculation(true);
}

function setActiveTab(tab: TableTab): void {
  if (currentTab === tab) return;
  currentTab = tab;
  tabComparisonBtn?.classList.toggle('active', tab === 'comparison');
  tabEquivalenceBtn?.classList.toggle('active', tab === 'equivalence');
  if (currentResult) {
    renderTable(currentResult);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  rendaFixaAnimManager.initEntranceAnimations();

  // Máscara monetária e valores padrão de mercado
  if (amountInput) attachCurrencyMask(amountInput, null);
  if (termInput) termInput.value = '12';
  if (cdiInput) cdiInput.value = '12,00';
  if (cdbPctInput) cdbPctInput.value = '110';
  if (lciPctInput) lciPctInput.value = '90';
  if (selicSpreadInput) selicSpreadInput.value = '0,10';

  // Sliders táteis (60fps ao vivo)
  amountSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-rf-amount') as HTMLInputElement | null,
    inputEl: amountInput,
    parseInput: parseCurrencyInput,
    formatToInput: (val) => formatCurrencyInputValue(val),
    onLiveChange: () => runCalculation(true),
  });

  termSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-rf-term') as HTMLInputElement | null,
    inputEl: termInput,
    parseInput: (raw) => parseInt(raw, 10) || 1,
    formatToInput: (val) => String(Math.round(val)),
    onLiveChange: () => runCalculation(true),
  });

  cdiSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-rf-cdi') as HTMLInputElement | null,
    inputEl: cdiInput,
    parseInput: parsePercentageInput,
    formatToInput: (val) => val.toFixed(2).replace('.', ','),
    onLiveChange: () => runCalculation(true),
  });

  cdbSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-rf-cdb') as HTMLInputElement | null,
    inputEl: cdbPctInput,
    parseInput: parsePercentageInput,
    formatToInput: (val) => String(Math.round(val)),
    onLiveChange: () => runCalculation(true),
  });

  lciSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-rf-lci') as HTMLInputElement | null,
    inputEl: lciPctInput,
    parseInput: parsePercentageInput,
    formatToInput: (val) => String(Math.round(val)),
    onLiveChange: () => runCalculation(true),
  });

  // Alternador de unidade do prazo
  segUnit?.querySelectorAll<HTMLButtonElement>('button[data-val]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.val as RendaFixaTermUnit | undefined;
      if (!next || next === termUnit) return;
      termUnit = next;
      setSegmentedActive(segUnit, next);

      if (termInput) {
        if (next === 'days') termInput.value = '365';
        else if (next === 'months') termInput.value = '12';
        else termInput.value = '2';
      }
      syncAllSliders();
      runCalculation(false);
    });
  });

  // Recálculo reativo
  [amountInput, termInput, cdiInput, cdbPctInput, lciPctInput, selicSpreadInput].forEach((el) => {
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
  tabComparisonBtn?.addEventListener('click', () => setActiveTab('comparison'));
  tabEquivalenceBtn?.addEventListener('click', () => setActiveTab('equivalence'));

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: '1 Ano · CDB 110% vs LCI 90%',
      apply: () => {
        if (amountInput) amountInput.value = formatCurrencyInputValue(20000);
        termUnit = 'months';
        setSegmentedActive(segUnit, 'months');
        if (termInput) termInput.value = '12';
        if (cdiInput) cdiInput.value = '12,00';
        if (cdbPctInput) cdbPctInput.value = '110';
        if (lciPctInput) lciPctInput.value = '90';
        if (selicSpreadInput) selicSpreadInput.value = '0,10';
        syncAllSliders();
        runCalculation(false);
      },
    },
    {
      label: 'Curto Prazo · 180 dias (IR 22,5%)',
      apply: () => {
        if (amountInput) amountInput.value = formatCurrencyInputValue(15000);
        termUnit = 'days';
        setSegmentedActive(segUnit, 'days');
        if (termInput) termInput.value = '180';
        if (cdiInput) cdiInput.value = '13,25';
        if (cdbPctInput) cdbPctInput.value = '105';
        if (lciPctInput) lciPctInput.value = '88';
        if (selicSpreadInput) selicSpreadInput.value = '0,10';
        syncAllSliders();
        runCalculation(false);
      },
    },
    {
      label: 'Longo Prazo · 3 Anos (IR 15%)',
      apply: () => {
        if (amountInput) amountInput.value = formatCurrencyInputValue(50000);
        termUnit = 'years';
        setSegmentedActive(segUnit, 'years');
        if (termInput) termInput.value = '3';
        if (cdiInput) cdiInput.value = '12,00';
        if (cdbPctInput) cdbPctInput.value = '115';
        if (lciPctInput) lciPctInput.value = '94';
        if (selicSpreadInput) selicSpreadInput.value = '0,12';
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
      if (!currentResult || currentResult.input.principal <= 0) return null;
      const i = currentResult.input;
      return {
        summary: `${formatCurrency(i.principal)} por ${i.termValue} ${getTermUnitLabel(i.termUnit, i.termValue)} • CDB ${formatPercent(i.cdbPctOfCdi, 0)} vs LCI ${formatPercent(i.lciPctOfCdi, 0)}`,
        metrics: [
          {
            elementId: 'kpi-winner-value',
            value: currentResult.winner.netFinal,
            format: 'currency',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-cdb-net',
            value: currentResult.cdb.netFinal,
            format: 'currency',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-lci-net',
            value: currentResult.lci.netFinal,
            format: 'currency',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-equiv-lci',
            value: currentResult.equivalentLciPctOfCdi,
            format: 'percent',
            betterWhen: 'neutral',
          },
        ],
      };
    },
  });

  // Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Comparador de Renda Fixa • CDB vs. LCI/LCA vs. Tesouro Selic',
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getSummary: () => {
      const i = getInputs();
      return `Valor: ${formatCurrency(i.principal)} • Prazo: ${i.termValue} ${getTermUnitLabel(i.termUnit, i.termValue)} • CDI: ${formatPercent(i.cdiAnnualPct, 2)} a.a. • CDB: ${formatPercent(i.cdbPctOfCdi, 1)} • LCI/LCA: ${formatPercent(i.lciPctOfCdi, 1)}`;
    },
    renderChartsForPrint: () => {
      if (currentResult) rendaFixaChartManager.renderChartsForPrint(currentResult);
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) rendaFixaChartManager.updateCharts(currentResult, true);
    },
  });

  // Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) runCalculation(false);
    },
    getPayload: () => {
      if (!currentResult || currentResult.input.principal <= 0) return null;
      const { cdb, lci, winner, runnerUp, winnerAdvantageBrl, isTie, input, totalDays, irRatePct } =
        currentResult;
      const totalNetSum = Math.max(1, cdb.netProfit + lci.netProfit);
      const cdbPct = (cdb.netProfit / totalNetSum) * 100;
      const lciPct = Math.max(0, 100 - cdbPct);

      return {
        badge: 'Renda Fixa',
        title: `CDB ${formatPercent(input.cdbPctOfCdi, 0)} vs. LCI/LCA ${formatPercent(input.lciPctOfCdi, 0)} (${totalDays} dias)`,
        heroLabel: isTie ? 'Empate Técnico no Resgate Líquido' : `Melhor Opção: ${winner.shortName}`,
        heroValue: formatCurrency(winner.netFinal),
        heroSubtitle: isTie
          ? `Resgate líquido equivalente entre ${winner.shortName} e ${runnerUp.shortName}`
          : `+${formatCurrency(winnerAdvantageBrl)} líquido acima do ${runnerUp.shortName} (IR ${formatPercent(irRatePct, 1)})`,
        proportionBar: [
          { label: 'Lucro CDB', pct: cdbPct, color: '#528a74' },
          { label: 'Lucro LCI/LCA', pct: lciPct, color: '#d7f58b' },
        ],
        metrics: [
          { label: 'Líquido CDB', value: formatCurrency(cdb.netFinal) },
          { label: 'Líquido LCI/LCA', value: formatCurrency(lci.netFinal), accent: 'lime' },
          {
            label: 'LCI Empate',
            value: `${formatPercent(currentResult.equivalentLciPctOfCdi, 2)} CDI`,
          },
        ],
        paramsLine: `Investimento: ${formatCurrency(input.principal)} • CDI: ${formatPercent(input.cdiAnnualPct, 2)} a.a. • Tesouro Selic Líq.: ${formatCurrency(currentResult.tesouroSelic.netFinal)}`,
        fileSlug: 'comparador-renda-fixa-cdb-lci',
      };
    },
  });

  // Link Compartilhável (Query Params)
  const hydratedFromUrl = setupShareUrl({
    getParams: () => {
      const i = getInputs();
      return {
        valor: i.principal || null,
        prazo: i.termValue,
        unid: i.termUnit,
        cdi: i.cdiAnnualPct,
        cdb: i.cdbPctOfCdi,
        lci: i.lciPctOfCdi,
        spread: i.selicSpreadPct,
      };
    },
    applyParams: (params) => {
      const valor = readNumberParam(params, 'valor');
      const prazo = readNumberParam(params, 'prazo');
      const unid = readStringParam(params, 'unid');
      const cdi = readNumberParam(params, 'cdi');
      const cdb = readNumberParam(params, 'cdb');
      const lci = readNumberParam(params, 'lci');
      const spread = readNumberParam(params, 'spread');

      let changed = false;
      if (valor !== null && amountInput) {
        amountInput.value = formatCurrencyInputValue(valor);
        changed = true;
      }
      if (unid === 'days' || unid === 'months' || unid === 'years') {
        termUnit = unid;
        setSegmentedActive(segUnit, unid);
        changed = true;
      }
      if (prazo !== null && prazo >= 1 && termInput) {
        termInput.value = String(Math.floor(prazo));
        changed = true;
      }
      if (cdi !== null && cdiInput) {
        cdiInput.value = cdi.toFixed(2).replace('.', ',');
        changed = true;
      }
      if (cdb !== null && cdbPctInput) {
        cdbPctInput.value = String(cdb).replace('.', ',');
        changed = true;
      }
      if (lci !== null && lciPctInput) {
        lciPctInput.value = String(lci).replace('.', ',');
        changed = true;
      }
      if (spread !== null && selicSpreadInput) {
        selicSpreadInput.value = spread.toFixed(2).replace('.', ',');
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
      rendaFixaChartManager.updateCharts(currentResult, true);
    }
  });

  if (!hydratedFromUrl) {
    syncAllSliders();
    runCalculation(true);
  }
});
