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
  attachCurrencyMask,
  formatCurrencyInputValue,
  parseCurrencyInput,
  parsePercentageInput,
  parseIntegerInput,
} from './utils/masks';
import { formatCurrency } from './utils/formatters';
import { calcularFii } from './services/fiiCalculator';
import { FiiChartManager } from './charts/fiiChartManager';
import { fiiAnimManager } from './animations/fiiAnimManager';
import type { FiiInput, FiiResult } from './types/fii';

// Instâncias
const chartManager = new FiiChartManager();

// Elementos do Formulário
const form = document.getElementById('fii-form') as HTMLFormElement;
const tickerInput = document.getElementById('fii-ticker') as HTMLInputElement;
const dyInput = document.getElementById('fii-dy') as HTMLInputElement;
const valorCotaInput = document.getElementById('fii-valor-cota') as HTMLInputElement;
const cotasIniciaisInput = document.getElementById('fii-cotas-iniciais') as HTMLInputElement;
const cotasMensaisInput = document.getElementById('fii-cotas-mensais') as HTMLInputElement;
const prazoSelect = document.getElementById('fii-prazo') as HTMLSelectElement;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
const badgePrazo = document.getElementById('badge-prazo') as HTMLElement;

// Elementos de Tabela e Resumo
const tableBody = document.getElementById('fii-table-body') as HTMLTableSectionElement;
const subtextMagicNumber = document.getElementById('kpi-magic-status') as HTMLElement;
const subtextPatrimonio = document.getElementById('kpi-patrimonio-sub') as HTMLElement;
const subtextRendimento = document.getElementById('kpi-rendimento-sub') as HTMLElement;
const subtextCotasRendimento = document.getElementById('kpi-cotas-sub') as HTMLElement;

let currentResult: FiiResult | null = null;
let dySliderCtrl: TactileSliderController | null = null;
let cotasMensaisSliderCtrl: TactileSliderController | null = null;
let scenarioCompare: ScenarioCompareController | null = null;

function getInputs(): FiiInput {
  const ticker = tickerInput.value.trim() || 'FII';
  const dividendYieldAnual = parsePercentageInput(dyInput.value);
  const valorCota = parseCurrencyInput(valorCotaInput.value);
  const cotasIniciais = parseIntegerInput(cotasIniciaisInput.value);
  const cotasAporteMensal = parseIntegerInput(cotasMensaisInput.value);
  const prazoMeses = parseInt(prazoSelect?.value || '24', 10);

  return {
    ticker,
    dividendYieldAnual,
    valorCota,
    cotasIniciais,
    cotasAporteMensal,
    prazoMeses,
  };
}

