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
import {
  findFiiByTicker,
  formatCatalogDateShort,
  loadFiiCatalog,
  searchFiiCatalog,
} from './services/fiiCatalogService';
import { FiiChartManager } from './charts/fiiChartManager';
import { fiiAnimManager } from './animations/fiiAnimManager';
import type { FiiCatalogData, FiiInput, FiiMarketQuote, FiiResult } from './types/fii';

// Instâncias
const chartManager = new FiiChartManager();

// Elementos do Formulário
const form = document.getElementById('fii-form') as HTMLFormElement;
const tickerInput = document.getElementById('fii-ticker') as HTMLInputElement;
const comboboxEl = document.getElementById('fii-combobox') as HTMLElement | null;
const listboxEl = document.getElementById('fii-ticker-listbox') as HTMLUListElement | null;
const catalogBadgeEl = document.getElementById('fii-catalog-badge') as HTMLElement | null;
const quotePillEl = document.getElementById('fii-quote-pill') as HTMLElement | null;
const quoteTextEl = document.getElementById('fii-quote-text') as HTMLElement | null;
const quoteRestoreBtn = document.getElementById('fii-quote-restore') as HTMLButtonElement | null;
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

// Estado do catálogo diário de FIIs (B3)
let catalogData: FiiCatalogData | null = null;
let selectedQuote: FiiMarketQuote | null = null;
let filteredQuotes: FiiMarketQuote[] = [];
let activeOptionIndex = -1;
let isListboxOpen = false;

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

function pulseAutofilledInputs(): void {
  [valorCotaInput, dyInput].forEach((input) => {
    input.classList.remove('is-autofilled');
    void input.offsetWidth;
    input.classList.add('is-autofilled');
    window.setTimeout(() => input.classList.remove('is-autofilled'), 700);
  });
}

function updateQuotePill(): void {
  if (!quotePillEl || !quoteTextEl) return;

  if (!selectedQuote) {
    quotePillEl.hidden = true;
    quotePillEl.classList.remove('is-modified');
    if (quoteRestoreBtn) quoteRestoreBtn.hidden = true;
    return;
  }

  const currentCota = parseCurrencyInput(valorCotaInput.value);
  const currentDy = parsePercentageInput(dyInput.value);
  const isModified =
    Math.abs(currentCota - selectedQuote.price) > 0.015 ||
    Math.abs(currentDy - selectedQuote.dy12m) > 0.05;

  const dateLabel = catalogData ? formatCatalogDateShort(catalogData.updatedAt) : '';
  const parts = [selectedQuote.name, selectedQuote.segment];
  if (isModified) {
    parts.push('Valores editados');
  } else {
    if (dateLabel) parts.push(`Fechamento ${dateLabel}`);
    if (selectedQuote.lastDividend > 0) {
      parts.push(`Últ. div. ${formatCurrency(selectedQuote.lastDividend)}`);
    }
  }

  quoteTextEl.textContent = parts.join(' · ');
  quotePillEl.classList.toggle('is-modified', isModified);
  quotePillEl.hidden = false;

  if (quoteRestoreBtn) {
    quoteRestoreBtn.hidden = !isModified;
  }
}

function closeListbox(): void {
  if (!listboxEl) return;
  isListboxOpen = false;
  activeOptionIndex = -1;
  listboxEl.hidden = true;
  tickerInput.setAttribute('aria-expanded', 'false');
  tickerInput.removeAttribute('aria-activedescendant');
}

function highlightOption(index: number): void {
  if (!listboxEl || filteredQuotes.length === 0) return;
  const bounded = ((index % filteredQuotes.length) + filteredQuotes.length) % filteredQuotes.length;
  activeOptionIndex = bounded;

  const options = listboxEl.querySelectorAll<HTMLLIElement>('.fii-option');
  options.forEach((opt, i) => {
    const isActive = i === bounded;
    opt.classList.toggle('is-active', isActive);
    opt.setAttribute('aria-selected', String(isActive));
    if (isActive) {
      tickerInput.setAttribute('aria-activedescendant', opt.id);
      opt.scrollIntoView({ block: 'nearest' });
    }
  });
}

