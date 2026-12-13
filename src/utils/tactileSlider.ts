/**
 * Utilitário reutilizável para Sliders Táteis sincronizados em tempo real (60fps)
 * Mantém bidirecionalidade limpa entre <input> numérico/monetário e <input type="range">.
 */

export interface TactileSliderBounds {
  min: number;
  max: number;
  step: number;
  minLabel?: string;
  maxLabel?: string;
}

export interface TactileSliderOptions {
  sliderEl: HTMLInputElement | null;
  inputEl: HTMLInputElement | null;
  /** Lê o valor numérico atual a partir do input de texto/número */
  parseInput: (raw: string) => number;
  /** Formata o número do slider de volta para o input */
  formatToInput: (value: number) => string;
  /** Callback disparado em 60fps via rAF durante o arrasto do slider */
  onLiveChange: () => void;
}

export interface TactileSliderController {
  syncFromInput: () => void;
  setBounds: (bounds: TactileSliderBounds) => void;
  setVisible: (visible: boolean) => void;
}

function updateTrackProgress(slider: HTMLInputElement): void {
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value);
  const clamped = Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
  slider.style.setProperty('--slider-pct', `${pct.toFixed(2)}%`);
}

export function bindTactileSlider(options: TactileSliderOptions): TactileSliderController {
  const { sliderEl, inputEl, parseInput, formatToInput, onLiveChange } = options;

  if (!sliderEl || !inputEl) {
    return {
      syncFromInput: () => {},
      setBounds: () => {},
      setVisible: () => {},
    };
  }

  const wrapperEl = sliderEl.closest<HTMLElement>('.tactile-slider-wrap');
  const minLabelEl = wrapperEl?.querySelector<HTMLElement>('.slider-min-label');
  const maxLabelEl = wrapperEl?.querySelector<HTMLElement>('.slider-max-label');

  let rafPending = false;

  const scheduleLiveUpdate = (): void => {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(() => {
      rafPending = false;
      onLiveChange();
    });
  };

  const syncFromInput = (): void => {
    const min = parseFloat(sliderEl.min) || 0;
    const max = parseFloat(sliderEl.max) || 100;
    const parsed = parseInput(inputEl.value);
    const clamped = Math.min(max, Math.max(min, Number.isFinite(parsed) ? parsed : min));
    sliderEl.value = String(clamped);
    updateTrackProgress(sliderEl);
  };

  // Arrasto do slider -> atualiza input + calcula ao vivo em 60fps
  sliderEl.addEventListener('input', () => {
    const numericVal = parseFloat(sliderEl.value);
    if (!Number.isFinite(numericVal)) return;
    inputEl.value = formatToInput(numericVal);
    updateTrackProgress(sliderEl);
    scheduleLiveUpdate();
  });

  // Digitação manual no input -> move a bolinha do slider sem sobrescrever valores acima do max
  inputEl.addEventListener('input', syncFromInput);
  inputEl.addEventListener('change', syncFromInput);

  // Inicializa posição e preenchimento visual
  syncFromInput();

  return {
    syncFromInput,
    setBounds: ({ min, max, step, minLabel, maxLabel }) => {
      sliderEl.min = String(min);
      sliderEl.max = String(max);
      sliderEl.step = String(step);
      if (minLabelEl && minLabel !== undefined) minLabelEl.textContent = minLabel;
      if (maxLabelEl && maxLabel !== undefined) maxLabelEl.textContent = maxLabel;
      syncFromInput();
    },
    setVisible: (visible: boolean) => {
      if (wrapperEl) {
        wrapperEl.hidden = !visible;
      }
      sliderEl.disabled = !visible;
    },
  };
}
