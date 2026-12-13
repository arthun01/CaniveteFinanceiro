import { PORTAL_TOOLS } from '../data/portalTools';

export interface PresetChipItem {
  label: string;
  apply: () => void;
}

let globalPolishInitialized = false;

/**
 * 1. Navbar Sticky Translúcida ao rolar a página
 */
function setupStickyNavbar(): void {
  const wrapper = document.querySelector<HTMLElement>('.navbar-wrapper');
  if (!wrapper) return;

  const updateScrollState = (): void => {
    wrapper.classList.toggle('is-scrolled', window.scrollY > 18);
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();
}

/**
 * 2. Breadcrumb discreto nas subpáginas de calculadora (Início / Categoria / Ferramenta)
 */
function setupPageBreadcrumb(): void {
  const activeNav = document.querySelector<HTMLElement>('.mobile-nav-link.active[data-nav]');
  const activePageId = activeNav?.dataset.nav;
  if (!activePageId || activePageId === 'home') return;

  const hero = document.querySelector<HTMLElement>('.hero, .hero-section');
  if (!hero || hero.querySelector('.page-breadcrumb')) return;

  const tool = PORTAL_TOOLS.find((t) => t.id === activePageId);
  if (!tool) return;

  const nav = document.querySelector<HTMLElement>('nav.navbar');
  const rootPrefix = nav?.dataset.root || '..';

  const breadcrumb = document.createElement('nav');
  breadcrumb.className = 'page-breadcrumb';
  breadcrumb.setAttribute('aria-label', 'Navegação estrutural');
  breadcrumb.innerHTML = `
    <a href="${rootPrefix}/" class="breadcrumb-link">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
      <span>Início</span>
    </a>
    <span class="breadcrumb-sep" aria-hidden="true">/</span>
    <span class="breadcrumb-cat">${tool.categoryLabel}</span>
    <span class="breadcrumb-sep" aria-hidden="true">/</span>
    <span class="breadcrumb-current" aria-current="page">${tool.shortTitle}</span>
  `;

  hero.insertBefore(breadcrumb, hero.firstChild);
}

/**
 * 3. Agrupa Compartilhar Link, Imagem PNG e Exportar PDF em um menu compacto "Exportar / Compartilhar ▾"
 * Preserva todos os IDs e listeners originais para compatibilidade total com Ctrl+K e handlers locais.
 */
function setupExportActionMenu(): void {
  const actionsBar = document.querySelector<HTMLElement>('.calculator-form-card .form-actions');
  if (!actionsBar || actionsBar.querySelector('.action-dropdown')) return;

  const shareBtn = actionsBar.querySelector<HTMLButtonElement>('#btn-share-link');
  const cardBtn = actionsBar.querySelector<HTMLButtonElement>('#btn-share-card');
  const pdfBtn = actionsBar.querySelector<HTMLButtonElement>('#btn-export-pdf');

  const items: Array<{ btn: HTMLButtonElement; label: string; desc: string }> = [];
  if (shareBtn) {
    items.push({
      btn: shareBtn,
      label: 'Copiar Link',
      desc: 'URL preenchida com a simulação',
    });
  }
  if (cardBtn) {
    items.push({
      btn: cardBtn,
      label: 'Imagem PNG',
      desc: 'Card resumo WhatsApp e Stories',
    });
  }
  if (pdfBtn) {
    items.push({
      btn: pdfBtn,
      label: 'Exportar PDF',
      desc: 'Relatório executivo em folha A4',
    });
  }

  if (items.length < 2) return;

  const dropdown = document.createElement('div');
  dropdown.className = 'action-dropdown';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn btn-secondary action-dropdown-trigger';
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
      <polyline points="16 6 12 2 8 6"></polyline>
      <line x1="12" y1="2" x2="12" y2="15"></line>
    </svg>
    <span>Compartilhar / Exportar</span>
    <svg class="action-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  `;

  const menu = document.createElement('div');
  menu.className = 'action-dropdown-menu';
  menu.setAttribute('role', 'menu');
  menu.hidden = true;

  // Insere o container exatamente na posição do primeiro botão agrupado
  const firstBtn = items[0].btn;
  actionsBar.insertBefore(dropdown, firstBtn);
  dropdown.appendChild(trigger);
  dropdown.appendChild(menu);

  let isOpen = false;

  const closeMenu = (): void => {
    if (!isOpen) return;
    isOpen = false;
    dropdown.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  };

  const openMenu = (): void => {
    if (isOpen) return;
    isOpen = true;
    menu.hidden = false;
    dropdown.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
  };

  items.forEach(({ btn, label, desc }) => {
    const existingSvg = btn.querySelector('svg');
    const iconHtml = existingSvg ? existingSvg.outerHTML : '';

    btn.classList.remove('btn', 'btn-secondary');
    btn.classList.add('action-dropdown-item');
    btn.setAttribute('role', 'menuitem');
    btn.innerHTML = `
      <span class="action-dropdown-item-icon" aria-hidden="true">${iconHtml}</span>
      <span class="action-dropdown-item-text">
        <span class="action-dropdown-item-title">${label}</span>
        <span class="action-dropdown-item-desc">${desc}</span>
      </span>
    `;

    btn.addEventListener('click', () => {
      closeMenu();
    });

    menu.appendChild(btn);
  });

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen) closeMenu();
    else openMenu();
  });

  document.addEventListener('click', (e) => {
    if (isOpen && !dropdown.contains(e.target as Node)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      closeMenu();
      trigger.focus();
    }
  });
}

