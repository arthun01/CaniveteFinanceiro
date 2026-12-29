import { gsap } from 'gsap';
import { setupNavbar } from './utils/navbar';
import {
  PORTAL_CATEGORIES,
  PORTAL_TOOLS,
  renderToolPreview,
  type PortalCategoryId,
  type PortalTool,
} from './data/portalTools';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function formatIndex(num: number): string {
  return String(num).padStart(2, '0');
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function updateSliderFill(slider: HTMLInputElement): void {
  const min = parseFloat(slider.min) || 0;
  const max = parseFloat(slider.max) || 100;
  const val = parseFloat(slider.value);
  const clamped = Number.isFinite(val) ? Math.min(max, Math.max(min, val)) : min;
  const pct = max > min ? ((clamped - min) / (max - min)) * 100 : 0;
  slider.style.setProperty('--slider-pct', `${pct.toFixed(2)}%`);
}

export function initPortal(): void {
  setupNavbar();

  const bentoGrid = document.getElementById('bento-grid') as HTMLElement | null;
  const previewCard = document.getElementById('bento-live-preview') as HTMLElement | null;
  const searchInput = document.getElementById('portal-search-input') as HTMLInputElement | null;
  const searchClearBtn = document.getElementById('portal-search-clear') as HTMLButtonElement | null;
  const resetFiltersBtn = document.getElementById('portal-reset-filters') as HTMLButtonElement | null;
  const filterButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.portal-filter-pill')
  );
  const bentoCards = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.bento-card')
  );
  const emptyStateEl = document.getElementById('portal-empty-state') as HTMLElement | null;

  // Elementos da Prévia Interativa Hero
  const stageContent = document.getElementById('portal-stage-content') as HTMLElement | null;
  const stageCategory = document.getElementById('stage-category') as HTMLElement | null;
  const stageCounter = document.getElementById('stage-counter') as HTMLElement | null;
  const stageTitle = document.getElementById('stage-title') as HTMLElement | null;
  const stageDescription = document.getElementById('stage-description') as HTMLElement | null;
  const stagePreview = document.getElementById('stage-preview') as HTMLElement | null;
  const stageCta = document.getElementById('stage-cta') as HTMLAnchorElement | null;
  const prevBtn = document.getElementById('bento-prev-tool') as HTMLButtonElement | null;
  const nextBtn = document.getElementById('bento-next-tool') as HTMLButtonElement | null;

  // Elementos do Mini-Simulador ao Vivo
  const demoMetricLabel = document.getElementById('bento-demo-metric-label') as HTMLElement | null;
  const demoMetricValue = document.getElementById('bento-demo-metric-value') as HTMLElement | null;
  const demoMetricSub = document.getElementById('bento-demo-metric-sub') as HTMLElement | null;
  const demoControlLabel = document.getElementById('bento-demo-control-label') as HTMLElement | null;
  const demoControlVal = document.getElementById('bento-demo-control-val') as HTMLElement | null;
  const demoSlider = document.getElementById('bento-demo-slider') as HTMLInputElement | null;
  const demoMinEl = document.getElementById('bento-demo-min') as HTMLElement | null;
  const demoMaxEl = document.getElementById('bento-demo-max') as HTMLElement | null;

  const toolsById = new Map<string, PortalTool>();
  const cardOrderById = new Map<string, number>();

  PORTAL_TOOLS.forEach((tool) => {
    toolsById.set(tool.id, tool);
  });

  // Ordem visual definida pelos cards no Bento Grid (para contador 01 / 08 consistente)
  bentoCards.forEach((card, idx) => {
    const id = card.dataset.toolId ?? '';
    cardOrderById.set(id, idx + 1);
    const indexEl = card.querySelector<HTMLElement>('.bento-card-index');
    if (indexEl) indexEl.textContent = formatIndex(idx + 1);
  });

  // Sincroniza contadores dinâmicos nas categorias (escalável para 10, 20+ calculadoras)
  PORTAL_CATEGORIES.forEach((cat) => {
    const badge = document.querySelector<HTMLElement>(`[data-count-for="${cat.id}"]`);
    if (!badge) return;
    const count =
      cat.id === 'todas'
        ? PORTAL_TOOLS.length
        : PORTAL_TOOLS.filter((t) => t.category === cat.id).length;
    badge.textContent = String(count);
  });

  // Memória leve dos valores arrastados pelo usuário no mini-simulador durante a sessão
  const demoValues = new Map<string, number>();

  let activeCategory: PortalCategoryId = 'todas';
  let searchQuery = '';
  let activeToolId: string = bentoCards[0]?.dataset.toolId || PORTAL_TOOLS[0]?.id || '';
  let previewTimeline: gsap.core.Timeline | null = null;

  function getVisibleCards(): HTMLAnchorElement[] {
    return bentoCards.filter((card) => !card.hidden);
  }

  function animateStagePreview(previewType: PortalTool['previewType']): void {
    if (!stagePreview || prefersReducedMotion()) return;

    if (previewTimeline) {
      previewTimeline.kill();
      previewTimeline = null;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
    previewTimeline = tl;

    switch (previewType) {
      case 'compound-curve':
      case 'fire-milestone': {
        const line = stagePreview.querySelector<SVGPathElement>('.specimen-curve-line');
        const area = stagePreview.querySelector<SVGPathElement>('.specimen-curve-area');
        const dot = stagePreview.querySelector<SVGCircleElement>('.specimen-curve-dot');
        const pulse = stagePreview.querySelector<SVGCircleElement>('.specimen-curve-pulse');

        if (line) {
          const length = typeof line.getTotalLength === 'function' ? line.getTotalLength() : 440;
          gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
          tl.to(line, { strokeDashoffset: 0, duration: 0.56, ease: 'power2.out' }, 0);
        }
        if (area) {
          tl.fromTo(area, { opacity: 0 }, { opacity: 1, duration: 0.44 }, 0.12);
        }
        if (dot) {
          tl.fromTo(
            dot,
            { scale: 0, transformOrigin: 'center center' },
            { scale: 1, duration: 0.26, ease: 'back.out(2.2)' },
            0.38
          );
        }
        if (pulse) {
          gsap.set(pulse, { opacity: 0, scale: 0.6, transformOrigin: 'center center' });
          tl.to(
            pulse,
            {
              opacity: 0.3,
              scale: 1,
              duration: 0.28,
              onComplete: () => pulse.classList.add('is-pulsing'),
            },
            0.42
          );
        }
        break;
      }

      case 'emergency-tiers':
      case 'clt-pj-compare':
      case 'renda-fixa-compare': {
        const fills = stagePreview.querySelectorAll('.specimen-bar-fill');
        if (fills.length > 0) {
          tl.fromTo(
            fills,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.4, stagger: 0.08 }
          );
        }
        break;
      }

      case 'tax-brackets': {
        const bars = stagePreview.querySelectorAll('.specimen-col-bar');
        if (bars.length > 0) {
          tl.fromTo(
            bars,
            { scaleY: 0, transformOrigin: 'bottom center' },
            { scaleY: 1, duration: 0.36, stagger: 0.05 }
          );
        }
        break;
      }

      case 'fii-snowball': {
        const bars = stagePreview.querySelectorAll('.specimen-col-bar');
        const threshold = stagePreview.querySelector('.specimen-threshold');
        if (bars.length > 0) {
          tl.fromTo(
            bars,
            { scaleY: 0, transformOrigin: 'bottom center' },
            { scaleY: 1, duration: 0.34, stagger: 0.04 },
            0
          );
        }
        if (threshold) {
          tl.fromTo(
            threshold,
            { scaleX: 0, transformOrigin: 'left center', opacity: 0 },
            { scaleX: 1, opacity: 1, duration: 0.38 },
            0.14
          );
        }
        break;
      }

      case 'price-amortization': {
        const stacks = stagePreview.querySelectorAll('.specimen-stack');
        if (stacks.length > 0) {
          tl.fromTo(
            stacks,
            { scaleY: 0, transformOrigin: 'bottom center' },
            { scaleY: 1, duration: 0.36, stagger: 0.045 }
          );
        }
        break;
      }

      case 'profit-margin':
      case 'budget-503020': {
        const segments = stagePreview.querySelectorAll('.split-seg');
        if (segments.length > 0) {
          tl.fromTo(
            segments,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.38, stagger: 0.08 }
          );
        }
        break;
      }
    }
  }

  function updateLiveDemoValues(tool: PortalTool, numericVal: number): void {
    const demo = tool.liveDemo;
    demoValues.set(tool.id, numericVal);

    const res = demo.compute(numericVal);
    if (demoControlVal) demoControlVal.textContent = demo.formatControl(numericVal);
    if (demoMetricLabel) demoMetricLabel.textContent = res.metricLabel;
    if (demoMetricValue) demoMetricValue.textContent = res.metricValue;
    if (demoMetricSub) demoMetricSub.textContent = res.metricSub;
    if (stageCta) stageCta.href = `${tool.href}${res.queryString}`;
  }

  function renderPreview(tool: PortalTool, animate: boolean): void {
    const order = cardOrderById.get(tool.id) ?? 1;
    const total = bentoCards.length || PORTAL_TOOLS.length;

    if (stageCategory) stageCategory.textContent = tool.categoryLabel;
    if (stageCounter) stageCounter.textContent = `${formatIndex(order)} / ${formatIndex(total)}`;
    if (stageTitle) stageTitle.textContent = tool.title;
    if (stageDescription) stageDescription.textContent = tool.tagline;
    if (stagePreview) stagePreview.innerHTML = renderToolPreview(tool.previewType);

    const demo = tool.liveDemo;
    const savedVal = demoValues.get(tool.id) ?? demo.defaultValue;

    if (demoControlLabel) demoControlLabel.textContent = demo.controlLabel;
    if (demoMinEl) demoMinEl.textContent = demo.minLabel;
    if (demoMaxEl) demoMaxEl.textContent = demo.maxLabel;

    if (demoSlider) {
      demoSlider.min = String(demo.min);
      demoSlider.max = String(demo.max);
      demoSlider.step = String(demo.step);
      demoSlider.value = String(savedVal);
      updateSliderFill(demoSlider);
    }

    updateLiveDemoValues(tool, savedVal);

    if (animate && stageContent && !prefersReducedMotion()) {
      gsap.fromTo(
        stageContent,
        { opacity: 0.62, y: 5 },
        { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', overwrite: true }
      );
      animateStagePreview(tool.previewType);
    }
  }

  function selectTool(toolId: string, animate = true): void {
    const tool = toolsById.get(toolId);
    if (!tool) return;

    const changed = activeToolId !== toolId;
    activeToolId = toolId;

    bentoCards.forEach((card) => {
      const isMatch = card.dataset.toolId === toolId;
      card.classList.toggle('is-active', isMatch);
      if (isMatch) {
        card.setAttribute('aria-current', 'true');
      } else {
        card.removeAttribute('aria-current');
      }
    });

    if (changed || !animate) {
      renderPreview(tool, animate);
    }
  }

  function stepActiveTool(delta: number): void {
    const visible = getVisibleCards();
    if (visible.length === 0) return;
    const currentIdx = visible.findIndex((card) => card.dataset.toolId === activeToolId);
    const nextIdx =
      currentIdx === -1 ? 0 : (currentIdx + delta + visible.length) % visible.length;
    const nextId = visible[nextIdx]?.dataset.toolId;
    if (nextId) {
      selectTool(nextId, true);
    }
  }

  function matchesSearch(tool: PortalTool, normalizedQuery: string): boolean {
    if (!normalizedQuery) return true;
    const haystack = normalizeText(
      [
        tool.title,
        tool.shortTitle,
        tool.categoryLabel,
        tool.tagline,
        tool.description,
        tool.keywords.join(' '),
      ].join(' ')
    );
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
    return tokens.every((token) => haystack.includes(token));
  }

  function applyFilters(): void {
    const normalizedQuery = normalizeText(searchQuery);
    const isFiltered = activeCategory !== 'todas' || normalizedQuery.length > 0;
    let visibleCount = 0;

    bentoCards.forEach((card) => {
      const id = card.dataset.toolId ?? '';
      const tool = toolsById.get(id);
      if (!tool) {
        card.hidden = true;
        return;
      }

      const categoryMatch = activeCategory === 'todas' || tool.category === activeCategory;
      const queryMatch = matchesSearch(tool, normalizedQuery);
      const isVisible = categoryMatch && queryMatch;

      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    bentoGrid?.classList.toggle('is-filtered', isFiltered);

    if (searchClearBtn) {
      searchClearBtn.hidden = searchQuery.length === 0;
    }

    if (emptyStateEl) {
      emptyStateEl.hidden = visibleCount > 0;
    }

    if (previewCard) {
      previewCard.hidden = visibleCount === 0;
    }

    const visibleCards = getVisibleCards();
    const activeStillVisible = visibleCards.some((card) => card.dataset.toolId === activeToolId);
    if (visibleCards.length > 0 && !activeStillVisible) {
      const firstId = visibleCards[0].dataset.toolId;
      if (firstId) selectTool(firstId, true);
    }
  }

  function setActiveCategory(category: PortalCategoryId): void {
    activeCategory = category;
    filterButtons.forEach((btn) => {
      const isSelected = btn.dataset.category === category;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });
    applyFilters();
  }

  function resetAllFilters(): void {
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    setActiveCategory('todas');
    searchInput?.focus();
  }

  // Arrasto ao vivo do Mini-Slider dentro da Prévia Interativa (60fps)
  let demoRafPending = false;
  demoSlider?.addEventListener('input', () => {
    if (!demoSlider) return;
    updateSliderFill(demoSlider);
    if (demoRafPending) return;
    demoRafPending = true;
    window.requestAnimationFrame(() => {
      demoRafPending = false;
      const tool = toolsById.get(activeToolId);
      const val = parseFloat(demoSlider.value);
      if (tool && Number.isFinite(val)) {
        updateLiveDemoValues(tool, val);
      }
    });
  });

  // Botões Anterior / Próxima na Prévia (especialmente úteis no mobile/tablet)
  prevBtn?.addEventListener('click', () => stepActiveTool(-1));
  nextBtn?.addEventListener('click', () => stepActiveTool(1));

  // Busca & Filtros
  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    applyFilters();
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const visible = getVisibleCards();
      if (visible.length === 0) return;
      const activeCard =
        visible.find((card) => card.dataset.toolId === activeToolId) ?? visible[0];
      if (activeCard?.href) {
        window.location.href = activeCard.href;
      }
    }
  });

  searchClearBtn?.addEventListener('click', () => {
    searchQuery = '';
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
    }
    applyFilters();
  });

  resetFiltersBtn?.addEventListener('click', resetAllFilters);

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = (btn.dataset.category as PortalCategoryId) || 'todas';
      setActiveCategory(category);
    });
  });

  // Hover / Foco nos cards do Bento atualiza a Prévia Interativa no Desktop
  bentoCards.forEach((card) => {
    const id = card.dataset.toolId;
    if (!id) return;

    card.addEventListener('mouseenter', () => {
      if (window.innerWidth > 900 && activeToolId !== id) {
        selectTool(id, true);
      }
    });

    card.addEventListener('focus', () => {
      if (window.innerWidth > 900 && activeToolId !== id) {
        selectTool(id, true);
      }
    });
  });

  // Atalhos globais de teclado (/, Escape, ArrowLeft/ArrowRight)
  document.addEventListener('keydown', (e) => {
    const openDialog = document.querySelector('dialog[open]');
    if (openDialog) return;

    const target = e.target as HTMLElement | null;
    const isTypingInInput =
      target !== null &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable);

    if (e.key === '/' && !isTypingInInput && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      searchInput?.focus();
      searchInput?.select();
      return;
    }

    if (e.key === 'Escape' && target === searchInput) {
      if (searchQuery.length > 0) {
        e.preventDefault();
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        applyFilters();
      } else {
        searchInput?.blur();
      }
      return;
    }

    if (
      (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
      !isTypingInInput &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey
    ) {
      e.preventDefault();
      stepActiveTool(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  // Spotlight radial sutil acompanhando o cursor no card protagonista e cards Bento (desktop)
  if (
    !prefersReducedMotion() &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    const attachSpotlight = (el: HTMLElement): void => {
      let rafId: number | null = null;
      let lastX = 0;
      let lastY = 0;

      el.addEventListener('pointerenter', () => el.classList.add('is-spotlight-active'));
      el.addEventListener('pointerleave', () => el.classList.remove('is-spotlight-active'));
      el.addEventListener(
        'pointermove',
        (e: PointerEvent) => {
          const rect = el.getBoundingClientRect();
          lastX = e.clientX - rect.left;
          lastY = e.clientY - rect.top;

          if (rafId !== null) return;
          rafId = window.requestAnimationFrame(() => {
            el.style.setProperty('--mx', `${lastX.toFixed(1)}px`);
            el.style.setProperty('--my', `${lastY.toFixed(1)}px`);
            rafId = null;
          });
        },
        { passive: true }
      );
    };

    if (previewCard) attachSpotlight(previewCard);
    bentoCards.forEach(attachSpotlight);
  }

  // Estado inicial
  if (activeToolId) {
    selectTool(activeToolId, false);
  }
  applyFilters();

  const introCurtain = document.getElementById('portal-intro-curtain') as HTMLElement | null;
  const shouldPlayIntro =
    Boolean(introCurtain) &&
    document.documentElement.classList.contains('has-portal-intro') &&
    !prefersReducedMotion();

  let homeEntered = false;
  function playHomeEntrance(delay = 0): void {
    if (homeEntered) return;
    homeEntered = true;
    if (prefersReducedMotion()) return;

    gsap.from('.portal-header, .portal-controls', {
      y: 14,
      opacity: 0,
      duration: 0.46,
      delay,
      stagger: 0.06,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('.bento-live-preview, .bento-card', {
      y: 18,
      scale: 0.985,
      opacity: 0,
      duration: 0.5,
      delay: delay + 0.06,
      stagger: 0.035,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    const initialTool = toolsById.get(activeToolId);
    if (initialTool) {
      window.setTimeout(() => {
        animateStagePreview(initialTool.previewType);
      }, Math.round((delay + 0.32) * 1000));
    }
  }

  if (shouldPlayIntro && introCurtain) {
    try {
      sessionStorage.setItem('cf-intro-seen', '1');
    } catch {
      // Ignora em navegação privada restrita
    }

    const shortBlade = introCurtain.querySelector<HTMLElement>('.intro-blade-short');
    const tallBlade = introCurtain.querySelector<HTMLElement>('.intro-blade-tall');
    const wordmark = introCurtain.querySelector<HTMLElement>('.intro-wordmark');
    const ruleFill = introCurtain.querySelector<HTMLElement>('.intro-rule-fill');
    const subText = introCurtain.querySelector<HTMLElement>('.intro-sub');
    const introStage = introCurtain.querySelector<HTMLElement>('.intro-stage');

    let finished = false;
    const cleanupIntro = (): void => {
      if (finished) return;
      finished = true;
      document.documentElement.classList.remove('has-portal-intro');
      introCurtain.remove();
    };

    const tl = gsap.timeline({
      onComplete: cleanupIntro,
    });

    // Estado inicial das lâminas dobradas e textos ocultos atrás da máscara
    if (shortBlade) gsap.set(shortBlade, { scaleY: 0.15, rotate: -28, opacity: 0 });
    if (tallBlade) gsap.set(tallBlade, { scaleY: 0.15, rotate: -34, opacity: 0 });
    if (wordmark) gsap.set(wordmark, { y: 0, yPercent: 112 });
    if (subText) gsap.set(subText, { y: 0, yPercent: 120, opacity: 0 });
    if (ruleFill) gsap.set(ruleFill, { scaleX: 0 });

    // 1. Abertura mecânica das duas lâminas do canivete
    if (shortBlade) {
      tl.to(
        shortBlade,
        { scaleY: 1, rotate: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.75)' },
        0.04
      );
    }
    if (tallBlade) {
      tl.to(
        tallBlade,
        { scaleY: 1, rotate: 0, opacity: 1, duration: 0.44, ease: 'back.out(1.85)' },
        0.11
      );
    }

    // 2. Tipografia sobe da máscara + linha de precisão verde-lima
    if (wordmark) {
      tl.to(wordmark, { yPercent: 0, duration: 0.46, ease: 'power3.out' }, 0.18);
    }
    if (ruleFill) {
      tl.to(ruleFill, { scaleX: 1, duration: 0.58, ease: 'power2.inOut' }, 0.22);
    }
    if (subText) {
      tl.to(subText, { yPercent: 0, opacity: 1, duration: 0.36, ease: 'power2.out' }, 0.36);
    }

    // 3. Pausa breve de leitura + saída suave do conteúdo + cortina sobe revelando o Bento Grid
    if (introStage) {
      tl.to(introStage, { y: -22, opacity: 0, duration: 0.26, ease: 'power2.in' }, 1.06);
    }
    tl.to(
      introCurtain,
      {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.58,
        ease: 'expo.inOut',
      },
      1.14
    );

    // Sincroniza entrada do Bento Grid exatamente quando a cortina começa a revelar
    tl.call(() => playHomeEntrance(0), [], 1.2);

    // Permite pular instantaneamente com 1 clique ou tecla
    const skipIntro = (): void => {
      if (finished) return;
      tl.kill();
      playHomeEntrance(0.06);
      gsap.to(introCurtain, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.26,
        ease: 'power3.inOut',
        onComplete: cleanupIntro,
      });
    };

    introCurtain.addEventListener('click', skipIntro, { once: true });
    document.addEventListener(
      'keydown',
      () => {
        if (!finished) skipIntro();
      },
      { once: true }
    );

    // Trava de segurança absoluta para garantir remoção da cortina
    window.setTimeout(cleanupIntro, 2800);
  } else {
    document.documentElement.classList.remove('has-portal-intro');
    introCurtain?.remove();
    playHomeEntrance(0);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortal);
} else {
  initPortal();
}
