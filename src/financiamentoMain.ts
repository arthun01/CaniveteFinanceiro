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
  parseCurrencyInput,
  parsePercentageInput,
  parseIntegerInput,
  formatCurrencyInputValue,
} from './utils/masks';
import { formatCurrency, formatPercent } from './utils/formatters';
import { resolverFinanciamento } from './services/financiamentoCalculator';
import { FinanciamentoChartManager } from './charts/financiamentoChartManager';
import { financiamentoAnimManager } from './animations/financiamentoAnimManager';
import type { ModoFinanciamento, FinanciamentoResult } from './types/financiamento';

// Instâncias
const chartManager = new FinanciamentoChartManager();

// Elementos do Formulário
const form = document.getElementById('fin-form') as HTMLFormElement;
const mesesInput = document.getElementById('fin-meses') as HTMLInputElement;
const jurosInput = document.getElementById('fin-juros') as HTMLInputElement;
const prestacaoInput = document.getElementById('fin-prestacao') as HTMLInputElement;
const financiadoInput = document.getElementById('fin-financiado') as HTMLInputElement;
const btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
const errorAlert = document.getElementById('fin-error-alert') as HTMLElement;

// Indicadores visuais do campo alvo
const badgeTargetMeses = document.getElementById('badge-target-meses') as HTMLElement;
const badgeTargetJuros = document.getElementById('badge-target-juros') as HTMLElement;
const badgeTargetPrestacao = document.getElementById('badge-target-prestacao') as HTMLElement;
const badgeTargetFinanciado = document.getElementById('badge-target-financiado') as HTMLElement;

// Botoes do seletor de modalidade
const modeButtons = document.querySelectorAll<HTMLButtonElement>('.mode-btn');

// Elementos de KPI e Tabela
const kpiResultadoTitle = document.getElementById('kpi-resultado-title') as HTMLElement;
const kpiResultadoSub = document.getElementById('kpi-resultado-sub') as HTMLElement;
const kpiFinanciado = document.getElementById('kpi-financiado') as HTMLElement;
const kpiTotalPagoSub = document.getElementById('kpi-total-pago-sub') as HTMLElement;
const kpiCustoEfetivo = document.getElementById('kpi-custo-efetivo') as HTMLElement;
const badgeParcelas = document.getElementById('badge-parcelas') as HTMLElement;
const tableBody = document.getElementById('price-table-body') as HTMLTableSectionElement;

let currentMode: ModoFinanciamento = 'prestacao';
let currentResult: FinanciamentoResult | null = null;
let mesesSliderCtrl: TactileSliderController | null = null;
let jurosSliderCtrl: TactileSliderController | null = null;
let scenarioCompare: ScenarioCompareController | null = null;

/**
 * Atualiza o estado da interface ao trocar a variável a ser calculada
 */
