/**
 * Utilitário unificado de Exportação em PDF Executivo (A4 Nativo via @media print)
 * Compartilhado por todas as calculadoras do CaniveteFinanceiro.
 */

export interface PdfExportOptions {
  /** Subtítulo exibido no cabeçalho A4 (ex.: "Simulação de Juros Compostos") */
  subtitle: string;
  /** ID do botão de exportação no formulário (padrão: "btn-export-pdf") */
  buttonId?: string;
  /** Validação opcional antes de exportar; retornar false cancela a exportação */
  validate?: () => boolean;
  /** Garante que o cálculo atual esteja sincronizado antes de imprimir */
  ensureCalculated?: () => void;
  /** Texto resumido dos parâmetros usados na simulação (exibido no topo do PDF) */
  getSummary: () => string;
  /** Re-renderiza gráficos em paleta clara e sem animação para captura nítida */
  renderChartsForPrint?: () => void;
  /** Restaura gráficos no tema ativo do usuário após o fechamento do print */
  restoreChartsAfterPrint?: () => void;
}

function formatDateTimeNow(): string {
  const now = new Date();
  const dataStr = now.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const horaStr = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `Emissão: ${dataStr} às ${horaStr}`;
}

function ensurePrintChrome(subtitle: string): {
  dateEl: HTMLElement | null;
  summaryEl: HTMLElement | null;
} {
  const mainEl = document.querySelector('main');
  if (!mainEl) return { dateEl: null, summaryEl: null };

  // 1. Cabeçalho executivo exclusivo para impressão
  let headerEl = mainEl.querySelector<HTMLElement>('.print-header');
  if (!headerEl) {
    headerEl = document.createElement('header');
    headerEl.className = 'print-only print-header';
    headerEl.setAttribute('aria-hidden', 'true');
    headerEl.innerHTML = `
      <div class="print-header-top">
        <div class="print-brand">
          <span class="print-brand-title">Canivete Financeiro</span>
          <span class="print-brand-sub" id="print-subtitle"></span>
        </div>
        <div class="print-meta">
          <div id="print-date">Emissão: --/--/----</div>
          <div id="print-summary"></div>
        </div>
      </div>
    `;
    mainEl.insertBefore(headerEl, mainEl.firstChild);
  }

  const subtitleEl =
    headerEl.querySelector<HTMLElement>('#print-subtitle') ||
    headerEl.querySelector<HTMLElement>('.print-brand-sub');
  if (subtitleEl) {
    subtitleEl.textContent = subtitle;
  }

  const dateEl = headerEl.querySelector<HTMLElement>('#print-date');
  const summaryEl =
    headerEl.querySelector<HTMLElement>('#print-summary') ||
    headerEl.querySelector<HTMLElement>('#print-renda-info');

  // 2. Rodapé executivo exclusivo para impressão
  let footerEl = mainEl.querySelector<HTMLElement>('.print-footer');
  if (!footerEl) {
    footerEl = document.createElement('footer');
    footerEl.className = 'print-only print-footer';
    footerEl.setAttribute('aria-hidden', 'true');
    footerEl.innerHTML = `
      <span>Relatório emitido via Canivete Financeiro (arthurrv.me/CaniveteFinanceiro)</span>
      <span>Simulação Financeira • Uso Pessoal e Didático</span>
    `;
    mainEl.appendChild(footerEl);
  }

  return { dateEl, summaryEl };
}

function captureAllCanvasSnapshots(): void {
  const canvases = document.querySelectorAll<HTMLCanvasElement>('.chart-canvas-wrapper canvas');

  canvases.forEach((canvas) => {
    const wrapper = canvas.parentElement;
    if (!wrapper) return;

    if (canvas.id === 'chart-pie') {
      wrapper.classList.add('is-pie-wrapper');
    } else {
      wrapper.classList.add('is-wide-chart-wrapper');
    }

    let img = wrapper.querySelector<HTMLImageElement>('img.chart-print-img');
    if (!img) {
      img = document.createElement('img');
      img.className = 'chart-print-img';
      img.alt = 'Gráfico da simulação';
      wrapper.appendChild(img);
    }

    try {
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      if (dataUrl && dataUrl !== 'data:,') {
        img.src = dataUrl;
      }
    } catch {
      // Fallback silencioso se o canvas estiver vazio
    }
  });
}

export function setupPdfExport(options: PdfExportOptions): void {
  const { dateEl, summaryEl } = ensurePrintChrome(options.subtitle);
  const btnId = options.buttonId ?? 'btn-export-pdf';
  const exportBtn = document.getElementById(btnId);

  let preparedByButton = false;

  const preparePrintPayload = (): void => {
    options.ensureCalculated?.();

    if (dateEl) {
      dateEl.textContent = formatDateTimeNow();
    }
    if (summaryEl) {
      summaryEl.textContent = options.getSummary();
    }

    options.renderChartsForPrint?.();
    captureAllCanvasSnapshots();
  };

  const restoreAfterPrint = (): void => {
    options.restoreChartsAfterPrint?.();
  };

  exportBtn?.addEventListener('click', () => {
    if (options.validate && !options.validate()) {
      return;
    }

    preparedByButton = true;
    preparePrintPayload();

    // Pequeno atraso para garantir o paint dos snapshots PNG antes da abertura do diálogo
    setTimeout(() => {
      window.print();
      setTimeout(() => {
        if (preparedByButton) {
          preparedByButton = false;
          restoreAfterPrint();
        }
      }, 450);
    }, 100);
  });

  // Suporte também ao atalho nativo do navegador (Ctrl+P / Cmd+P)
  window.addEventListener('beforeprint', () => {
    if (!preparedByButton) {
      preparePrintPayload();
    }
  });

  window.addEventListener('afterprint', () => {
    preparedByButton = false;
    restoreAfterPrint();
  });
}
