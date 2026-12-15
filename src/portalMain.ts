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

export function initPortal(): void {
  setupNavbar();

  const searchInput = document.getElementById('portal-search-input') as HTMLInputElement | null;
  const searchClearBtn = document.getElementById('portal-search-clear') as HTMLButtonElement | null;
  const resetFiltersBtn = document.getElementById('portal-reset-filters') as HTMLButtonElement | null;
  const filterButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.portal-filter-pill')
  );
  const railScroll = document.getElementById('tool-rail-scroll') as HTMLElement | null;
  const railItems = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('.tool-rail-item')
  );
  const emptyStateEl = document.getElementById('portal-empty-state') as HTMLElement | null;
  const railCountEl = document.getElementById('portal-rail-count') as HTMLElement | null;

  // Stage elements
  const stagePanel = document.querySelector<HTMLElement>('.portal-stage');
  const stageContent = document.getElementById('portal-stage-content') as HTMLElement | null;
  const stageCategory = document.getElementById('stage-category') as HTMLElement | null;
  const stageCounter = document.getElementById('stage-counter') as HTMLElement | null;
  const stageTitle = document.getElementById('stage-title') as HTMLElement | null;
  const stageDescription = document.getElementById('stage-description') as HTMLElement | null;
  const stagePreview = document.getElementById('stage-preview') as HTMLElement | null;
  const stageHighlights = document.getElementById('stage-highlights') as HTMLUListElement | null;
  const stageCta = document.getElementById('stage-cta') as HTMLAnchorElement | null;

  const toolsById = new Map<string, PortalTool>();
  const toolOrderById = new Map<string, number>();

  PORTAL_TOOLS.forEach((tool, idx) => {
    toolsById.set(tool.id, tool);
    toolOrderById.set(tool.id, idx + 1);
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

  // Sincroniza numeração no trilho
  railItems.forEach((item) => {
    const id = item.dataset.toolId ?? '';
    const order = toolOrderById.get(id);
    const indexEl = item.querySelector<HTMLElement>('.tool-rail-index');
    if (order !== undefined && indexEl) {
      indexEl.textContent = formatIndex(order);
    }
  });

  let activeCategory: PortalCategoryId = 'todas';
  let searchQuery = '';
  let activeToolId: string = PORTAL_TOOLS[0]?.id ?? '';

  function getVisibleItems(): HTMLAnchorElement[] {
    return railItems.filter((item) => !item.hidden);
  }

  function updateScrollFades(): void {
    if (!railScroll) return;
    const { scrollTop, scrollHeight, clientHeight } = railScroll;
    const hasOverflow = scrollHeight > clientHeight + 2;
    const atTop = scrollTop <= 4;
    const atBottom = scrollTop + clientHeight >= scrollHeight - 4;

    railScroll.classList.toggle('has-scroll-top', hasOverflow && !atTop);
    railScroll.classList.toggle('has-scroll-bottom', hasOverflow && !atBottom);
  }

  let previewTimeline: gsap.core.Timeline | null = null;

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
          tl.to(line, { strokeDashoffset: 0, duration: 0.62, ease: 'power2.out' }, 0);
        }
        if (area) {
          tl.fromTo(area, { opacity: 0 }, { opacity: 1, duration: 0.48 }, 0.14);
        }
        if (dot) {
          tl.fromTo(
            dot,
            { scale: 0, transformOrigin: 'center center' },
            { scale: 1, duration: 0.28, ease: 'back.out(2.2)' },
            0.44
          );
        }
        if (pulse) {
          gsap.set(pulse, { opacity: 0, scale: 0.6, transformOrigin: 'center center' });
          tl.to(
            pulse,
            {
              opacity: 0.28,
              scale: 1,
              duration: 0.28,
              onComplete: () => pulse.classList.add('is-pulsing'),
            },
            0.48
          );
        }
        break;
      }

      case 'emergency-tiers': {
        const fills = stagePreview.querySelectorAll('.specimen-bar-fill');
        if (fills.length > 0) {
          tl.fromTo(
            fills,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.44, stagger: 0.08 }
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
            { scaleY: 1, duration: 0.38, stagger: 0.055 }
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
            { scaleY: 1, duration: 0.36, stagger: 0.042 },
            0
          );
        }
        if (threshold) {
          tl.fromTo(
            threshold,
            { scaleX: 0, transformOrigin: 'left center', opacity: 0 },
            { scaleX: 1, opacity: 1, duration: 0.4 },
            0.16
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
            { scaleY: 1, duration: 0.38, stagger: 0.05 }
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
            { scaleX: 1, duration: 0.42, stagger: 0.09 }
          );
        }
        break;
      }
    }
  }

  function renderStage(tool: PortalTool, animate: boolean): void {
    const order = toolOrderById.get(tool.id) ?? 1;
    const total = PORTAL_TOOLS.length;

    if (stageCategory) stageCategory.textContent = tool.categoryLabel;
    if (stageCounter) stageCounter.textContent = `${formatIndex(order)} / ${formatIndex(total)}`;
    if (stageTitle) stageTitle.textContent = tool.title;
    if (stageDescription) stageDescription.textContent = tool.description;
    if (stagePreview) stagePreview.innerHTML = renderToolPreview(tool.previewType);
    if (stageHighlights) {
      stageHighlights.innerHTML = tool.highlights.map((text) => `<li>${text}</li>`).join('');
    }
    if (stageCta) {
      stageCta.href = tool.href;
    }

    if (animate && stageContent && !prefersReducedMotion()) {
      gsap.fromTo(
        stageContent,
        { opacity: 0.45, y: 6 },
        { opacity: 1, y: 0, duration: 0.22, ease: 'power2.out', overwrite: true }
      );

      if (stageHighlights) {
        const items = stageHighlights.querySelectorAll('li');
        if (items.length > 0) {
          gsap.fromTo(
            items,
            { opacity: 0, x: -5 },
            { opacity: 1, x: 0, duration: 0.24, stagger: 0.045, ease: 'power2.out', overwrite: true }
          );
        }
      }

      animateStagePreview(tool.previewType);
    }
  }

  function selectTool(toolId: string, animate = true, scrollIntoRail = false): void {
    const tool = toolsById.get(toolId);
    if (!tool) return;

    const changed = activeToolId !== toolId;
    activeToolId = toolId;

    railItems.forEach((item) => {
      const isMatch = item.dataset.toolId === toolId;
      item.classList.toggle('is-active', isMatch);
      if (isMatch) {
        item.setAttribute('aria-current', 'true');
        if (scrollIntoRail) {
          item.scrollIntoView({
            block: 'nearest',
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          });
        }
      } else {
        item.removeAttribute('aria-current');
      }
    });

    if (changed || !animate) {
      renderStage(tool, animate);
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
    const total = railItems.length;
    let visibleCount = 0;

    railItems.forEach((item) => {
      const id = item.dataset.toolId ?? '';
      const tool = toolsById.get(id);
      if (!tool) {
        item.hidden = true;
        return;
      }

      const categoryMatch = activeCategory === 'todas' || tool.category === activeCategory;
      const queryMatch = matchesSearch(tool, normalizedQuery);
      const isVisible = categoryMatch && queryMatch;

      item.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (searchClearBtn) {
      searchClearBtn.hidden = searchQuery.length === 0;
    }

    if (emptyStateEl) {
      emptyStateEl.hidden = visibleCount > 0;
    }

    if (stagePanel) {
      stagePanel.classList.toggle('is-empty', visibleCount === 0);
    }

    if (railCountEl) {
      const isFiltered = activeCategory !== 'todas' || normalizedQuery.length > 0;
      if (!isFiltered) {
        railCountEl.textContent = `${total} ${total === 1 ? 'ferramenta' : 'ferramentas'}`;
      } else {
        railCountEl.textContent = `${visibleCount} de ${total} ${total === 1 ? 'ferramenta' : 'ferramentas'}`;
      }
    }

    const visibleItems = getVisibleItems();
    const activeStillVisible = visibleItems.some((item) => item.dataset.toolId === activeToolId);

    if (visibleItems.length > 0 && !activeStillVisible) {
      const firstId = visibleItems[0].dataset.toolId;
      if (firstId) {
        selectTool(firstId, true, false);
      }
    }

    requestAnimationFrame(updateScrollFades);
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

  // Listeners de busca
  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    applyFilters();
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const visible = getVisibleItems();
      if (visible.length === 0) return;
      const activeItem =
        visible.find((item) => item.dataset.toolId === activeToolId) ?? visible[0];
      if (activeItem?.href) {
        window.location.href = activeItem.href;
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

  // Listeners de categoria
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const category = (btn.dataset.category as PortalCategoryId) || 'todas';
      setActiveCategory(category);
    });
  });

  // Listeners de interação no trilho (Hover / Foco atualiza o Palco no Desktop)
  railItems.forEach((item) => {
    const id = item.dataset.toolId;
    if (!id) return;

    item.addEventListener('mouseenter', () => {
      if (window.innerWidth > 900 && activeToolId !== id) {
        selectTool(id, true, false);
      }
    });

    item.addEventListener('focus', () => {
      if (window.innerWidth > 900 && activeToolId !== id) {
        selectTool(id, true, false);
      }
    });
  });

  // Scroll fades do trilho
  railScroll?.addEventListener('scroll', updateScrollFades, { passive: true });
  window.addEventListener('resize', updateScrollFades, { passive: true });

  // Atalhos globais de teclado (/, Escape, ArrowDown, ArrowUp)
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
      (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
      window.innerWidth > 900 &&
      (!isTypingInInput || target === searchInput)
    ) {
      const visible = getVisibleItems();
      if (visible.length === 0) return;

      e.preventDefault();
      const currentIdx = visible.findIndex((item) => item.dataset.toolId === activeToolId);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      const nextIdx =
        currentIdx === -1
          ? 0
          : (currentIdx + step + visible.length) % visible.length;
      const nextId = visible[nextIdx]?.dataset.toolId;
      if (nextId) {
        selectTool(nextId, true, true);
      }
    }
  });

  // Spotlight radial sutil acompanhando o cursor no Palco Protagonista (somente desktop hover)
  if (
    stagePanel &&
    !prefersReducedMotion() &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    let rafId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    stagePanel.addEventListener('pointerenter', () => {
      stagePanel.classList.add('is-spotlight-active');
    });

    stagePanel.addEventListener('pointerleave', () => {
      stagePanel.classList.remove('is-spotlight-active');
    });

    stagePanel.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        const rect = stagePanel.getBoundingClientRect();
        lastX = e.clientX - rect.left;
        lastY = e.clientY - rect.top;

        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
          stagePanel.style.setProperty('--mx', `${lastX.toFixed(1)}px`);
          stagePanel.style.setProperty('--my', `${lastY.toFixed(1)}px`);
          rafId = null;
        });
      },
      { passive: true }
    );
  }

  // Estado inicial
  if (activeToolId) {
    selectTool(activeToolId, false, false);
  }
  applyFilters();

  // Entrada sutil (respeitando prefers-reduced-motion)
  if (!prefersReducedMotion()) {
    gsap.from('.portal-header, .portal-controls, .portal-hub, .portal-trust-strip', {
      y: 16,
      opacity: 0,
      duration: 0.55,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    const initialTool = toolsById.get(activeToolId);
    if (initialTool && window.innerWidth > 900) {
      window.setTimeout(() => {
        animateStagePreview(initialTool.previewType);
      }, 280);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortal);
} else {
  initPortal();
}
