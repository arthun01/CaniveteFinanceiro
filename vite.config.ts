import { resolve, relative } from 'path';
import { readFileSync, existsSync } from 'fs';
import { defineConfig, Plugin } from 'vite';
import { CALCULATOR_SEO_BLOCKS, CALCULATOR_SUMMARIES } from './src/data/seoContent';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSeoBlocksHtml(slug: string, root: string): string {
  const block = CALCULATOR_SEO_BLOCKS[slug];
  if (!block) return '';

  const faqItemsHtml = block.faqs
    .map(
      (item, idx) => `          <details class="faq-item"${idx === 0 ? ' open' : ''}>
            <summary class="faq-question">
              <span>${escapeHtml(item.question)}</span>
              <svg class="faq-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </summary>
            <div class="faq-answer">
              <p>${escapeHtml(item.answer)}</p>
            </div>
          </details>`,
    )
    .join('\n');

  const relatedCardsHtml = block.related
    .map((relSlug) => {
      const tool = CALCULATOR_SUMMARIES[relSlug];
      if (!tool) return '';
      return `          <a href="${root}/${tool.slug}/" class="related-tool-card">
            <span class="related-tool-category">${escapeHtml(tool.category)}</span>
            <h3 class="related-tool-title">${escapeHtml(tool.title)}</h3>
            <p class="related-tool-desc">${escapeHtml(tool.description)}</p>
            <span class="related-tool-cta">
              Abrir simulador
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </span>
          </a>`;
    })
    .filter(Boolean)
    .join('\n');

  return `      <!-- PERGUNTAS FREQUENTES (FAQ — SINCRONIZADO COM SCHEMA.ORG FAQPage) -->
      <section class="faq-section" aria-label="Perguntas frequentes">
        <div class="faq-header">
          <h2 class="faq-title">Perguntas Frequentes</h2>
          <p class="faq-subtitle">Dúvidas comuns sobre metodologia, regras e uso deste simulador.</p>
        </div>
        <div class="faq-list">
${faqItemsHtml}
        </div>
      </section>

      <!-- CALCULADORAS RELACIONADAS (INTERLINKING ESTÁTICO) -->
      <section class="related-tools-section" aria-label="Calculadoras relacionadas">
        <div class="related-tools-header">
          <h2 class="related-tools-title">Continue seu planejamento</h2>
          <a href="${root}/" class="related-tools-all">Ver todas as 10 ferramentas →</a>
        </div>
        <div class="related-tools-grid">
${relatedCardsHtml}
        </div>
      </section>`;
}

function renderFaqJsonLd(slug: string): string {
  const block = CALCULATOR_SEO_BLOCKS[slug];
  if (!block || block.faqs.length === 0) return '';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: block.faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  const json = JSON.stringify(schema, null, 2).replace(/</g, '\\u003c');
  return `    <!-- Schema.org FAQPage (sincronizado com o FAQ visível da página) -->
    <script type="application/ld+json">
${json}
    </script>`;
}

/**
 * Plugin Vite para Injeção de Partials HTML (Navbar, Footer, Blocos SEO)
 * Permite que cada página use <include-navbar />, <include-footer /> e <include-seo-blocks />
 * resolvendo caminhos relativos ({{root}}), página ativa e Schema.org FAQPage em build-time.
 */
