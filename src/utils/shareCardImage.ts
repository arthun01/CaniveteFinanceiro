import { showShareToast } from './shareUrl';

export type ShareCardFormat = 'square' | 'story';

export interface ShareCardMetric {
  label: string;
  value: string;
  accent?: 'lime' | 'neutral' | 'danger';
}

export interface ShareCardBarSegment {
  label: string;
  pct: number;
  color: string;
}

export interface ShareCardPayload {
  badge: string;
  title: string;
  heroLabel: string;
  heroValue: string;
  heroSubtitle?: string;
  heroAccent?: 'lime' | 'danger';
  metrics: ShareCardMetric[];
  proportionBar?: ShareCardBarSegment[];
  paramsLine: string;
  fileSlug: string;
}

export interface ShareCardOptions {
  buttonId?: string;
  validate?: () => boolean;
  ensureCalculated?: () => void;
  getPayload: () => ShareCardPayload | null;
}

const FONT_SANS = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const FONT_DISPLAY = '"Space Grotesk", "Plus Jakarta Sans", -apple-system, sans-serif';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fitTextFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number,
  family: string
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) {
      return size;
    }
    size -= 2;
  }
  return minSize;
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(truncateText(ctx, current, maxWidth));
  }
  return lines;
}

/**
 * Desenha o ícone geométrico do CaniveteFinanceiro (duas lâminas inclinadas) no Canvas
 */
function drawCaniveteLogoMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x + 14 * scale, y + 18 * scale);
  ctx.rotate((22 * Math.PI) / 180);

  // Lâmina menor (branco translúcido)
  ctx.fillStyle = 'rgba(236, 244, 239, 0.92)';
  roundRectPath(ctx, -11 * scale, -3 * scale, 8 * scale, 21 * scale, 4 * scale);
  ctx.fill();

  // Lâmina principal (verde-lima da marca)
  ctx.fillStyle = '#d7f58b';
  roundRectPath(ctx, 2 * scale, -14 * scale, 8 * scale, 32 * scale, 4 * scale);
  ctx.fill();

  ctx.restore();
}

/**
 * Renderiza o cartão resumo em alta resolução (1080x1080 ou 1080x1920)
 */
