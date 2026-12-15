import { PORTAL_TOOLS, type PortalTool } from '../data/portalTools';
import { toggleTheme, type Theme } from './navbar';

interface CommandItem {
  id: string;
  group: 'calculadoras' | 'acoes';
  title: string;
  subtitle: string;
  badge?: string;
  isCurrent?: boolean;
  iconSvg: string;
  searchText: string;
  titleNorm: string;
  run: () => void;
}

const TOOL_ICONS: Record<string, string> = {
  home: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`,
  'juros-compostos': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>`,
  'reserva-emergencia': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
  'imposto-de-renda': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line><line x1="7" y1="15" x2="7.01" y2="15"></line><line x1="11" y1="15" x2="13" y2="15"></line></svg>`,
  'fundos-imobiliarios': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="6" x2="9" y2="6.01"></line><line x1="15" y1="6" x2="15" y2="6.01"></line><line x1="9" y1="10" x2="9" y2="10.01"></line><line x1="15" y1="10" x2="15" y2="10.01"></line><line x1="9" y1="14" x2="9" y2="14.01"></line><line x1="15" y1="14" x2="15" y2="14.01"></line></svg>`,
  financiamento: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"></path><path d="M3 10h18"></path><path d="M5 6l7-3 7 3"></path><path d="M4 10v11"></path><path d="M20 10v11"></path><path d="M8 14v4"></path><path d="M12 14v4"></path><path d="M16 14v4"></path></svg>`,
  'margem-de-lucro': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"></line><circle cx="6.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle></svg>`,
  'regra-50-30-20': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>`,
  'independencia-financeira': `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>`,
};

const ACTION_ICONS = {
  pdf: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
  image: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
  compare: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"></path></svg>`,
  share: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>`,
  clear: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
  themeDark: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
  themeLight: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
  donate: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
  legal: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>`,
  github: `<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>`,
};

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function getRootPrefix(): string {
  const nav = document.querySelector<HTMLElement>('nav.navbar');
  const dataRoot = nav?.dataset.root;
  if (dataRoot) return dataRoot;

  // Fallback: extrai do link do logo (<a href="../" class="logo">)
  const logoHref = document.querySelector<HTMLAnchorElement>('a.logo')?.getAttribute('href');
  if (logoHref) {
    return logoHref.replace(/\/$/, '') || '.';
  }
  return '.';
}

function getActivePageId(): string {
  const activeNav = document.querySelector<HTMLElement>('.mobile-nav-link.active[data-nav]');
  return activeNav?.dataset.nav || 'home';
}

function resolveToolHref(tool: PortalTool, rootPrefix: string): string {
  const cleanPath = tool.href.replace(/^\.\//, '');
  return `${rootPrefix}/${cleanPath}`;
}

function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
}

let initialized = false;