function setMode(newMode: ModoFinanciamento): void {
  currentMode = newMode;
  hideError();

  // Atualiza botões
  modeButtons.forEach((btn) => {
    if (btn.dataset.mode === newMode) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Reseta atributos e badges
  [badgeTargetMeses, badgeTargetJuros, badgeTargetPrestacao, badgeTargetFinanciado].forEach((b) => {
    if (b) b.style.display = 'none';
  });

  // Habilita todos os inputs primeiro
  [mesesInput, jurosInput, prestacaoInput, financiadoInput].forEach((inp) => {
    inp.readOnly = false;
    inp.style.background = '';
    inp.style.opacity = '1';
  });

  mesesInput.placeholder = 'Ex: 24';
  jurosInput.placeholder = 'Ex: 1,99';
  prestacaoInput.placeholder = 'R$ 0,00';
  financiadoInput.placeholder = 'R$ 0,00';

  // Configura o campo alvo específico
  switch (newMode) {
    case 'prestacao':
      if (badgeTargetPrestacao) badgeTargetPrestacao.style.display = 'inline-block';
      prestacaoInput.readOnly = true;
      prestacaoInput.value = '';
      prestacaoInput.placeholder = 'Será calculado automaticamente';
      if (kpiResultadoTitle) kpiResultadoTitle.textContent = 'Valor da Prestação (p)';
      if (kpiResultadoSub) kpiResultadoSub.textContent = 'Parcela periódica fixa postecipada';
      break;

    case 'financiado':
      if (badgeTargetFinanciado) badgeTargetFinanciado.style.display = 'inline-block';
      financiadoInput.readOnly = true;
      financiadoInput.value = '';
      financiadoInput.placeholder = 'Será calculado automaticamente';
      if (kpiResultadoTitle) kpiResultadoTitle.textContent = 'Valor Financiado (q₀)';
      if (kpiResultadoSub) kpiResultadoSub.textContent = 'Capital presente sem a entrada';
      break;

    case 'juros':
      if (badgeTargetJuros) badgeTargetJuros.style.display = 'inline-block';
      jurosInput.readOnly = true;
      jurosInput.value = '';
      jurosInput.placeholder = 'Será calculado';
      if (kpiResultadoTitle) kpiResultadoTitle.textContent = 'Taxa de Juros Mensal (j)';
      if (kpiResultadoSub) kpiResultadoSub.textContent = 'Taxa de juros embutida na operação';
      break;

    case 'meses':
      if (badgeTargetMeses) badgeTargetMeses.style.display = 'inline-block';
      mesesInput.readOnly = true;
      mesesInput.value = '';
      mesesInput.placeholder = 'Será calculado';
      if (kpiResultadoTitle) kpiResultadoTitle.textContent = 'Número de Meses (n)';
      if (kpiResultadoSub) kpiResultadoSub.textContent = 'Prazo total para quitação';
      break;
  }

  mesesSliderCtrl?.setVisible(newMode !== 'meses');
  jurosSliderCtrl?.setVisible(newMode !== 'juros');
  mesesSliderCtrl?.syncFromInput();
  jurosSliderCtrl?.syncFromInput();
}

function showError(msg: string): void {
  if (!errorAlert) return;
  errorAlert.textContent = msg;
  errorAlert.style.display = 'block';
}

function hideError(): void {
  if (!errorAlert) return;
  errorAlert.style.display = 'none';
  errorAlert.textContent = '';
}

function renderTable(result: FinanciamentoResult): void {
  if (!tableBody) return;
  tableBody.innerHTML = '';

  if (result.cronograma.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--muted); padding: 3rem 1rem; font-size: 14px;">
          Preencha os campos e clique em Calcular para visualizar a tabela de amortização.
        </td>
      </tr>
    `;
    return;
  }

  const fragment = document.createDocumentFragment();

  result.cronograma.forEach((item) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>Mês ${item.mes}</strong></td>
      <td class="col-highlight-total">${formatCurrency(item.prestacao)}</td>
      <td style="color: #e11d48; font-weight: 500;">${formatCurrency(item.juros)}</td>
      <td style="color: var(--positive); font-weight: 600;">${formatCurrency(item.amortizacao)}</td>
      <td>${formatCurrency(item.saldoDevedor)}</td>
    `;
    fragment.appendChild(tr);
  });

  tableBody.appendChild(fragment);
}

function updateUI(result: FinanciamentoResult, instant = false): void {
  currentResult = result;
  hideError();

  // 1. Atualiza campo calculado no formulário
  if (currentMode === 'prestacao') {
    prestacaoInput.value = formatCurrencyInputValue(result.valorPrestacao);
  } else if (currentMode === 'financiado') {
    financiadoInput.value = formatCurrencyInputValue(result.valorFinanciado);
  } else if (currentMode === 'juros') {
    jurosInput.value = result.taxaJurosMensal.toFixed(4).replace('.', ',');
  } else if (currentMode === 'meses') {
    mesesInput.value = Math.round(result.meses).toString();
  }

  // 2. Animação de contadores nos cards de KPI
  let valDestaque = 0;
  if (currentMode === 'prestacao') valDestaque = result.valorPrestacao;
  else if (currentMode === 'financiado') valDestaque = result.valorFinanciado;
  else if (currentMode === 'juros') valDestaque = result.taxaJurosMensal;
  else if (currentMode === 'meses') valDestaque = result.meses;

  financiamentoAnimManager.animateCounters(
    currentMode,
    valDestaque,
    result.totalPago,
    result.totalJuros,
    result.porcentagemJuros
  );

  // 3. Textos de apoio dos KPIs
  if (kpiFinanciado) {
    kpiFinanciado.textContent = formatCurrency(result.valorFinanciado);
  }

  if (kpiResultadoSub) {
    if (currentMode === 'juros') {
      kpiResultadoSub.textContent = `Equivalente anual: ${result.taxaJurosAnual.toFixed(2).replace('.', ',')}% a.a.`;
    } else if (currentMode === 'meses') {
      kpiResultadoSub.textContent = `Prazo total de ${Math.round(result.meses)} parcelas mensais`;
    } else if (currentMode === 'prestacao') {
      kpiResultadoSub.textContent = `Parcela fixa mensal em ${result.cronograma.length}x`;
    } else {
      kpiResultadoSub.textContent = `Capital financiado inicial sem a entrada`;
    }
  }

  if (kpiTotalPagoSub) {
    kpiTotalPagoSub.textContent = `${result.cronograma.length} parcelas de ${formatCurrency(result.valorPrestacao)}`;
  }

  if (kpiCustoEfetivo) {
    kpiCustoEfetivo.textContent = `${result.porcentagemJuros.toFixed(1).replace('.', ',')}% do total pago é juros`;
  }

  if (badgeParcelas) {
    badgeParcelas.textContent = `${result.cronograma.length} Parcelas Fixas`;
  }

  // 4. Gráfico Donut de Proporção
  chartManager.updateChart(result, instant);

  // 5. Tabela de Amortização Price
  renderTable(result);

  // 6. Atualiza deltas de comparação Cenário A vs. B ao vivo
  scenarioCompare?.update();
}

