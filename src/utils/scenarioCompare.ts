import { formatCurrency } from './formatters';
import { showShareToast } from './shareUrl';

export type DeltaPolarity = 'higher' | 'lower' | 'neutral';
export type DeltaFormat = 'currency' | 'currencyPerMonth' | 'integer' | 'quotas' | 'percent' | 'months';

export interface ScenarioMetricSnapshot {
  /** ID do elemento .kpi-value dentro do .kpi-card alvo */
  elementId: string;
  /** Valor numérico atual da métrica */
  value: number;
  /** Formato de exibição do delta */
  format: DeltaFormat;
  /** Define se um aumento é positivo ('higher'), negativo ('lower') ou neutro ('neutral') */
  betterWhen: DeltaPolarity;
  /** Permite ignorar a exibição de delta para esta métrica em casos específicos */
  skip?: boolean;
}

export interface ScenarioSnapshot {
  /** Resumo curto dos parâmetros do cenário (ex.: "Inicial R$ 10 mil • 12% a.a. • 15 anos") */
  summary: string;
  /** Opcional: chave de modo (ex.: 'prestacao' | 'juros' no Financiamento) para evitar deltas incompatíveis */
  modeKey?: string;
  /** Métricas numéricas congeladas para comparação ao vivo */
  metrics: ScenarioMetricSnapshot[];
}

export interface ScenarioCompareOptions {
  /** Valida se existe resultado pronto para ser fixado como Cenário A */
  validate?: () => boolean;
  /** Garante que há um cálculo executado antes de fixar */
  ensureCalculated?: () => void;
  /** Extrai o snapshot atual dos KPIs */
  getSnapshot: () => ScenarioSnapshot | null;
}

export interface ScenarioCompareController {
  /** Atualiza os badges de delta nos KPI cards a cada recálculo (60fps-safe) */
  update: () => void;
  /** Desfixa o Cenário A e remove os badges de delta (ex.: ao clicar em Limpar) */
  clear: () => void;
  /** Retorna true se há um Cenário A fixado atualmente */
  isPinned: () => boolean;
}

const PIN_ICON_SVG = `
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="12" y1="17" x2="12" y2="22"></line>
    <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"></path>
  </svg>
`;

const REFRESH_ICON_SVG = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="23 4 23 10 17 10"></polyline>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
  </svg>