export function renderShareCardCanvas(
  payload: ShareCardPayload,
  format: ShareCardFormat
): HTMLCanvasElement {
  const width = 1080;
  const height = format === 'story' ? 1920 : 1080;
  const isStory = format === 'story';

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const padX = 76;
  const contentW = width - padX * 2;

  // 1. Fundo Verde Floresta Editorial (Gradiente Profundo)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0d1e19');
  bgGrad.addColorStop(0.52, '#14332a');
  bgGrad.addColorStop(1, '#0b1915');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Brilhos radiais sutis (identidade CaniveteFinanceiro)
  const glowTop = ctx.createRadialGradient(width * 0.88, height * 0.12, 20, width * 0.88, height * 0.12, 520);
  glowTop.addColorStop(0, 'rgba(215, 245, 139, 0.17)');
  glowTop.addColorStop(1, 'rgba(215, 245, 139, 0)');
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, width, height);

  const glowBottom = ctx.createRadialGradient(width * 0.12, height * 0.88, 20, width * 0.12, height * 0.88, 520);
  glowBottom.addColorStop(0, 'rgba(46, 138, 102, 0.22)');
  glowBottom.addColorStop(1, 'rgba(46, 138, 102, 0)');
  ctx.fillStyle = glowBottom;
  ctx.fillRect(0, 0, width, height);

  // 3. Textura arquitetônica Dot-Grid discreta
  ctx.fillStyle = 'rgba(215, 245, 139, 0.055)';
  const gridStep = 36;
  for (let gx = 36; gx < width; gx += gridStep) {
    for (let gy = 36; gy < height; gy += gridStep) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Arcos concêntricos sutis no canto superior direito
  ctx.save();
  ctx.strokeStyle = 'rgba(215, 245, 139, 0.08)';
  ctx.lineWidth = 1.5;
  [210, 310, 410].forEach((r) => {
    ctx.beginPath();
    ctx.arc(width - 40, 40, r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  // 5. Moldura interna delicada
  ctx.save();
  roundRectPath(ctx, 28, 28, width - 56, height - 56, 36);
  ctx.strokeStyle = 'rgba(215, 245, 139, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 6. Cabeçalho: Logo CaniveteFinanceiro + Badge da Calculadora
  const headerY = isStory ? 118 : 78;
  drawCaniveteLogoMark(ctx, padX, headerY, 1.25);

  ctx.fillStyle = '#ecf4ef';
  ctx.font = `800 32px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('CaniveteFinanceiro', padX + 46, headerY + 24);

  // Pill da calculadora à direita
  const badgeText = payload.badge.toUpperCase();
  ctx.font = `700 18px ${FONT_SANS}`;
  const badgeMetrics = ctx.measureText(badgeText);
  const badgeW = Math.min(420, badgeMetrics.width + 40);
  const badgeH = 42;
  const badgeX = width - padX - badgeW;
  const badgeY = headerY + 3;

  roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, 999);
  ctx.fillStyle = 'rgba(215, 245, 139, 0.13)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(215, 245, 139, 0.34)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#d7f58b';
  ctx.textAlign = 'center';
  ctx.fillText(truncateText(ctx, badgeText, badgeW - 24), badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);

  // 7. Título da Simulação
  const titleY = isStory ? 268 : 178;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(236, 244, 239, 0.86)';
  ctx.font = `600 ${isStory ? 34 : 28}px ${FONT_DISPLAY}`;
  ctx.fillText(truncateText(ctx, payload.title, contentW), padX, titleY);

  // 8. Cartão Hero do KPI Principal
  const heroX = padX;
  const heroY = isStory ? 330 : 226;
  const heroH = isStory ? 410 : 288;

  ctx.save();
  roundRectPath(ctx, heroX, heroY, contentW, heroH, 34);
  const heroGrad = ctx.createLinearGradient(heroX, heroY, heroX + contentW, heroY + heroH);
  if (payload.heroAccent === 'danger') {
    heroGrad.addColorStop(0, 'rgba(225, 29, 72, 0.16)');
    heroGrad.addColorStop(1, 'rgba(255, 255, 255, 0.03)');
  } else {
    heroGrad.addColorStop(0, 'rgba(215, 245, 139, 0.11)');
    heroGrad.addColorStop(1, 'rgba(255, 255, 255, 0.03)');
  }
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.strokeStyle =
    payload.heroAccent === 'danger' ? 'rgba(251, 113, 133, 0.36)' : 'rgba(215, 245, 139, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Rótulo do KPI Hero
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(182, 206, 194, 0.92)';
  ctx.font = `700 ${isStory ? 22 : 20}px ${FONT_SANS}`;
  ctx.fillText(payload.heroLabel.toUpperCase(), heroX + 46, heroY + (isStory ? 76 : 58));

  // Valor gigante com auto-fit
  const heroColor = payload.heroAccent === 'danger' ? '#fda4af' : '#d7f58b';
  const heroFontSize = fitTextFontSize(
    ctx,
    payload.heroValue,
    contentW - 92,
    isStory ? 104 : 88,
    42,
    800,
    FONT_DISPLAY
  );
  ctx.fillStyle = heroColor;
  ctx.font = `800 ${heroFontSize}px ${FONT_DISPLAY}`;
  ctx.fillText(payload.heroValue, heroX + 46, heroY + (isStory ? 204 : 152));

  // Subtítulo do Hero
  if (payload.heroSubtitle) {
    ctx.fillStyle = 'rgba(236, 244, 239, 0.86)';
    ctx.font = `500 ${isStory ? 26 : 22}px ${FONT_SANS}`;
    const subLines = wrapLines(ctx, payload.heroSubtitle, contentW - 92, 2);
    subLines.forEach((line, idx) => {
      ctx.fillText(line, heroX + 46, heroY + (isStory ? 304 : 228) + idx * 34);
    });
  }

  let cursorY = heroY + heroH + (isStory ? 44 : 28);

  // 9. Barra de Proporção Visual (se fornecida)
  const validSegments = (payload.proportionBar || []).filter((s) => Number.isFinite(s.pct) && s.pct > 0);
  if (validSegments.length > 0) {
    const barCardH = isStory ? 168 : 112;
    roundRectPath(ctx, padX, cursorY, contentW, barCardH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const trackX = padX + 34;
    const trackY = cursorY + (isStory ? 44 : 28);
    const trackW = contentW - 68;
    const trackH = isStory ? 24 : 18;

    // Trilha de fundo
    roundRectPath(ctx, trackX, trackY, trackW, trackH, trackH / 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fill();

    // Segmentos com clipping arredondado
    ctx.save();
    roundRectPath(ctx, trackX, trackY, trackW, trackH, trackH / 2);
    ctx.clip();

    const totalPct = validSegments.reduce((acc, s) => acc + s.pct, 0) || 100;
    let segX = trackX;
    validSegments.forEach((seg, idx) => {
      const segW = idx === validSegments.length - 1
        ? trackX + trackW - segX
        : Math.max(4, (seg.pct / totalPct) * trackW);
      ctx.fillStyle = seg.color;
      ctx.fillRect(segX, trackY, segW, trackH);
      segX += segW;
    });
    ctx.restore();

    // Legenda da barra
    const legendY = trackY + trackH + (isStory ? 46 : 36);
    const colW = trackW / validSegments.length;
    validSegments.forEach((seg, idx) => {
      const lx = trackX + idx * colW;
      ctx.fillStyle = seg.color;
      ctx.beginPath();
      ctx.arc(lx + 8, legendY, 6.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(236, 244, 239, 0.88)';
      ctx.font = `600 ${isStory ? 22 : 18}px ${FONT_SANS}`;
      ctx.textAlign = 'left';
      const labelText = `${seg.label} (${seg.pct.toFixed(0)}%)`;
      ctx.fillText(truncateText(ctx, labelText, colW - 26), lx + 24, legendY + 1);
    });

    cursorY += barCardH + (isStory ? 40 : 26);
  }

  // 10. Grade de Métricas-Chave (2 ou 3 cartões)
  const metrics = payload.metrics.slice(0, 3);
  if (metrics.length > 0) {
    const gap = 22;
    if (isStory) {
      // No formato Stories (vertical), empilha cartões espaçosos e ultra-legíveis
      const tileH = 166;
      metrics.forEach((m, idx) => {
        const ty = cursorY + idx * (tileH + gap);
        drawMetricTile(ctx, padX, ty, contentW, tileH, m, true);
      });
      cursorY += metrics.length * tileH + (metrics.length - 1) * gap + 44;
    } else {
      // No formato Quadrado, dispõe lado a lado em 2 ou 3 colunas
      const cols = metrics.length;
      const tileW = (contentW - gap * (cols - 1)) / cols;
      const tileH = validSegments.length > 0 ? 156 : 196;
      metrics.forEach((m, idx) => {
        const tx = padX + idx * (tileW + gap);
        drawMetricTile(ctx, tx, cursorY, tileW, tileH, m, false);
      });
      cursorY += tileH + 28;
    }
  }

  // 11. Faixa de Parâmetros da Simulação
  const footerLineY = height - (isStory ? 156 : 108);
  const paramsBoxH = isStory ? 112 : 72;
  const paramsBoxY = Math.min(cursorY + (isStory ? 16 : 6), footerLineY - paramsBoxH - (isStory ? 44 : 26));

  roundRectPath(ctx, padX, paramsBoxY, contentW, paramsBoxH, 18);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(182, 206, 194, 0.9)';
  ctx.font = `500 ${isStory ? 23 : 19}px ${FONT_SANS}`;
  const paramLines = wrapLines(ctx, payload.paramsLine, contentW - 48, isStory ? 2 : 1);
  if (paramLines.length === 1) {
    ctx.fillText(paramLines[0], padX + 24, paramsBoxY + paramsBoxH / 2 + 1);
  } else {
    paramLines.forEach((line, idx) => {
      ctx.fillText(line, padX + 24, paramsBoxY + 38 + idx * 34);
    });
  }

  // 12. Rodapé Institucional Discreto
  ctx.strokeStyle = 'rgba(215, 245, 139, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, footerLineY);
  ctx.lineTo(width - padX, footerLineY);
  ctx.stroke();

  const footerTextY = footerLineY + (isStory ? 54 : 42);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d7f58b';
  ctx.font = `700 ${isStory ? 24 : 20}px ${FONT_SANS}`;
  ctx.fillText('arthurrv.me/CaniveteFinanceiro', padX, footerTextY);

  const today = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(182, 206, 194, 0.78)';
  ctx.font = `500 ${isStory ? 22 : 18}px ${FONT_SANS}`;
  ctx.fillText(`Simulado em ${today}`, width - padX, footerTextY);

  return canvas;
}

function drawMetricTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  metric: ShareCardMetric,
  isStory: boolean
): void {
  roundRectPath(ctx, x, y, w, h, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const innerPadX = isStory ? 38 : 26;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(182, 206, 194, 0.88)';
  ctx.font = `700 ${isStory ? 20 : 16}px ${FONT_SANS}`;
  ctx.fillText(
    truncateText(ctx, metric.label.toUpperCase(), w - innerPadX * 2),
    x + innerPadX,
    y + (isStory ? 52 : 44)
  );

  let valColor = '#ecf4ef';
  if (metric.accent === 'lime') valColor = '#d7f58b';
  else if (metric.accent === 'danger') valColor = '#fda4af';

  const valSize = fitTextFontSize(
    ctx,
    metric.value,
    w - innerPadX * 2,
    isStory ? 50 : 34,
    20,
    800,
    FONT_DISPLAY
  );
  ctx.fillStyle = valColor;
  ctx.font = `800 ${valSize}px ${FONT_DISPLAY}`;
  ctx.fillText(metric.value, x + innerPadX, y + (isStory ? 114 : h - 48));
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png', 1.0);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Configura o botão "Imagem" e o modal local de pré-visualização/download PNG (Quadrado & Stories)
 */
export function setupShareCardImage(options: ShareCardOptions): void {
  const btnId = options.buttonId ?? 'btn-share-card';
  const triggerBtn = document.getElementById(btnId) as HTMLButtonElement | null;
  if (!triggerBtn) return;

  let backdrop = document.getElementById('share-card-backdrop') as HTMLDivElement | null;
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'share-card-backdrop';
    backdrop.className = 'share-card-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="share-card-modal" role="dialog" aria-modal="true" aria-labelledby="share-card-modal-title">
        <div class="share-card-modal-header">
          <div>
            <h2 id="share-card-modal-title" class="share-card-modal-title">Imagem Resumo da Simulação</h2>
            <p class="share-card-modal-sub">Gerada 100% no seu navegador em alta resolução (PNG).</p>
          </div>
          <button type="button" id="share-card-close-btn" class="share-card-close-btn" aria-label="Fechar pré-visualização">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div class="share-card-format-bar" role="group" aria-label="Formato da imagem">
          <button type="button" class="share-card-format-btn is-active" data-format="square">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="4" y="4" width="16" height="16" rx="2"></rect>
            </svg>
            <span>WhatsApp / Feed (1:1)</span>
          </button>
          <button type="button" class="share-card-format-btn" data-format="story">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="7" y="2" width="10" height="20" rx="2"></rect>
            </svg>
            <span>Stories / Status (9:16)</span>
          </button>
        </div>

        <div class="share-card-preview-stage">
          <img id="share-card-preview-img" class="share-card-preview-img" alt="Pré-visualização do cartão resumo" />
        </div>

        <div class="share-card-modal-actions">
          <button type="button" id="share-card-copy-btn" class="btn btn-secondary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span>Copiar Imagem</span>
          </button>
          <button type="button" id="share-card-native-btn" class="btn btn-secondary" hidden>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3"></circle>
              <circle cx="6" cy="12" r="3"></circle>
              <circle cx="18" cy="19" r="3"></circle>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
            </svg>
            <span>Enviar</span>
          </button>
          <button type="button" id="share-card-download-btn" class="btn btn-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            <span>Baixar PNG</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);
  }

  const closeBtn = backdrop.querySelector<HTMLButtonElement>('#share-card-close-btn')!;
  const formatBtns = backdrop.querySelectorAll<HTMLButtonElement>('.share-card-format-btn');
  const previewImg = backdrop.querySelector<HTMLImageElement>('#share-card-preview-img')!;
  const copyBtn = backdrop.querySelector<HTMLButtonElement>('#share-card-copy-btn')!;
  const nativeBtn = backdrop.querySelector<HTMLButtonElement>('#share-card-native-btn')!;
  const downloadBtn = backdrop.querySelector<HTMLButtonElement>('#share-card-download-btn')!;

  let activeFormat: ShareCardFormat = 'square';
  let currentPayload: ShareCardPayload | null = null;
  let currentCanvas: HTMLCanvasElement | null = null;
  let isOpen = false;
  let lastFocused: HTMLElement | null = null;

  const canUseClipboardImage =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.clipboard) &&
    typeof navigator.clipboard.write === 'function' &&
    typeof window.ClipboardItem === 'function';

  if (!canUseClipboardImage) {
    copyBtn.hidden = true;
  }

  const canUseWebShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function';

  if (canUseWebShareFiles) {
    nativeBtn.hidden = false;
  }

  function renderPreview(): void {
    if (!currentPayload) return;
    currentCanvas = renderShareCardCanvas(currentPayload, activeFormat);
    previewImg.src = currentCanvas.toDataURL('image/png', 1.0);
    previewImg.classList.toggle('is-story', activeFormat === 'story');

    formatBtns.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.format === activeFormat);
    });
  }

  async function openModal(): Promise<void> {
    if (options.validate && !options.validate()) return;
    options.ensureCalculated?.();

    const payload = options.getPayload();
    if (!payload) return;

    // Aguarda fontes web (se disponíveis) para renderização tipográfica perfeita no Canvas
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((r) => window.setTimeout(r, 400)),
        ]);
      } catch {
        // Fallback imediato
      }
    }

    currentPayload = payload;
    lastFocused = document.activeElement as HTMLElement | null;
    renderPreview();

    isOpen = true;
    backdrop!.hidden = false;
    window.requestAnimationFrame(() => {
      backdrop!.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';
    downloadBtn.focus();
  }

  function closeModal(): void {
    if (!isOpen) return;
    isOpen = false;
    backdrop!.classList.remove('is-open');
    document.body.style.overflow = '';
    window.setTimeout(() => {
      if (!isOpen) backdrop!.hidden = true;
    }, 160);
    lastFocused?.focus();
  }

  triggerBtn.addEventListener('click', () => {
    void openModal();
  });

  closeBtn.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closeModal();
    }
  });

  formatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const fmt = btn.dataset.format as ShareCardFormat | undefined;
      if (fmt && fmt !== activeFormat) {
        activeFormat = fmt;
        renderPreview();
      }
    });
  });

  downloadBtn.addEventListener('click', () => {
    if (!currentCanvas || !currentPayload) return;
    const suffix = activeFormat === 'story' ? 'stories' : 'whatsapp';
    downloadCanvasPng(currentCanvas, `canivete-${currentPayload.fileSlug}-${suffix}.png`);
    showShareToast('Imagem resumo salva em PNG com sucesso.');
  });

  copyBtn.addEventListener('click', async () => {
    if (!currentCanvas) return;
    try {
      const blob = await canvasToBlob(currentCanvas);
      if (!blob) throw new Error('Blob vazio');
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
      showShareToast('Imagem copiada! Cole direto no WhatsApp ou redes sociais.');
    } catch {
      showShareToast('Não foi possível copiar automaticamente. Use "Baixar PNG".');
    }
  });

  nativeBtn.addEventListener('click', async () => {
    if (!currentCanvas || !currentPayload) return;
    try {
      const blob = await canvasToBlob(currentCanvas);
      if (!blob) return;
      const suffix = activeFormat === 'story' ? 'stories' : 'whatsapp';
      const file = new File([blob], `canivete-${currentPayload.fileSlug}-${suffix}.png`, {
        type: 'image/png',
      });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${currentPayload.title} — CaniveteFinanceiro`,
          files: [file],
        });
      } else {
        downloadCanvasPng(currentCanvas, file.name);
        showShareToast('Imagem resumo salva em PNG com sucesso.');
      }
    } catch {
      // Usuário cancelou o menu nativo
    }
  });
}