function applyMarketQuote(quote: FiiMarketQuote, animate = true): void {
  selectedQuote = quote;
  tickerInput.value = quote.ticker;
  valorCotaInput.value = formatCurrencyInputValue(quote.price);
  dyInput.value = quote.dy12m.toFixed(2).replace('.', ',');
  dySliderCtrl?.syncFromInput();

  closeListbox();
  updateQuotePill();
  if (animate) pulseAutofilledInputs();
  runCalculation();
}

function renderListbox(query: string): void {
  if (!listboxEl || !catalogData) return;

  filteredQuotes = searchFiiCatalog(catalogData.fiis, query, 8);
  activeOptionIndex = filteredQuotes.length > 0 ? 0 : -1;

  const dateLabel = formatCatalogDateShort(catalogData.updatedAt);
  const headerLabel = query.trim()
    ? `${filteredQuotes.length} ${filteredQuotes.length === 1 ? 'fundo encontrado' : 'fundos encontrados'}`
    : `Mais buscados · Fechamento ${dateLabel || 'B3'}`;

  listboxEl.innerHTML = '';

  const headerLi = document.createElement('li');
  headerLi.className = 'fii-listbox-header';
  headerLi.setAttribute('role', 'presentation');
  headerLi.textContent = headerLabel;
  listboxEl.appendChild(headerLi);

  if (filteredQuotes.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'fii-listbox-empty';
    emptyLi.setAttribute('role', 'presentation');
    emptyLi.textContent = 'Fundo fora da base diária — preencha a cota e o DY manualmente.';
    listboxEl.appendChild(emptyLi);
  } else {
    filteredQuotes.forEach((quote, idx) => {
      const li = document.createElement('li');
      li.id = `fii-opt-${quote.ticker}`;
      li.className = `fii-option${idx === 0 ? ' is-active' : ''}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(idx === 0));

      const dyFormatted = `${quote.dy12m.toFixed(2).replace('.', ',')}%`;
      li.innerHTML = `
        <div class="fii-option-main">
          <div class="fii-option-top">
            <span class="fii-option-ticker">${quote.ticker}</span>
            <span class="fii-option-segment">${quote.segment}</span>
          </div>
          <span class="fii-option-name">${quote.name}</span>
        </div>
        <div class="fii-option-metrics">
          <span class="fii-option-price">${formatCurrency(quote.price)}</span>
          <span class="fii-option-dy">DY ${dyFormatted}</span>
        </div>
      `;

      li.addEventListener('mouseenter', () => highlightOption(idx));
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        applyMarketQuote(quote);
      });

      listboxEl.appendChild(li);
    });
  }

  isListboxOpen = true;
  listboxEl.hidden = false;
  tickerInput.setAttribute('aria-expanded', 'true');
  if (filteredQuotes.length > 0) {
    tickerInput.setAttribute('aria-activedescendant', `fii-opt-${filteredQuotes[0].ticker}`);
  } else {
    tickerInput.removeAttribute('aria-activedescendant');
  }
}

function resetForm(): void {
  tickerInput.value = '';
  dyInput.value = '';
  valorCotaInput.value = '';
  cotasIniciaisInput.value = '';
  cotasMensaisInput.value = '';
  if (prazoSelect) prazoSelect.value = '24';
  if (badgePrazo) badgePrazo.textContent = '24 Meses';

  selectedQuote = null;
  updateQuotePill();
  closeListbox();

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
      if (el === tickerInput) {
        const cleanTicker = tickerInput.value.trim().toUpperCase();
        if (selectedQuote && cleanTicker !== selectedQuote.ticker) {
          selectedQuote = null;
          updateQuotePill();
        }
        if (catalogData) {
          renderListbox(tickerInput.value);
        }
      } else if (el === dyInput || el === valorCotaInput) {
        updateQuotePill();
      }
      runCalculation();
    });
    el.addEventListener('change', () => {
      if (el === prazoSelect && badgePrazo) {
        badgePrazo.textContent = `${prazoSelect.value} Meses`;
      }
      if (el === dyInput || el === valorCotaInput) {
        updateQuotePill();
      }
      runCalculation();
    });
  });

  // Interações do Combobox de FIIs (foco, teclado e clique externo)
  tickerInput.addEventListener('focus', () => {
    if (catalogData) {
      renderListbox(tickerInput.value);
    }
  });

  tickerInput.addEventListener('keydown', (e) => {
    if (!catalogData) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isListboxOpen) {
        renderListbox(tickerInput.value);
      } else {
        highlightOption(activeOptionIndex + 1);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isListboxOpen) {
        renderListbox(tickerInput.value);
      } else {
        highlightOption(activeOptionIndex - 1);
      }
      return;
    }

    if (e.key === 'Enter' && isListboxOpen && filteredQuotes.length > 0 && activeOptionIndex >= 0) {
      e.preventDefault();
      const chosen = filteredQuotes[activeOptionIndex];
      if (chosen) applyMarketQuote(chosen);
      return;
    }

    if (e.key === 'Escape' && isListboxOpen) {
      e.preventDefault();
      closeListbox();
    }
  });

  document.addEventListener('click', (e) => {
    if (!isListboxOpen || !comboboxEl) return;
    if (!comboboxEl.contains(e.target as Node)) {
      closeListbox();
    }
  });

  quoteRestoreBtn?.addEventListener('click', () => {
    if (selectedQuote) {
      applyMarketQuote(selectedQuote, true);
    }
  });

  // Carrega a base estática diária de FIIs em segundo plano (sem bloquear a página)
  loadFiiCatalog().then((data) => {
    if (!data) return;
    catalogData = data;
    const dateLabel = formatCatalogDateShort(data.updatedAt);
    if (catalogBadgeEl) {
      catalogBadgeEl.textContent = dateLabel
        ? `(base B3 · ${dateLabel})`
        : `(base B3 · ${data.count} FIIs)`;
    }

    // Se a URL já trouxe um ticker conhecido, vincula metadados sem sobrescrever os números do link
    const existingTicker = tickerInput.value.trim().toUpperCase();
    if (existingTicker) {
      const match = findFiiByTicker(data.fiis, existingTicker);
      if (match) {
        selectedQuote = match;
        updateQuotePill();
      }
    }

    // Se o usuário já estiver focado no input quando o JSON terminar de carregar, abre a lista
    if (document.activeElement === tickerInput) {
      renderListbox(tickerInput.value);
    }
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
    onLiveChange: () => {
      updateQuotePill();
      runCalculation(true);
    },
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
      return `${prefix}Cota: ${formatCurrency(cota)} • DY: ${dy}% a.a. • Prazo: ${prazo} meses`;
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

  // Chips de Exemplos Rápidos (1 clique — usa cotação real da base B3 quando carregada)
  const applyPresetFii = (
    ticker: string,
    fallbackPrice: number,
    fallbackDy: number,
    cotasIni: number,
    cotasMes: number,
    prazo: string
  ): void => {
    const live = catalogData ? findFiiByTicker(catalogData.fiis, ticker) : undefined;
    selectedQuote = live ?? null;
    tickerInput.value = ticker;
    dyInput.value = (live ? live.dy12m : fallbackDy).toFixed(2).replace('.', ',');
    valorCotaInput.value = formatCurrencyInputValue(live ? live.price : fallbackPrice);
    cotasIniciaisInput.value = String(cotasIni);
    cotasMensaisInput.value = String(cotasMes);
    if (prazoSelect) prazoSelect.value = prazo;
    if (badgePrazo) badgePrazo.textContent = `${prazo} Meses`;
    dySliderCtrl?.syncFromInput();
    cotasMensaisSliderCtrl?.syncFromInput();
    closeListbox();
    updateQuotePill();
    runCalculation();
  };

  setupPresetChips([
    {
      label: 'MXRF11 · Papel (CRI)',
      apply: () => applyPresetFii('MXRF11', 9.5, 12.5, 50, 20, '24'),
    },
    {
      label: 'HGLG11 · Logística',
      apply: () => applyPresetFii('HGLG11', 150, 9.2, 15, 3, '36'),
    },
    {
      label: 'KNCR11 · 60 meses',
      apply: () => applyPresetFii('KNCR11', 102, 12.8, 30, 5, '60'),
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