function runCalculation(instant = false, silentErrors = false): void {
  if (!silentErrors) {
    hideError();
  }

  const meses = parseIntegerInput(mesesInput.value);
  const taxaJurosMensal = parsePercentageInput(jurosInput.value);
  const valorPrestacao = parseCurrencyInput(prestacaoInput.value);
  const valorFinanciado = parseCurrencyInput(financiadoInput.value);

  try {
    const result = resolverFinanciamento({
      meses: currentMode === 'meses' ? undefined : meses,
      taxaJurosMensal: currentMode === 'juros' ? undefined : taxaJurosMensal,
      valorPrestacao: currentMode === 'prestacao' ? undefined : valorPrestacao,
      valorFinanciado: currentMode === 'financiado' ? undefined : valorFinanciado,
      modoDesejado: currentMode,
    });

    updateUI(result, instant);
  } catch (err: any) {
    if (!silentErrors) {
      showError(err.message || 'Erro ao efetuar o cálculo. Verifique os valores informados.');
    }
  }
}

function resetForm(): void {
  hideError();
  mesesInput.value = '';
  jurosInput.value = '';
  prestacaoInput.value = '';
  financiadoInput.value = '';

  if (kpiFinanciado) kpiFinanciado.textContent = 'R$ 0,00';
  if (badgeParcelas) badgeParcelas.textContent = '0 Parcelas';

  financiamentoAnimManager.resetCounters();
  chartManager.renderProportionChart(undefined);

  if (tableBody) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; color: var(--muted); padding: 3rem 1rem; font-size: 14px;">
          Preencha os dados e clique em Calcular para visualizar o cronograma completo da Tabela Price.
        </td>
      </tr>
    `;
  }

  clearShareParamsFromUrl();
  scenarioCompare?.clear();
  setMode('prestacao');
  mesesSliderCtrl?.syncFromInput();
  jurosSliderCtrl?.syncFromInput();
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  setupNavbar();
  financiamentoAnimManager.initEntranceAnimations();

  // Aplica máscaras de moeda
  attachCurrencyMask(prestacaoInput, null);
  attachCurrencyMask(financiadoInput, null);

  // Seletor de modalidade
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.mode as ModoFinanciamento;
      if (mode) setMode(mode);
    });
  });

  // Sliders táteis (60fps ao vivo)
  mesesSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fin-meses') as HTMLInputElement | null,
    inputEl: mesesInput,
    parseInput: (raw) => parseIntegerInput(raw),
    formatToInput: (val) => String(Math.round(val)),
    onLiveChange: () => runCalculation(true, true),
  });

  jurosSliderCtrl = bindTactileSlider({
    sliderEl: document.getElementById('slider-fin-juros') as HTMLInputElement | null,
    inputEl: jurosInput,
    parseInput: (raw) => parsePercentageInput(raw),
    formatToInput: (val) => val.toFixed(2).replace('.', ','),
    onLiveChange: () => runCalculation(true, true),
  });

  // Configuração inicial padrão
  setMode('prestacao');
  chartManager.renderProportionChart(undefined);

  // Eventos de envio e limpeza
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    runCalculation();
  });

  btnClear.addEventListener('click', resetForm);

  // Configura Exportação em PDF Executivo (A4)
  setupPdfExport({
    subtitle: 'Simulador de Financiamento • Prestações Fixas (Price)',
    validate: () => {
      if (!currentResult) {
        runCalculation();
      }
      if (!currentResult) {
        showError('Preencha 3 campos e calcule o financiamento antes de exportar o PDF.');
        return false;
      }
      return true;
    },
    getSummary: () => {
      if (!currentResult) return 'Financiamento Price';
      return `Financiado: ${formatCurrency(currentResult.valorFinanciado)} • ${currentResult.meses}x de ${formatCurrency(currentResult.valorPrestacao)} • ${formatPercent(currentResult.taxaJurosMensal, 2)} a.m.`;
    },
    renderChartsForPrint: () => {
      chartManager.renderChartsForPrint(currentResult ?? undefined);
    },
    restoreChartsAfterPrint: () => {
      if (currentResult) {
        chartManager.updateChart(currentResult);
      } else {
        chartManager.renderProportionChart(undefined);
      }
    },
  });

  // Configura Imagem Resumo PNG (WhatsApp / Stories)
  setupShareCardImage({
    validate: () => {
      if (!currentResult) {
        runCalculation();
      }
      if (!currentResult) {
        showError('Preencha 3 campos e calcule o financiamento antes de gerar a imagem resumo.');
        return false;
      }
      return true;
    },
    getPayload: () => {
      if (!currentResult) return null;
      const jurosPct = currentResult.porcentagemJuros;
      const principalPct = Math.max(0, 100 - jurosPct);

      return {
        badge: 'Financiamento Price',
        title: 'Simulação de Prestações Fixas (Banco Central)',
        heroLabel: 'Valor da Prestação Mensal',
        heroValue: formatCurrency(currentResult.valorPrestacao),
        heroSubtitle: `${currentResult.cronograma.length} parcelas fixas • Taxa de ${formatPercent(currentResult.taxaJurosMensal, 2)} a.m. (${formatPercent(currentResult.taxaJurosAnual, 2)} a.a.)`,
        proportionBar:
          currentResult.totalPago > 0
            ? [
                { label: 'Capital Financiado', pct: principalPct, color: '#d7f58b' },
                { label: 'Juros Totais', pct: jurosPct, color: '#fb7185' },
              ]
            : undefined,
        metrics: [
          { label: 'Valor Financiado', value: formatCurrency(currentResult.valorFinanciado) },
          { label: 'Total Pago', value: formatCurrency(currentResult.totalPago) },
          { label: 'Total de Juros', value: formatCurrency(currentResult.totalJuros), accent: 'danger' },
        ],
        paramsLine: `Financiado: ${formatCurrency(currentResult.valorFinanciado)} • ${currentResult.cronograma.length}x de ${formatCurrency(currentResult.valorPrestacao)} • ${formatPercent(currentResult.taxaJurosMensal, 2)} a.m.`,
        fileSlug: 'financiamento-price',
      };
    },
  });

  // Configura Comparador Cenário A vs. B com Delta Visual ao Vivo
  scenarioCompare = setupScenarioCompare({
    validate: () => {
      if (!currentResult) {
        runCalculation();
      }
      if (!currentResult) {
        showError('Preencha 3 campos e calcule o financiamento antes de fixar o Cenário A.');
        return false;
      }
      return true;
    },
    getSnapshot: () => {
      if (!currentResult) return null;
      const destaqueVal =
        currentMode === 'prestacao'
          ? currentResult.valorPrestacao
          : currentMode === 'financiado'
            ? currentResult.valorFinanciado
            : currentMode === 'juros'
              ? currentResult.taxaJurosMensal
              : currentResult.meses;
      const destaqueFormat =
        currentMode === 'prestacao' || currentMode === 'financiado'
          ? 'currency'
          : currentMode === 'juros'
            ? 'percent'
            : 'months';
      const destaquePolarity = currentMode === 'financiado' ? 'neutral' : 'lower';

      return {
        summary: `Financiado ${formatCurrency(currentResult.valorFinanciado)} • ${currentResult.cronograma.length}x de ${formatCurrency(currentResult.valorPrestacao)} • ${formatPercent(currentResult.taxaJurosMensal, 2)} a.m.`,
        modeKey: currentMode,
        metrics: [
          {
            elementId: 'kpi-resultado',
            value: destaqueVal,
            format: destaqueFormat,
            betterWhen: destaquePolarity,
          },
          {
            elementId: 'kpi-financiado',
            value: currentResult.valorFinanciado,
            format: 'currency',
            betterWhen: 'neutral',
          },
          {
            elementId: 'kpi-total-pago',
            value: currentResult.totalPago,
            format: 'currency',
            betterWhen: 'lower',
          },
          {
            elementId: 'kpi-total-juros',
            value: currentResult.totalJuros,
            format: 'currency',
            betterWhen: 'lower',
          },
        ],
      };
    },
  });

  // Chips de Exemplos Rápidos (1 clique)
  setupPresetChips([
    {
      label: 'Veículo R$ 60 mil · 48x',
      apply: () => {
        setMode('prestacao');
        financiadoInput.value = formatCurrencyInputValue(60000);
        mesesInput.value = '48';
        jurosInput.value = '1,69';
        mesesSliderCtrl?.syncFromInput();
        jurosSliderCtrl?.syncFromInput();
        runCalculation();
      },
    },
    {
      label: 'Imóvel R$ 300 mil · 240x',
      apply: () => {
        setMode('prestacao');
        financiadoInput.value = formatCurrencyInputValue(300000);
        mesesInput.value = '240';
        jurosInput.value = '0,89';
        mesesSliderCtrl?.syncFromInput();
        jurosSliderCtrl?.syncFromInput();
        runCalculation();
      },
    },
    {
      label: 'Descobrir Juros Embutidos',
      apply: () => {
        setMode('juros');
        financiadoInput.value = formatCurrencyInputValue(20000);
        mesesInput.value = '24';
        prestacaoInput.value = formatCurrencyInputValue(1090);
        mesesSliderCtrl?.syncFromInput();
        jurosSliderCtrl?.syncFromInput();
        runCalculation();
      },
    },
  ]);

  // Configura Link Compartilhável (Query Params)
  setupShareUrl({
    validate: () => {
      if (!currentResult) {
        runCalculation();
      }
      if (!currentResult) {
        showError('Preencha 3 campos e calcule o financiamento antes de compartilhar o link.');
        return false;
      }
      return true;
    },
    getParams: () => ({
      modo: currentMode,
      meses: currentMode === 'meses' ? null : parseIntegerInput(mesesInput.value) || null,
      juros: currentMode === 'juros' ? null : parsePercentageInput(jurosInput.value) || null,
      prestacao: currentMode === 'prestacao' ? null : parseCurrencyInput(prestacaoInput.value) || null,
      financiado: currentMode === 'financiado' ? null : parseCurrencyInput(financiadoInput.value) || null,
    }),
    applyParams: (params) => {
      const modo = readStringParam(params, 'modo') as ModoFinanciamento | null;
      const meses = readIntParam(params, 'meses');
      const juros = readNumberParam(params, 'juros');
      const prestacao = readNumberParam(params, 'prestacao');
      const financiado = readNumberParam(params, 'financiado');

      let changed = false;
      if (modo && ['prestacao', 'juros', 'meses', 'financiado'].includes(modo)) {
        setMode(modo);
        changed = true;
      }
      if (meses !== null && meses > 0) {
        mesesInput.value = String(meses);
        changed = true;
      }
      if (juros !== null && juros > 0) {
        jurosInput.value = String(juros).replace('.', ',');
        changed = true;
      }
      if (prestacao !== null && prestacao > 0) {
        prestacaoInput.value = formatCurrencyInputValue(prestacao);
        changed = true;
      }
      if (financiado !== null && financiado > 0) {
        financiadoInput.value = formatCurrencyInputValue(financiado);
        changed = true;
      }
      return changed;
    },
    onAfterHydrate: () => {
      mesesSliderCtrl?.syncFromInput();
      jurosSliderCtrl?.syncFromInput();
      runCalculation();
    },
  });

  // Escuta alteração de tema para redesenhar o gráfico com as cores adequadas
  window.addEventListener('theme-changed', () => {
    if (currentResult) {
      chartManager.updateChart(currentResult);
    } else {
      chartManager.renderProportionChart(undefined);
    }
  });
});