`;

const CLOSE_ICON_SVG = `
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
`;

function formatSignedDelta(diff: number, format: DeltaFormat): string {
  const sign = diff > 0 ? '+' : '-';
  const abs = Math.abs(diff);

  switch (format) {
    case 'currency':
      return `${sign} ${formatCurrency(abs)}`;
    case 'currencyPerMonth':
      return `${sign} ${formatCurrency(abs)}/mês`;
    case 'quotas': {
      const rounded = Math.round(abs);
      return `${sign} ${rounded} ${rounded === 1 ? 'cota' : 'cotas'}`;
    }
    case 'months': {
      const rounded = Math.round(abs);
      return `${sign} ${rounded} ${rounded === 1 ? 'mês' : 'meses'}`;
    }
    case 'percent':
      return `${sign} ${abs.toFixed(2).replace('.', ',')} p.p.`;
    case 'integer':
    default:
      return `${sign} ${Math.round(abs).toLocaleString('pt-BR')}`;
  }
}

function getOrCreateDeltaBadge(valueElId: string): HTMLElement | null {
  const valueEl = document.getElementById(valueElId);
  if (!valueEl || !valueEl.parentElement) return null;

  const badgeId = `delta-badge-${valueElId}`;
  let badge = document.getElementById(badgeId);
  if (!badge) {
    badge = document.createElement('div');
    badge.id = badgeId;
    badge.className = 'kpi-delta-badge';
    badge.hidden = true;
    badge.setAttribute('aria-live', 'polite');
    valueEl.insertAdjacentElement('afterend', badge);
  }
  return badge;
}

function removeAllDeltaBadges(): void {
  document.querySelectorAll<HTMLElement>('.kpi-delta-badge').forEach((badge) => {
    badge.hidden = true;
    badge.textContent = '';
    badge.className = 'kpi-delta-badge';
  });
}

export function setupScenarioCompare(options: ScenarioCompareOptions): ScenarioCompareController {
  const resultsSection = document.querySelector<HTMLElement>('.results-section');
  if (!resultsSection) {
    return {
      update: () => {},
      clear: () => {},
      isPinned: () => false,
    };
  }

  let pinnedA: ScenarioSnapshot | null = null;

  // Cria barra compacta de comparação no topo da seção de resultados
  const bar = document.createElement('div');
  bar.id = 'scenario-compare-bar';
  bar.className = 'scenario-bar';
  bar.innerHTML = `
    <div class="scenario-bar-info">
      <span class="scenario-pill" id="scenario-pill">COMPARAÇÃO A vs. B</span>
      <span class="scenario-summary" id="scenario-summary">
        Fixe o cenário atual como referência e ajuste os campos ou sliders para comparar o impacto ao vivo.
      </span>
    </div>
    <div class="scenario-bar-actions">
      <button type="button" id="btn-pin-scenario" class="scenario-btn scenario-btn-pin">
        ${PIN_ICON_SVG}
        <span>Fixar Cenário A</span>
      </button>
      <button type="button" id="btn-update-scenario" class="scenario-btn" hidden title="Substituir Cenário A pelos valores atuais">
        ${REFRESH_ICON_SVG}
        <span>Atualizar A</span>
      </button>
      <button type="button" id="btn-clear-scenario" class="scenario-btn scenario-btn-ghost" hidden title="Encerrar comparação">
        ${CLOSE_ICON_SVG}
        <span>Encerrar</span>
      </button>
    </div>
  `;

  resultsSection.insertBefore(bar, resultsSection.firstChild);

  const pillEl = bar.querySelector<HTMLElement>('#scenario-pill')!;
  const summaryEl = bar.querySelector<HTMLElement>('#scenario-summary')!;
  const btnPin = bar.querySelector<HTMLButtonElement>('#btn-pin-scenario')!;
  const btnUpdate = bar.querySelector<HTMLButtonElement>('#btn-update-scenario')!;
  const btnClear = bar.querySelector<HTMLButtonElement>('#btn-clear-scenario')!;

  function renderBarState(): void {
    if (!pinnedA) {
      bar.classList.remove('is-active');
      pillEl.textContent = 'COMPARAÇÃO A vs. B';
      summaryEl.textContent =
        'Fixe o cenário atual como referência e ajuste os campos ou sliders para comparar o impacto ao vivo.';
      btnPin.hidden = false;
      btnUpdate.hidden = true;
      btnClear.hidden = true;
      return;
    }

    bar.classList.add('is-active');
    pillEl.textContent = 'CENÁRIO A FIXADO';
    summaryEl.textContent = `${pinnedA.summary} — altere valores ou sliders para ver a diferença no Cenário B.`;
    btnPin.hidden = true;
    btnUpdate.hidden = false;
    btnClear.hidden = false;
  }

  function updateDeltas(): void {
    if (!pinnedA) {
      removeAllDeltaBadges();
      return;
    }

    const currentB = options.getSnapshot();
    if (!currentB) {
      removeAllDeltaBadges();
      return;
    }

    // Se o usuário trocou o modo da calculadora (ex.: Prestação -> Juros no Financiamento), evita deltas sem sentido
    const modeChanged =
      pinnedA.modeKey !== undefined &&
      currentB.modeKey !== undefined &&
      pinnedA.modeKey !== currentB.modeKey;

    const baselineMap = new Map<string, ScenarioMetricSnapshot>();
    pinnedA.metrics.forEach((m) => baselineMap.set(m.elementId, m));

    currentB.metrics.forEach((metricB) => {
      const badge = getOrCreateDeltaBadge(metricB.elementId);
      if (!badge) return;

      const metricA = baselineMap.get(metricB.elementId);
      if (!metricA || metricB.skip || (modeChanged && metricB.elementId === 'kpi-resultado')) {
        badge.hidden = true;
        return;
      }

      const diff = metricB.value - metricA.value;
      const epsilon = metricB.format === 'percent' ? 0.005 : 0.01;

      badge.hidden = false;

      if (Math.abs(diff) < epsilon) {
        badge.className = 'kpi-delta-badge is-same';
        badge.textContent = '= Igual ao Cenário A';
        return;
      }

      const signedStr = formatSignedDelta(diff, metricB.format);
      let pctPart = '';
      if (Math.abs(metricA.value) > 0.0001 && metricB.format !== 'percent') {
        const pct = (diff / Math.abs(metricA.value)) * 100;
        if (Number.isFinite(pct) && Math.abs(pct) <= 9999) {
          const pctSign = pct > 0 ? '+' : '';
          pctPart = ` (${pctSign}${pct.toFixed(1).replace('.', ',')}%)`;
        }
      }

      let toneClass = 'is-neutral';
      if (metricB.betterWhen === 'higher') {
        toneClass = diff > 0 ? 'is-positive' : 'is-negative';
      } else if (metricB.betterWhen === 'lower') {
        toneClass = diff < 0 ? 'is-positive' : 'is-negative';
      }

      badge.className = `kpi-delta-badge ${toneClass}`;
      badge.textContent = `${signedStr}${pctPart} vs. A`;
    });
  }

  function pinCurrent(isUpdate = false): void {
    if (options.validate && !options.validate()) return;
    options.ensureCalculated?.();

    const snap = options.getSnapshot();
    if (!snap) return;

    pinnedA = snap;
    renderBarState();
    updateDeltas();
    showShareToast(
      isUpdate
        ? 'Cenário A atualizado com os parâmetros atuais.'
        : 'Cenário A fixado! Agora altere os campos ou sliders para comparar.'
    );
  }

  function clearPinned(): void {
    if (!pinnedA) return;
    pinnedA = null;
    renderBarState();
    removeAllDeltaBadges();
  }

  btnPin.addEventListener('click', () => pinCurrent(false));
  btnUpdate.addEventListener('click', () => pinCurrent(true));
  btnClear.addEventListener('click', () => {
    clearPinned();
    showShareToast('Comparação de cenários encerrada.');
  });

  renderBarState();

  return {
    update: updateDeltas,
    clear: clearPinned,
    isPinned: () => pinnedA !== null,
  };
}