function htmlPartialsPlugin(): Plugin {
  const partialsDir = resolve(__dirname, 'src/partials');

  return {
    name: 'vite-plugin-html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html: string, ctx: { path: string; filename?: string }) {
        const rawPath = ctx.path || (ctx.filename ? relative(__dirname, ctx.filename) : '/index.html');
        const normalized = rawPath.replace(/\\/g, '/').replace(/^\//, '');
        const segments = normalized.split('/').filter(Boolean);
        const depth = segments.length > 1 ? segments.length - 1 : 0;
        const root = depth === 0 ? '.' : Array(depth).fill('..').join('/');

        // Detecta a página ativa para aplicar a classe 'active' no link correto
        let activePage = 'home';
        if (normalized.includes('juros-compostos')) activePage = 'juros-compostos';
        else if (normalized.includes('reserva-emergencia')) activePage = 'reserva-emergencia';
        else if (normalized.includes('imposto-de-renda')) activePage = 'imposto-de-renda';
        else if (normalized.includes('fundos-imobiliarios')) activePage = 'fundos-imobiliarios';
        else if (normalized.includes('financiamento')) activePage = 'financiamento';
        else if (normalized.includes('margem-de-lucro')) activePage = 'margem-de-lucro';
        else if (normalized.includes('regra-50-30-20')) activePage = 'regra-50-30-20';
        else if (normalized.includes('independencia-financeira')) activePage = 'independencia-financeira';
        else if (normalized.includes('clt-vs-pj')) activePage = 'clt-vs-pj';
        else if (normalized.includes('renda-fixa')) activePage = 'renda-fixa';
        else if (normalized.includes('privacidade')) activePage = 'privacidade';
        else if (normalized.includes('termos')) activePage = 'termos';

        function loadPartial(name: string): string {
          if (name === 'seo-blocks') {
            return renderSeoBlocksHtml(activePage, root);
          }

          const file = resolve(partialsDir, `${name}.html`);
          if (!existsSync(file)) return `<!-- [Partial não encontrada: ${name}] -->`;
          let content = readFileSync(file, 'utf-8');

          // Substitui {{root}} pelo prefixo relativo adequado (ex: '.' para root ou '..' para subpastas)
          content = content.replace(/\{\{root\}\}/g, root);

          // Marca o item ativo
          content = content.replace(new RegExp(`\\{\\{active-${activePage}\\}\\}`, 'g'), 'active');
          content = content.replace(/\{\{active-[^}]+\}\}/g, '');

          return content;
        }

        const hasSeoBlocks = /<include-seo-blocks\s*\/?>/.test(html);

        // Suporta <include-navbar />, <include-footer />, <include-seo-blocks /> ou <!-- @include ... -->
        let transformed = html
          .replace(/<include-([a-zA-Z0-9_-]+)\s*\/?>/g, (_, name) => loadPartial(name))
          .replace(/<!--\s*@include\s+([a-zA-Z0-9_-]+)\s*-->/g, (_, name) => loadPartial(name));

        // Injeta o JSON-LD FAQPage no <head> sincronizado com o FAQ visível da página
        if (hasSeoBlocks) {
          const faqJsonLd = renderFaqJsonLd(activePage);
          if (faqJsonLd) {
            transformed = transformed.replace('</head>', `${faqJsonLd}\n  </head>`);
          }
        }

        return transformed;
      },
    },
    handleHotUpdate({ file, server }: any) {
      if (file.includes('src/partials') || file.includes('src/data/seoContent.ts')) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig({
  // Garante caminhos relativos para funcionar no GitHub Pages (ex: ./assets/...)
  base: './',
  plugins: [htmlPartialsPlugin()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        jurosCompostos: resolve(__dirname, 'juros-compostos/index.html'),
        reservaEmergencia: resolve(__dirname, 'reserva-emergencia/index.html'),
        impostoRenda: resolve(__dirname, 'imposto-de-renda/index.html'),
        fundosImobiliarios: resolve(__dirname, 'fundos-imobiliarios/index.html'),
        financiamento: resolve(__dirname, 'financiamento/index.html'),
        margemDeLucro: resolve(__dirname, 'margem-de-lucro/index.html'),
        regra503020: resolve(__dirname, 'regra-50-30-20/index.html'),
        independenciaFinanceira: resolve(__dirname, 'independencia-financeira/index.html'),
        cltVsPj: resolve(__dirname, 'clt-vs-pj/index.html'),
        rendaFixa: resolve(__dirname, 'renda-fixa/index.html'),
        privacidade: resolve(__dirname, 'privacidade/index.html'),
        termos: resolve(__dirname, 'termos/index.html'),
      },
    },
  },
});
