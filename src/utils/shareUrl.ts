/**
 * Utilitário unificado de Link Compartilhável de Simulação (via Query Params)
 * 100% client-side, zero backend, compatível com GitHub Pages e seguro para SEO (canonical limpa).
 */

export type ShareParamValue = string | number | null | undefined;

export interface ShareUrlOptions {
  /** ID do botão de compartilhar no formulário (padrão: "btn-share-link") */
  buttonId?: string;
  /** Validação opcional antes de gerar e copiar o link; retornar false cancela */
  validate?: () => boolean;
  /** Retorna o dicionário de parâmetros atuais da simulação */
  getParams: () => Record<string, ShareParamValue>;
  /** Aplica os parâmetros vindos da URL nos campos do formulário; retorna true se hidratou algum dado */
  applyParams: (params: URLSearchParams) => boolean;
  /** Callback executado imediatamente após hidratar a tela a partir de uma URL compartilhada */
  onAfterHydrate?: () => void;
}

const CHECK_ICON_SVG = `
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
`;

/**
 * Lê um parâmetro numérico não-negativo da URL de forma segura
 */
export function readNumberParam(params: URLSearchParams, key: string): number | null {
  const raw = params.get(key);
  if (raw === null || raw.trim() === '') return null;
  const normalized = raw.trim().replace(',', '.');
  const num = Number(normalized);
  if (!Number.isFinite(num) || num < 0) return null;
  return num;
}

/**
 * Lê um parâmetro inteiro não-negativo da URL de forma segura
 */
export function readIntParam(params: URLSearchParams, key: string): number | null {
  const num = readNumberParam(params, key);
  if (num === null) return null;
  return Math.floor(num);
}

/**
 * Lê um parâmetro textual sanitizado da URL
 */
export function readStringParam(params: URLSearchParams, key: string): string | null {
  const raw = params.get(key);
  if (raw === null) return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Remove query params da barra de endereço sem recarregar a página (útil ao clicar em Limpar)
 */
export function clearShareParamsFromUrl(): void {
  if (typeof window === 'undefined' || !window.location.search) return;
  try {
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  } catch {
    // Ignora em ambientes onde history.replaceState é restrito
  }
}

let toastTimer: number | null = null;

/**
 * Exibe notificação discreta no canto inferior direito (oculta na impressão)
 */
export function showShareToast(message: string): void {
  let toast = document.getElementById('canivete-share-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'canivete-share-toast';
    toast.className = 'share-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  toast.innerHTML = `${CHECK_ICON_SVG}<span>${message}</span>`;
  toast.classList.add('is-visible');

  if (toastTimer !== null) {
    window.clearTimeout(toastTimer);
  }
  toastTimer = window.setTimeout(() => {
    toast?.classList.remove('is-visible');
    toastTimer = null;
  }, 3000);
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback abaixo
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function buildShareUrl(rawParams: Record<string, ShareParamValue>): string {
  const searchParams = new URLSearchParams();

  Object.entries(rawParams).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) return;
      // Arredonda ruído de ponto flutuante mantendo precisão limpa
      const cleanNum = Number(value.toFixed(4));
      searchParams.set(key, String(cleanNum));
      return;
    }
    const trimmed = value.trim();
    if (trimmed.length > 0) {
      searchParams.set(key, trimmed);
    }
  });

  const base = `${window.location.origin}${window.location.pathname}`;
  const query = searchParams.toString();
  return query ? `${base}?${query}` : base;
}

/**
 * Configura hidratação automática via URL + botão "Compartilhar" com feedback visual.
 * Retorna true caso a tela tenha sido hidratada com parâmetros da URL.
 */
export function setupShareUrl(options: ShareUrlOptions): boolean {
  const btnId = options.buttonId ?? 'btn-share-link';
  const shareBtn = document.getElementById(btnId) as HTMLButtonElement | null;

  let buttonResetTimer: number | null = null;
  const originalHtml = shareBtn?.innerHTML ?? '';

  shareBtn?.addEventListener('click', async () => {
    if (options.validate && !options.validate()) {
      return;
    }

    const params = options.getParams();
    const url = buildShareUrl(params);

    // Atualiza barra de endereço para sincronizar com o link copiado
    try {
      window.history.replaceState(null, '', url);
    } catch {
      // Silencioso
    }

    const copied = await copyTextToClipboard(url);

    if (copied) {
      shareBtn.classList.add('is-copied');
      shareBtn.innerHTML = `${CHECK_ICON_SVG}<span>Link copiado</span>`;
      showShareToast('Link da simulação copiado para a área de transferência.');

      if (buttonResetTimer !== null) {
        window.clearTimeout(buttonResetTimer);
      }
      buttonResetTimer = window.setTimeout(() => {
        shareBtn.classList.remove('is-copied');
        shareBtn.innerHTML = originalHtml;
        buttonResetTimer = null;
      }, 2400);
    } else {
      showShareToast('URL atualizada na barra de endereço para compartilhamento.');
    }
  });

  // Hidrata automaticamente caso a página seja aberta com query params
  if (window.location.search && window.location.search.length > 1) {
    const params = new URLSearchParams(window.location.search);
    const hydrated = options.applyParams(params);
    if (hydrated) {
      options.onAfterHydrate?.();
      showShareToast('Simulação carregada pelo link compartilhado.');
      return true;
    }
  }

  return false;
}