function renderTable(result: FiiResult): void {
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (result.cronograma.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--muted); padding: 3rem 1rem; font-size: 14px;">
          Preencha os campos acima para ver a simulação mês a mês.
        </td>
      </tr>
    `;
    return;
  }

  const fragment = document.createDocumentFragment();

  result.cronograma.forEach((item) => {
    const tr = document.createElement('tr');

    // Badge visual quando o número mágico é atingido (sem emoji)
    const magicBadge = (item.mes === result.mesMagicNumber)
      ? '<span style="display: inline-block; font-size: 10px; background: var(--green-soft); color: var(--green); padding: 2px 6px; border-radius: 6px; font-weight: 700; margin-left: 6px;">Magic Number</span>'
      : '';

    tr.innerHTML = `
      <td><strong>Mês ${item.mes}</strong></td>
      <td class="col-highlight-total">${item.cotasTotalFim} cotas ${magicBadge}</td>
      <td>${formatCurrency(item.patrimonioTotal)}</td>
      <td class="col-highlight-profit">+ ${formatCurrency(item.rendimentoMes)}</td>
      <td><strong>${item.cotasCompradasRendimento} ${item.cotasCompradasRendimento === 1 ? 'cota' : 'cotas'}</strong></td>
      <td style="color: var(--muted); font-size: 12px;">${item.cotasAporte > 0 ? '+ ' + item.cotasAporte : '0'}</td>
    `;
    fragment.appendChild(tr);
  });

  tableBody.appendChild(fragment);
}

function updateUI(result: FiiResult, instant = false): void {
  currentResult = result;

  // 1. Animação GSAP nos KPIs
  fiiAnimManager.animateCounters(
    result.patrimonioFinal,
    result.rendimentoMensalFinal,
    result.cotasReinvestidas,
    result.magicNumber
  );

  // 2. Textos de apoio nos cards
  if (subtextPatrimonio) {
    subtextPatrimonio.textContent = result.totalCotasFinal > 0
      ? `${result.totalCotasFinal} cotas totais de ${result.ticker}`
      : '0 cotas totais';
  }

  if (subtextRendimento) {
    if (result.patrimonioFinal > 0) {
      const dyEfetivo = ((result.rendimentoMensalFinal / result.patrimonioFinal) * 100);
      subtextRendimento.textContent = isNaN(dyEfetivo)
        ? 'Dividendos isentos de IR'
        : `~${dyEfetivo.toFixed(2)}% ao mês em dividendos isentos`;
    } else {
      subtextRendimento.textContent = 'Dividendos isentos de IR';
    }
  }

  if (subtextCotasRendimento) {
    const pctRendimento = result.totalCotasFinal > 0
      ? ((result.cotasReinvestidas / result.totalCotasFinal) * 100).toFixed(1)
      : '0';
    subtextCotasRendimento.textContent = `${pctRendimento}% do seu total veio só dos rendimentos`;
  }

  if (subtextMagicNumber) {
    if (result.magicNumber === 0) {
      subtextMagicNumber.textContent = 'Para comprar 1 cota todo mês sozinho';
    } else if (result.atingiuMagicNumber) {
      const mesTxt = result.mesMagicNumber ? `no mês ${result.mesMagicNumber}` : 'na simulação';
      subtextMagicNumber.innerHTML = `<span style="color: var(--positive); font-weight: 600;">Meta batida ${mesTxt}! O fundo compra cotas sozinho!</span>`;
    } else {
      const faltam = Math.max(0, result.magicNumber - result.totalCotasFinal);
      subtextMagicNumber.textContent = `Faltam ${faltam} cotas para o efeito autossustentável`;
    }
  }

  // 3. Atualiza Gráfico Donut de Proporção
  chartManager.updateChart(result, instant);

  // 4. Renderiza Tabela de evolução
  renderTable(result);

  // 5. Atualiza deltas de comparação Cenário A vs. B ao vivo
  scenarioCompare?.update();
}

function runCalculation(instant = false): void {
  const inputs = getInputs();
  const result = calcularFii(inputs);
  updateUI(result, instant);
}

function resetForm(): void {
  tickerInput.value = '';
  dyInput.value = '';
  valorCotaInput.value = '';
  cotasIniciaisInput.value = '';
  cotasMensaisInput.value = '';
  if (prazoSelect) prazoSelect.value = '24';
  if (badgePrazo) badgePrazo.textContent = '24 Meses';

  dySliderCtrl?.syncFromInput();
  cotasMensaisSliderCtrl?.syncFromInput();

  clearShareParamsFromUrl();
  scenarioCompare?.clear();
  runCalculation();
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  fiiAnimManager.initEntranceAnimations();

  // Aplica máscara de moeda iniciando vazia (sem valor pré-preenchido)
  attachCurrencyMask(valorCotaInput, null);

  // Todos os campos iniciam vazios
  tickerInput.value = '';
  dyInput.value = '';
  cotasIniciaisInput.value = '';
  cotasMensaisInput.value = '';
  if (prazoSelect) prazoSelect.value = '24';
  if (badgePrazo) badgePrazo.textContent = '24 Meses';

  // Eventos de recálculo em tempo real
  const inputsToListen = [tickerInput, dyInput, valorCotaInput, cotasIniciaisInput, cotasMensaisInput, prazoSelect];
  inputsToListen.forEach((el) => {
    if (!el) return;
    el.addEventListener('input', () => {
      if (el === prazoSelect && badgePrazo) {
        badgePrazo.textContent = `${prazoSelect.value} Meses`;
      }
      runCalculation();
    });
    el.addEventListener('change', () => {
      if (el === prazoSelect && badgePrazo) {
        badgePrazo.textContent = `${prazoSelect.value} Meses`;
      }
      runCalculation();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runCalculation();
  });

  btnClear?.addEventListener('click', resetForm);

  // Sliders táteis (60fps ao vivo)
  dySliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fii-dy') as HTMLInputElement | null,
    inputEl: dyInput,
    parseInput: (raw) => parsePercentageInput(raw),
    formatToInput: (val) => val.toFixed(1).replace('.', ','),
    onLiveChange: () => runCalculation(true),
  });

  cotasMensaisSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fii-cotas-mensais') as HTMLInputElement | null,
    inputEl: cotasMensaisInput,
    parseInput: (raw) => parseIntegerInput(raw),
    formatToInput: (val) => String(Math.round(val)),
    onLiveChange: () => runCalculation(true),
  });

  // Configura Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Simulador de Fundos Imobiliários (Efeito Bola de Neve)',
    ensureCalculated: () => {
      if (!currentResult) runCalculation();
    },
    getSummary: () => {
      const ticker = tickerInput.value.trim().toUpperCase();
      const cota = parseCurrencyInput(valorCotaInput.value);
      const dy = dyInput.value.trim() || '0';
      const prazo = prazoSelect?.value || '24';
      const prefix = ticker ? `${ticker} • ` : '';
      return `${prefix}Cota: ${formatCurrency(cota)} • DY: ${dy}%/mês • Prazo: ${prazo} meses`;
    },
    renderChartsForPrint: () => {
      if (currentResult) {
        chartManager.renderChartsForPrint(currentResult);
      }
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) {
        chartManager.updateChart(currentResult);
      }
    },
  });

  // Configura Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    ensureCalculated: () => {
      if (!currentResult) runCalculation();
    },
    getPayload: () => {
      if (!currentResult) return null;
      const inputs = getInputs();
      const totalCotas = currentResult.totalCotasFinal;
      const bolsoCotas = Math.max(0, totalCotas - currentResult.cotasReinvestidas);
      const bolsoPct = totalCotas > 0 ? (bolsoCotas / totalCotas) * 100 : 0;
      const provPct = totalCotas > 0 ? (currentResult.cotasReinvestidas / totalCotas) * 100 : 0;

      return {
        badge: 'Fundos Imobiliários',
        title: `Efeito Bola de Neve • ${currentResult.ticker.toUpperCase()}`,
        heroLabel: 'Renda Mensal Final (Isenta)',
        heroValue: formatCurrency(currentResult.rendimentoMensalFinal),
        heroSubtitle: currentResult.atingiuMagicNumber
          ? `Magic Number atingido (${currentResult.magicNumber} cotas) — o fundo já compra novas cotas sozinho`
          : `Patrimônio projetado de ${formatCurrency(currentResult.patrimonioFinal)} (${totalCotas} cotas totais)`,
        proportionBar:
          totalCotas > 0
            ? [
                { label: 'Cotas do Bolso', pct: bolsoPct, color: '#528a74' },
                { label: 'Via Proventos', pct: provPct, color: '#d7f58b' },
              ]
            : undefined,
        metrics: [
          { label: 'Patrimônio Final', value: formatCurrency(currentResult.patrimonioFinal) },
          { label: 'Magic Number', value: `${currentResult.magicNumber} cotas`, accent: 'lime' },
          { label: 'Via Proventos', value: `+${currentResult.cotasReinvestidas} cotas` },
        ],
        paramsLine: `${currentResult.ticker.toUpperCase()} • Cota: ${formatCurrency(inputs.valorCota)} • DY: ${inputs.dividendYieldAnual}% a.a. • Prazo: ${inputs.prazoMeses} meses`,
        fileSlug: 'fundos-imobiliarios',
      };
    },
  });

  // Configura Comparador Cenário A vs. B com Delta Visual ao Vivo
  scenarioCompare = setupScenarioCompare({
    ensureCalculated: () => {
      if (!currentResult) runCalculation();
    },
    getSnapshot: () => {
      if (!currentResult) return null;
      const inputs = getInputs();
      return {
        summary: `${currentResult.ticker.toUpperCase()} • Cota ${formatCurrency(inputs.valorCota)} • DY ${inputs.dividendYieldAnual}% a.a. • +${inputs.cotasAporteMensal} cotas/mês (${inputs.prazoMeses}m)`,
        metrics: [
          {
            elementId: 'kpi-patrimonio',
            value: currentResult.patrimonioFinal,
            format: 'currency',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-rendimento-mensal',
            value: currentResult.rendimentoMensalFinal,
            format: 'currencyPerMonth',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-cotas-rendimento',
            value: currentResult.cotasReinvestidas,
            format: 'quotas',
            betterWhen: 'higher',
          },
          {
            elementId: 'kpi-magic-number',
            value: currentResult.magicNumber,
            format: 'quotas',
            betterWhen: 'lower',
          },
        ],
      };
    },
  });

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'MXRF11 · Base R$ 10',
      apply: () => {
        tickerInput.value = 'MXRF11';
        dyInput.value = '11,5';
        valorCotaInput.value = formatCurrencyInputValue(10);
        cotasIniciaisInput.value = '50';
        cotasMensaisInput.value = '20';
        if (prazoSelect) prazoSelect.value = '24';
        if (badgePrazo) badgePrazo.textContent = '24 Meses';
        dySliderCtrl?.syncFromInput();
        cotasMensaisSliderCtrl?.syncFromInput();
        runCalculation();
      },
    },
    {
      label: 'HGLG11 · Logística',
      apply: () => {
        tickerInput.value = 'HGLG11';
        dyInput.value = '9,2';
        valorCotaInput.value = formatCurrencyInputValue(158);
        cotasIniciaisInput.value = '15';
        cotasMensaisInput.value = '3';
        if (prazoSelect) prazoSelect.value = '36';
        if (badgePrazo) badgePrazo.textContent = '36 Meses';
        dySliderCtrl?.syncFromInput();
        cotasMensaisSliderCtrl?.syncFromInput();
        runCalculation();
      },
    },
    {
      label: 'Bola de Neve · 60 meses',
      apply: () => {
        tickerInput.value = 'KNCR11';
        dyInput.value = '12,4';
        valorCotaInput.value = formatCurrencyInputValue(102);
        cotasIniciaisInput.value = '30';
        cotasMensaisInput.value = '5';
        if (prazoSelect) prazoSelect.value = '60';
        if (badgePrazo) badgePrazo.textContent = '60 Meses';
        dySliderCtrl?.syncFromInput();
        cotasMensaisSliderCtrl?.syncFromInput();
        runCalculation();
      },
    },
  ]);

  // Re-renderizar gráfico se alternar Dark/Light mode
  const observer = new MutationObserver(() => {
    if (currentResult) {
      chartManager.updateChart(currentResult);
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Configura Link Compartilhável (Query Params)
  const hydratedFromUrl = setupShareUrl({
    getParams: () => ({
      ticker: tickerInput.value.trim().toUpperCase() || null,
      dy: parsePercentageInput(dyInput.value) || null,
      cota: parseCurrencyInput(valorCotaInput.value) || null,
      ini: parseIntegerInput(cotasIniciaisInput.value) || null,
      mes: parseIntegerInput(cotasMensaisInput.value) || null,
      prazo: prazoSelect?.value || '24',
    }),
    applyParams: (params) => {
      const ticker = readStringParam(params, 'ticker');
      const dy = readNumberParam(params, 'dy');
      const cota = readNumberParam(params, 'cota');
      const ini = readIntParam(params, 'ini');
      const mes = readIntParam(params, 'mes');
      const prazo = readIntParam(params, 'prazo');

      let changed = false;
      if (ticker !== null) {
        tickerInput.value = ticker.toUpperCase();
        changed = true;
      }
      if (dy !== null) {
        dyInput.value = String(dy).replace('.', ',');
        changed = true;
      }
      if (cota !== null) {
        valorCotaInput.value = formatCurrencyInputValue(cota);
        changed = true;
      }
      if (ini !== null) {
        cotasIniciaisInput.value = String(ini);
        changed = true;
      }
      if (mes !== null) {
        cotasMensaisInput.value = String(mes);
        changed = true;
      }
      if (prazo !== null && prazoSelect) {
        const optionExists = Array.from(prazoSelect.options).some(
          (opt) => opt.value === String(prazo)
        );
        if (optionExists) {
          prazoSelect.value = String(prazo);
          if (badgePrazo) badgePrazo.textContent = `${prazo} Meses`;
          changed = true;
        }
      }
      return changed;
    },
    onAfterHydrate: () => {
      dySliderCtrl?.syncFromInput();
      cotasMensaisSliderCtrl?.syncFromInput();
      runCalculation();
    },
  });

  // Executa o cálculo inicial com campos zerados (se não veio de link compartilhado)
  if (!hydratedFromUrl) {
    runCalculation();
  }
});
