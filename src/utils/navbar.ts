/**
 * Gerenciador de Navegação: Menu Hambúrguer Mobile, Dark Mode e Command Palette Global
 */
import { setupCommandPalette } from './commandPalette';
import { setupGlobalUiPolish } from './uiPolish';

export type Theme = 'light' | 'dark';

export function getInitialTheme(): Theme {
  const saved = localStorage.getItem('canivete-financeiro-theme') as Theme | null;
  if (saved === 'light' || saved === 'dark') return saved;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function setTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('canivete-financeiro-theme', theme);
  updateThemeIcons(theme);
  window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme } }));
}

export function toggleTheme(triggerEl?: Element | null): void {
  const current = (document.documentElement.getAttribute('data-theme') as Theme) || 'light';
  const next: Theme = current === 'dark' ? 'light' : 'dark';

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const docWithVT = document as Document & {
    startViewTransition?: (updateCallback: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };

  if (prefersReduced || typeof docWithVT.startViewTransition !== 'function') {
    setTheme(next);
    return;
  }

  // Origem exata do círculo no centro do botão clicado (funciona com mouse e teclado)
  let x = window.innerWidth - 48;
  let y = 36;
  if (triggerEl) {
    const rect = triggerEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
  }

  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  document.documentElement.classList.add('is-theme-transitioning');

  try {
    const transition = docWithVT.startViewTransition(() => {
      setTheme(next);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 480,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {
        // Fallback silencioso se o navegador abortar a transição
      });

    transition.finished
      .catch(() => {
        // Silencioso
      })
      .finally(() => {
        document.documentElement.classList.remove('is-theme-transitioning');
      });
  } catch {
    document.documentElement.classList.remove('is-theme-transitioning');
    setTheme(next);
  }
}

function updateThemeIcons(theme: Theme): void {
  const toggleButtons = document.querySelectorAll('.theme-toggle-btn');
  toggleButtons.forEach((btn) => {
    const isDark = theme === 'dark';
    btn.setAttribute('aria-label', isDark ? 'Ativar modo claro' : 'Ativar modo escuro');
    btn.innerHTML = isDark
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>`;
  });
}

export function setupNavbar(): void {
  // 1. Inicializa o Tema
  const initialTheme = getInitialTheme();
  setTheme(initialTheme);

  // Conecta todos os botões de alternância de tema
  const themeBtns = document.querySelectorAll('.theme-toggle-btn');
  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => toggleTheme(btn));
  });

  // 2. Menu Hambúrguer Mobile
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileBackdrop = document.getElementById('mobile-menu-backdrop');
  const closeMenuBtn = document.getElementById('close-menu-btn');

  function openMenu() {
    mobileMenu?.classList.add('open');
    mobileBackdrop?.classList.add('open');
    hamburgerBtn?.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu?.classList.remove('open');
    mobileBackdrop?.classList.remove('open');
    hamburgerBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburgerBtn?.addEventListener('click', () => {
    if (mobileMenu?.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  closeMenuBtn?.addEventListener('click', closeMenu);
  mobileBackdrop?.addEventListener('click', closeMenu);

  // Fecha o menu ao clicar em qualquer link
  const mobileLinks = mobileMenu?.querySelectorAll('a');
  mobileLinks?.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // 3. Modal "Apoie o Projeto"
  const donateDialog = document.getElementById('donate-dialog') as HTMLDialogElement | null;
  const openDonateBtns = document.querySelectorAll('#open-donate-btn, #mobile-donate-btn');
  const closeDonateBtn = document.getElementById('close-donate-btn');
  const copyPixBtn = document.getElementById('copy-pix-btn');
  const pixKeyInput = document.getElementById('pix-key-input') as HTMLInputElement | null;
  const copyPixText = document.getElementById('copy-pix-text');

  function openDonate() {
    closeMenu();
    if (donateDialog && typeof donateDialog.showModal === 'function') {
      donateDialog.showModal();
    }
  }

  function closeDonate() {
    if (donateDialog && typeof donateDialog.close === 'function') {
      donateDialog.close();
    }
  }

  openDonateBtns.forEach((btn) => {
    btn.addEventListener('click', openDonate);
  });

  closeDonateBtn?.addEventListener('click', closeDonate);

  // Fecha dialog somente ao clicar diretamente no backdrop (seguro para teclado/Enter em botões internos)
  donateDialog?.addEventListener('click', (e) => {
    if (e.target === donateDialog) {
      closeDonate();
    }
  });

  // Copiar Chave Pix (botão ou clique direto na chave)
  let copyResetTimer: number | null = null;

  async function handleCopyPix(): Promise<void> {
    if (!pixKeyInput) return;
    try {
      await navigator.clipboard.writeText(pixKeyInput.value);
    } catch {
      pixKeyInput.select();
      document.execCommand('copy');
      window.getSelection()?.removeAllRanges();
    }

    copyPixBtn?.classList.add('is-copied');
    if (copyPixText) copyPixText.textContent = 'Copiado';
    if (copyResetTimer !== null) window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      copyPixBtn?.classList.remove('is-copied');
      if (copyPixText) copyPixText.textContent = 'Copiar';
      copyResetTimer = null;
    }, 2200);
  }

  copyPixBtn?.addEventListener('click', () => {
    void handleCopyPix();
  });

  pixKeyInput?.addEventListener('click', () => {
    void handleCopyPix();
  });

  // 4. Command Palette Global (Ctrl+K / ⌘K)
  setupCommandPalette();

  // 5. Polimentos Visuais Globais (Sticky Glass Navbar, Breadcrumb, Menu Exportar, Scroll Shadows)
  setupGlobalUiPolish();
}