export function setupCommandPalette(): void {
  if (initialized) return;
  initialized = true;

  // Atualiza dica de atalho no botão da navbar (⌘K no Mac, Ctrl K no Windows/Linux)
  const triggerBtn = document.getElementById('open-cmd-palette-btn') as HTMLButtonElement | null;
  const triggerKbd = document.getElementById('cmd-trigger-kbd');
  if (triggerKbd) {
    triggerKbd.textContent = isMacPlatform() ? '⌘K' : 'Ctrl K';
  }

  // Cria o modal da Command Palette uma única vez no <body>
  const backdrop = document.createElement('div');
  backdrop.id = 'cmd-palette-backdrop';
  backdrop.className = 'cmd-palette-backdrop';
  backdrop.hidden = true;
  backdrop.innerHTML = `
    <div
      class="cmd-palette-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida e comandos"
    >
      <div class="cmd-palette-header">
        <span class="cmd-palette-search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </span>
        <input
          type="text"
          id="cmd-palette-input"
          class="cmd-palette-input"
          placeholder="Buscar calculadora ou ação rápida..."
          autocomplete="off"
          spellcheck="false"
          aria-label="Buscar calculadora ou ação rápida"
          aria-autocomplete="list"
          aria-controls="cmd-palette-list"
        />
        <button type="button" class="cmd-palette-esc-btn" id="cmd-palette-close" aria-label="Fechar busca rápida">
          <kbd>ESC</kbd>
        </button>
      </div>

      <div id="cmd-palette-list" class="cmd-palette-list" role="listbox" aria-label="Resultados"></div>

      <div class="cmd-palette-footer">
        <div class="cmd-palette-hints" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
          <span><kbd>↵</kbd> executar</span>
          <span><kbd>esc</kbd> fechar</span>
        </div>
        <span class="cmd-palette-count" id="cmd-palette-count"></span>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const inputEl = backdrop.querySelector<HTMLInputElement>('#cmd-palette-input')!;
  const listEl = backdrop.querySelector<HTMLElement>('#cmd-palette-list')!;
  const closeBtn = backdrop.querySelector<HTMLButtonElement>('#cmd-palette-close')!;
  const countEl = backdrop.querySelector<HTMLElement>('#cmd-palette-count')!;

  let isOpen = false;
  let activeIndex = 0;
  let filteredItems: CommandItem[] = [];
  let lastFocusedEl: HTMLElement | null = null;

  function buildAllItems(): CommandItem[] {
    const rootPrefix = getRootPrefix();
    const activePage = getActivePageId();
    const items: CommandItem[] = [];

    // 1. Calculadoras (reaproveita PORTAL_TOOLS)
    if (activePage !== 'home') {
      const homeTitle = 'Início — Portal de Ferramentas';
      const homeSub = 'Voltar para o hub com todas as calculadoras';
      items.push({
        id: 'nav-home',
        group: 'calculadoras',
        title: homeTitle,
        subtitle: homeSub,
        badge: 'Hub',
        iconSvg: TOOL_ICONS.home,
        titleNorm: normalizeText(homeTitle),
        searchText: normalizeText(`${homeTitle} ${homeSub} home inicio portal hub menu principal voltar`),
        run: () => {
          window.location.href = `${rootPrefix}/`;
        },
      });
    }

    PORTAL_TOOLS.forEach((tool) => {
      const isCurrent = tool.id === activePage;
      items.push({
        id: `tool-${tool.id}`,
        group: 'calculadoras',
        title: tool.shortTitle,
        subtitle: tool.tagline,
        badge: isCurrent ? 'Atual' : tool.categoryLabel,
        isCurrent,
        iconSvg: TOOL_ICONS[tool.id] || TOOL_ICONS['juros-compostos'],
        titleNorm: normalizeText(`${tool.shortTitle} ${tool.title}`),
        searchText: normalizeText(
          `${tool.shortTitle} ${tool.title} ${tool.tagline} ${tool.categoryLabel} ${tool.keywords.join(' ')}`
        ),
        run: () => {
          if (isCurrent) {
            closePalette();
            return;
          }
          window.location.href = resolveToolHref(tool, rootPrefix);
        },
      });
    });

    // 2. Ações Rápidas Contextuais
    const exportPdfBtn = document.getElementById('btn-export-pdf') as HTMLButtonElement | null;
    if (exportPdfBtn) {
      const title = 'Exportar Relatório em PDF (A4)';
      const subtitle = 'Gerar documento executivo pronto para impressão ou salvar em PDF';
      items.push({
        id: 'action-export-pdf',
        group: 'acoes',
        title,
        subtitle,
        badge: 'Ação',
        iconSvg: ACTION_ICONS.pdf,
        titleNorm: normalizeText(title),
        searchText: normalizeText(`${title} ${subtitle} imprimir print relatorio baixar salvar documento`),
        run: () => {
          closePalette();
          window.setTimeout(() => exportPdfBtn.click(), 60);
        },
      });
    }

    const shareCardBtn = document.getElementById('btn-share-card') as HTMLButtonElement | null;
    if (shareCardBtn) {
      const title = 'Baixar Imagem Resumo (WhatsApp / Stories)';
      const subtitle = 'Gerar cartão visual em PNG 1:1 ou 9:16 direto no navegador';
      items.push({
        id: 'action-share-card',
        group: 'acoes',
        title,
        subtitle,
        badge: 'PNG',
        iconSvg: ACTION_ICONS.image,
        titleNorm: normalizeText(title),
        searchText: normalizeText(
          `${title} ${subtitle} imagem card cartao png whatsapp stories instagram status foto baixar resumo`
        ),
        run: () => {
          closePalette();
          window.setTimeout(() => shareCardBtn.click(), 50);
        },
      });
    }

    const pinScenarioBtn = document.getElementById('btn-pin-scenario') as HTMLButtonElement | null;
    const clearScenarioBtn = document.getElementById('btn-clear-scenario') as HTMLButtonElement | null;
    if (pinScenarioBtn && !pinScenarioBtn.hidden) {
      const title = 'Fixar Cenário A para Comparação';
      const subtitle = 'Congelar os resultados atuais e comparar deltas ao vivo no Cenário B';
      items.push({
        id: 'action-pin-scenario',
        group: 'acoes',
        title,
        subtitle,
        badge: 'A vs. B',
        iconSvg: ACTION_ICONS.compare,
        titleNorm: normalizeText(title),
        searchText: normalizeText(
          `${title} ${subtitle} comparar cenario a b fixar delta diferenca referencia`
        ),
        run: () => {
          closePalette();
          pinScenarioBtn.click();
        },
      });
    } else if (clearScenarioBtn && !clearScenarioBtn.hidden) {
      const title = 'Encerrar Comparação Cenário A vs. B';
      const subtitle = 'Desfixar o Cenário A e ocultar os badges de diferença';
      items.push({
        id: 'action-clear-scenario',
        group: 'acoes',
        title,
        subtitle,
        badge: 'A vs. B',
        iconSvg: ACTION_ICONS.compare,
        titleNorm: normalizeText(title),
        searchText: normalizeText(
          `${title} ${subtitle} comparar cenario a b encerrar limpar desfixar`
        ),
        run: () => {
          closePalette();
          clearScenarioBtn.click();
        },
      });
    }

    const shareBtn = document.getElementById('btn-share-link') as HTMLButtonElement | null;
    if (shareBtn) {
      const title = 'Compartilhar Link da Simulação';
      const subtitle = 'Copiar URL preenchida com os parâmetros atuais';
      items.push({
        id: 'action-share-link',
        group: 'acoes',
        title,
        subtitle,
        badge: 'Ação',
        iconSvg: ACTION_ICONS.share,
        titleNorm: normalizeText(title),
        searchText: normalizeText(`${title} ${subtitle} copiar url link whatsapp enviar simulacao`),
        run: () => {
          closePalette();
          window.setTimeout(() => shareBtn.click(), 40);
        },
      });
    }

    const clearBtn = document.getElementById('btn-clear') as HTMLButtonElement | null;
    if (clearBtn) {
      const title = 'Limpar / Resetar Campos';
      const subtitle = 'Zerar a simulação atual e começar do zero';
      items.push({
        id: 'action-clear',
        group: 'acoes',
        title,
        subtitle,
        badge: 'Ação',
        iconSvg: ACTION_ICONS.clear,
        titleNorm: normalizeText(title),
        searchText: normalizeText(`${title} ${subtitle} zerar apagar reiniciar formulario`),
        run: () => {
          closePalette();
          clearBtn.click();
        },
      });
    }

    // Alternar Tema (sempre disponível)
    const currentTheme = (document.documentElement.getAttribute('data-theme') as Theme) || 'light';
    const nextThemeLabel = currentTheme === 'dark' ? 'Ativar Modo Claro' : 'Ativar Modo Escuro';
    items.push({
      id: 'action-toggle-theme',
      group: 'acoes',
      title: nextThemeLabel,
      subtitle: 'Alternar aparência entre tema claro e escuro com transição fluida',
      badge: 'Tema',
      iconSvg: currentTheme === 'dark' ? ACTION_ICONS.themeLight : ACTION_ICONS.themeDark,
      titleNorm: normalizeText(nextThemeLabel),
      searchText: normalizeText(
        `${nextThemeLabel} tema dark light modo escuro claro aparencia lua sol cor`
      ),
      run: () => {
        const themeBtn = document.querySelector('.navbar .theme-toggle-btn');
        closePalette();
        toggleTheme(themeBtn);
      },
    });

    // Apoiar o Projeto (sempre disponível se existir botão/modal)
    const openDonateBtn = document.getElementById('open-donate-btn') as HTMLButtonElement | null;
    if (openDonateBtn) {
      const title = 'Apoiar o Projeto (Pix)';
      const subtitle = 'Contribuir para manter o CaniveteFinanceiro gratuito e sem anúncios';
      items.push({
        id: 'action-donate',
        group: 'acoes',
        title,
        subtitle,
        badge: 'Comunidade',
        iconSvg: ACTION_ICONS.donate,
        titleNorm: normalizeText(title),
        searchText: normalizeText(`${title} ${subtitle} doar doacao cafe pix patrocinar ajudar`),
        run: () => {
          closePalette();
          openDonateBtn.click();
        },
      });
    }

    // Repositório GitHub
    items.push({
      id: 'action-github',
      group: 'acoes',
      title: 'Ver Código-Fonte no GitHub',
      subtitle: 'Abrir repositório aberto do CaniveteFinanceiro em nova aba',
      badge: 'Open Source',
      iconSvg: ACTION_ICONS.github,
      titleNorm: normalizeText('Ver Codigo-Fonte no GitHub'),
      searchText: normalizeText('github codigo fonte open source repositorio git'),
      run: () => {
        closePalette();
        window.open('https://github.com/arthun01/CaniveteFinanceiro', '_blank', 'noopener,noreferrer');
      },
    });

    // Documentos Institucionais (Privacidade & Termos)
    items.push({
      id: 'action-privacy',
      group: 'acoes',
      title: 'Política de Privacidade',
      subtitle: 'Processamento 100% local no navegador e zero coleta de dados',
      badge: 'Legal',
      iconSvg: ACTION_ICONS.legal,
      titleNorm: normalizeText('Politica de Privacidade'),
      searchText: normalizeText('privacidade politica dados lgpd cookies localstorage legal'),
      run: () => {
        window.location.href = `${rootPrefix}/privacidade/`;
      },
    });

    items.push({
      id: 'action-terms',
      group: 'acoes',
      title: 'Termos de Uso',
      subtitle: 'Caráter educacional das simulações e condições gerais',
      badge: 'Legal',
      iconSvg: ACTION_ICONS.legal,
      titleNorm: normalizeText('Termos de Uso'),
      searchText: normalizeText('termos de uso condicoes legal aviso responsabilidade'),
      run: () => {
        window.location.href = `${rootPrefix}/termos/`;
      },
    });

    return items;
  }

  function filterAndRank(items: CommandItem[], rawQuery: string): CommandItem[] {
    const query = normalizeText(rawQuery);
    if (!query) return items;

    const terms = query.split(/\s+/).filter(Boolean);
    const matched = items.filter((item) =>
      terms.every((term) => item.searchText.includes(term))
    );

    // Prioriza correspondência no início do título ou no título completo
    return matched.sort((a, b) => {
      const aPrefix = a.titleNorm.startsWith(query) ? 2 : a.titleNorm.includes(query) ? 1 : 0;
      const bPrefix = b.titleNorm.startsWith(query) ? 2 : b.titleNorm.includes(query) ? 1 : 0;
      return bPrefix - aPrefix;
    });
  }

  function renderList(): void {
    const allItems = buildAllItems();
    filteredItems = filterAndRank(allItems, inputEl.value);

    if (activeIndex >= filteredItems.length) {
      activeIndex = 0;
    }

    if (filteredItems.length === 0) {
      listEl.innerHTML = `
        <div class="cmd-palette-empty">
          <p class="cmd-palette-empty-title">Nenhum resultado para "${escapeHtml(inputEl.value.trim())}"</p>
          <p class="cmd-palette-empty-sub">Tente buscar por "juros", "fii", "irrf", "pdf", "tema" ou "pix".</p>
        </div>
      `;
      countEl.textContent = '0 resultados';
      return;
    }

    const calcs = filteredItems.filter((i) => i.group === 'calculadoras');
    const actions = filteredItems.filter((i) => i.group === 'acoes');

    // Quando o usuário digita uma busca e o melhor match é uma Ação (ex: "pdf", "tema", "pix"),
    // exibe o grupo "Ações Rápidas" primeiro para que Enter dispare imediatamente a ação esperada.
    const hasQuery = inputEl.value.trim().length > 0;
    const actionsFirst = hasQuery && filteredItems[0]?.group === 'acoes';

    const groups: Array<{ label: string; items: CommandItem[] }> = actionsFirst
      ? [
          { label: 'Ações Rápidas', items: actions },
          { label: 'Calculadoras', items: calcs },
        ]
      : [
          { label: 'Calculadoras', items: calcs },
          { label: 'Ações Rápidas', items: actions },
        ];

    // Mapeia índice linear consistente para navegação ↑/↓
    filteredItems = groups.flatMap((g) => g.items);

    let html = '';
    let globalIdx = 0;

    groups.forEach((group) => {
      if (group.items.length === 0) return;
      html += `<div class="cmd-palette-group-label">${group.label}</div>`;
      group.items.forEach((item) => {
        html += renderItemRow(item, globalIdx, globalIdx === activeIndex);
        globalIdx++;
      });
    });

    listEl.innerHTML = html;
    countEl.textContent =
      filteredItems.length === 1 ? '1 opção' : `${filteredItems.length} opções`;

    const activeRow = listEl.querySelector<HTMLElement>('.cmd-palette-item.is-active');
    if (activeRow) {
      inputEl.setAttribute('aria-activedescendant', activeRow.id);
    } else {
      inputEl.removeAttribute('aria-activedescendant');
    }
  }

  function renderItemRow(item: CommandItem, idx: number, isActive: boolean): string {
    const badgeClass = item.isCurrent ? 'cmd-item-badge is-current' : 'cmd-item-badge';
    return `
      <button
        type="button"
        id="cmd-opt-${idx}"
        class="cmd-palette-item${isActive ? ' is-active' : ''}"
        role="option"
        aria-selected="${isActive ? 'true' : 'false'}"
        data-cmd-idx="${idx}"
      >
        <span class="cmd-item-icon" aria-hidden="true">${item.iconSvg}</span>
        <span class="cmd-item-body">
          <span class="cmd-item-title">${escapeHtml(item.title)}</span>
          <span class="cmd-item-sub">${escapeHtml(item.subtitle)}</span>
        </span>
        ${item.badge ? `<span class="${badgeClass}">${escapeHtml(item.badge)}</span>` : ''}
        <span class="cmd-item-enter" aria-hidden="true">↵</span>
      </button>
    `;
  }

  function setActiveIndex(nextIdx: number, scrollIntoView = true): void {
    if (filteredItems.length === 0) return;
    const len = filteredItems.length;
    activeIndex = ((nextIdx % len) + len) % len;

    const rows = listEl.querySelectorAll<HTMLElement>('.cmd-palette-item');
    rows.forEach((row, idx) => {
      const selected = idx === activeIndex;
      row.classList.toggle('is-active', selected);
      row.setAttribute('aria-selected', selected ? 'true' : 'false');
      if (selected) {
        inputEl.setAttribute('aria-activedescendant', row.id);
        if (scrollIntoView) {
          row.scrollIntoView({ block: 'nearest' });
        }
      }
    });
  }

  function openPalette(): void {
    if (isOpen) return;
    isOpen = true;
    lastFocusedEl = document.activeElement as HTMLElement | null;

    // Fecha menu mobile se estiver aberto
    document.getElementById('mobile-menu')?.classList.remove('open');
    document.getElementById('mobile-menu-backdrop')?.classList.remove('open');

    inputEl.value = '';
    activeIndex = 0;
    renderList();

    backdrop.hidden = false;
    // Garante transição suave após remover hidden
    window.requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
    });
    document.body.style.overflow = 'hidden';

    window.setTimeout(() => {
      inputEl.focus();
    }, 20);
  }

  function closePalette(restoreFocus = true): void {
    if (!isOpen) return;
    isOpen = false;
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const finishHide = () => {
      if (!isOpen) {
        backdrop.hidden = true;
      }
    };

    if (prefersReduced) {
      finishHide();
    } else {
      window.setTimeout(finishHide, 160);
    }

    if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function executeIndex(idx: number): void {
    const item = filteredItems[idx];
    if (!item) return;
    item.run();
  }

  // Eventos do botão da navbar
  triggerBtn?.addEventListener('click', () => {
    openPalette();
  });

  // Eventos internos do modal
  closeBtn.addEventListener('click', () => closePalette());

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      closePalette();
    }
  });

  inputEl.addEventListener('input', () => {
    activeIndex = 0;
    renderList();
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(activeIndex + 1, true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(activeIndex - 1, true);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeIndex(activeIndex);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    }
  });

  listEl.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('.cmd-palette-item');
    if (!btn) return;
    const idx = Number(btn.dataset.cmdIdx);
    if (Number.isFinite(idx)) {
      executeIndex(idx);
    }
  });

  listEl.addEventListener('mousemove', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('.cmd-palette-item');
    if (!btn) return;
    const idx = Number(btn.dataset.cmdIdx);
    if (Number.isFinite(idx) && idx !== activeIndex) {
      setActiveIndex(idx, false);
    }
  });

  // Atalho Global Ctrl+K / ⌘K e Escape
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) {
        closePalette();
      } else {
        openPalette();
      }
      return;
    }

    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      closePalette();
    }
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