/**
 * 4. Indicador de sombreamento lateral (scroll fade) em tabelas com scroll horizontal
 */
function setupTableScrollShadows(): void {
  const containers = document.querySelectorAll<HTMLElement>('.table-container, .table-wrapper');
  if (containers.length === 0) return;

  containers.forEach((container) => {
    if (container.parentElement?.classList.contains('table-scroll-frame')) return;

    const frame = document.createElement('div');
    frame.className = 'table-scroll-frame';
    container.parentNode?.insertBefore(frame, container);
    frame.appendChild(container);

    const updateShadows = (): void => {
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (maxScroll <= 2) {
        frame.classList.remove('has-scroll-left', 'has-scroll-right');
        return;
      }
      frame.classList.toggle('has-scroll-left', container.scrollLeft > 6);
      frame.classList.toggle('has-scroll-right', container.scrollLeft < maxScroll - 6);
    };

    container.addEventListener('scroll', updateShadows, { passive: true });
    window.addEventListener('resize', updateShadows, { passive: true });

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateShadows);
      ro.observe(container);
      const table = container.querySelector('table');
      if (table) ro.observe(table);
    }

    // Observa mudanças de conteúdo da tabela (ex.: quando o cálculo popula as linhas)
    const mo = new MutationObserver(() => {
      window.requestAnimationFrame(updateShadows);
    });
    mo.observe(container, { childList: true, subtree: true });

    window.requestAnimationFrame(updateShadows);
  });
}

/**
 * Inicializa todos os polimentos visuais globais (chamado automaticamente por setupNavbar)
 */
export function setupGlobalUiPolish(): void {
  if (globalPolishInitialized) return;
  globalPolishInitialized = true;

  setupStickyNavbar();
  setupPageBreadcrumb();
  setupExportActionMenu();
  setupTableScrollShadows();
}

/**
 * 5. Chips discretos de "Cenários Prontos" para testar a calculadora em 1 clique
 */
export function setupPresetChips(presets: readonly PresetChipItem[]): void {
  if (presets.length === 0) return;

  const actionsBar = document.querySelector<HTMLElement>('.calculator-form-card .form-actions');
  if (!actionsBar || actionsBar.parentElement?.querySelector('.preset-chips-bar')) return;

  const bar = document.createElement('div');
  bar.className = 'preset-chips-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Exemplos rápidos de simulação');

  const labelEl = document.createElement('span');
  labelEl.className = 'preset-chips-label';
  labelEl.textContent = 'Exemplos rápidos:';
  bar.appendChild(labelEl);

  const listEl = document.createElement('div');
  listEl.className = 'preset-chips-list';

  presets.forEach((preset) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'preset-chip';
    chip.textContent = preset.label;
    chip.addEventListener('click', () => {
      listEl.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      preset.apply();
    });
    listEl.appendChild(chip);
  });

  bar.appendChild(listEl);
  actionsBar.parentElement?.insertBefore(bar, actionsBar);
}
