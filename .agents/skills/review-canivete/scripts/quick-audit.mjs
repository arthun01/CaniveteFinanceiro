#!/usr/bin/env node
/**
 * Auditoria estática rápida para code review do CaniveteFinanceiro.
 * Zero dependências externas (Node.js 18+).
 *
 * Uso: node .agents/skills/review-canivete/scripts/quick-audit.mjs
 */

import { readdirSync, readFileSync, existsSync, statSync } from 'fs';
import { join, relative, resolve } from 'path';

const ROOT = resolve(process.cwd());
const LEGAL_SLUGS = new Set(['privacidade', 'termos']);

const errors = [];
const warnings = [];

function walk(dir, extFilter, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(entry)) continue;
      walk(full, extFilter, acc);
    } else if (!extFilter || extFilter.test(entry)) {
      acc.push(full);
    }
  }
  return acc;
}

function rel(p) {
  return relative(ROOT, p).replace(/\\/g, '/');
}

// 1. Descobrir todas as subpáginas (<slug>/index.html)
const pageSlugs = readdirSync(ROOT)
  .filter((name) => {
    if (['node_modules', 'dist', 'public', 'src', 'scripts', 'ai-sdd'].includes(name) || name.startsWith('.')) {
      return false;
    }
    const full = join(ROOT, name);
    return statSync(full).isDirectory() && existsSync(join(full, 'index.html'));
  })
  .sort();

const calcSlugs = pageSlugs.filter((s) => !LEGAL_SLUGS.has(s));

// 2. Auditar TypeScript em src/
const tsFiles = walk(join(ROOT, 'src'), /\.ts$/);
for (const file of tsFiles) {
  const content = readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  const fileRel = rel(file);

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*')) return;

    // Proibido usar `any` explícito
    if (/(:\s*any\b|\bas\s+any\b|<any>|\bArray<any>)/.test(line)) {
      errors.push(`[TS Strict] ${fileRel}:${idx + 1} — Uso de 'any' detectado.`);
    }

    // parseFloat direto em .value (ignora inputs nativos de range/slider)
    if (/parseFloat\s*\([^)]*\.value\b/.test(line) && !/parseFloat\s*\(\s*\w*(slider|range)\w*\.value\b/i.test(line)) {
      warnings.push(`[Máscara] ${fileRel}:${idx + 1} — 'parseFloat(*.value)' detectado; verifique se deveria usar parseCurrencyInput/parsePercentageInput.`);
    }

    // Fetch externo hardcoded em código client-side
    if (/fetch\s*\(\s*['"`]https?:\/\//.test(line)) {
      warnings.push(`[Privacidade] ${fileRel}:${idx + 1} — Chamada fetch externa detectada em src/ (verificar política client-side/zero-backend).`);
    }
  });

  // Pureza dos motores matemáticos (*Calculator.ts)
  if (fileRel.startsWith('src/services/') && fileRel.endsWith('Calculator.ts')) {
    if (/\b(document|window|localStorage|sessionStorage)\b/.test(content)) {
      errors.push(`[Motor Puro] ${fileRel} — Acesso a DOM/browser API detectado em serviço matemático puro.`);
    }
  }

  // Regras do Chart.js
  if (fileRel.startsWith('src/charts/')) {
    if (/from\s+['"]chart\.js\/auto['"]/.test(content)) {
      errors.push(`[Chart.js] ${fileRel} — Import 'chart.js/auto' proibido; use Chart.register(...) para tree-shaking.`);
    }
    if (/new\s+Chart\s*\(/.test(content) && !/\.destroy\s*\(/.test(content)) {
      errors.push(`[Chart.js] ${fileRel} — 'new Chart(...)' sem chamada '.destroy()' correspondente.`);
    }
    if (!/renderChartsForPrint/.test(content)) {
      warnings.push(`[Chart.js] ${fileRel} — Método 'renderChartsForPrint' não encontrado (necessário para PDF A4 claro).`);
    }
  }
}

// 3. Auditar Partials e SEO básico nas páginas HTML
for (const slug of pageSlugs) {
  const htmlPath = join(ROOT, slug, 'index.html');
  const html = readFileSync(htmlPath, 'utf-8');
  const fileRel = rel(htmlPath);

  if (!/<include-navbar\s*\/?>/.test(html)) {
    errors.push(`[Partials] ${fileRel} — Falta '<include-navbar />'.`);
  }
  if (!/<include-footer\s*\/?>/.test(html)) {
    errors.push(`[Partials] ${fileRel} — Falta '<include-footer />'.`);
  }
  if (!/<link\s+[^>]*rel=["']canonical["']/.test(html)) {
    warnings.push(`[SEO] ${fileRel} — Falta '<link rel="canonical">'.`);
  }
}

// 4. Auditar sincronia dos 5 pontos de registro MPA
const viteCfg = readFileSync(join(ROOT, 'vite.config.ts'), 'utf-8');
const navbarHtml = readFileSync(join(ROOT, 'src/partials/navbar.html'), 'utf-8');
const portalTools = readFileSync(join(ROOT, 'src/data/portalTools.ts'), 'utf-8');
const homeHtml = readFileSync(join(ROOT, 'index.html'), 'utf-8');
const sitemapXml = existsSync(join(ROOT, 'public/sitemap.xml'))
  ? readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf-8')
  : '';

for (const slug of pageSlugs) {
  if (!viteCfg.includes(`${slug}/index.html`)) {
    errors.push(`[MPA] vite.config.ts — Página '${slug}/index.html' não registrada em build.rollupOptions.input.`);
  }
  if (!viteCfg.includes(`'${slug}'`) && !viteCfg.includes(`"${slug}"`)) {
    errors.push(`[MPA] vite.config.ts — Detecção 'activePage' ausente para '${slug}'.`);
  }
  if (sitemapXml && !sitemapXml.includes(`/${slug}/`)) {
    warnings.push(`[SEO] public/sitemap.xml — Rota '/${slug}/' não encontrada.`);
  }
}

for (const slug of calcSlugs) {
  if (!navbarHtml.includes(`{{active-${slug}}}`)) {
    errors.push(`[MPA] src/partials/navbar.html — Link/placeholder '{{active-${slug}}}' ausente.`);
  }
  if (!portalTools.includes(`id: '${slug}'`) && !portalTools.includes(`id: "${slug}"`)) {
    errors.push(`[Portal] src/data/portalTools.ts — Calculadora '${slug}' ausente em PORTAL_TOOLS.`);
  }
  if (!homeHtml.includes(`data-tool-id="${slug}"`)) {
    errors.push(`[Portal/SEO] index.html — Card estático 'data-tool-id="${slug}"' ausente em #bento-grid.`);
  }
}

// 5. Resumo final
console.log(`=== CaniveteFinanceiro Quick Audit ===`);
console.log(`Páginas detectadas: ${pageSlugs.length} (${calcSlugs.length} calculadoras + ${pageSlugs.length - calcSlugs.length} institucionais)`);
console.log(`Arquivos TS analisados: ${tsFiles.length}`);

if (errors.length === 0 && warnings.length === 0) {
  console.log('\n[OK] Nenhum erro ou alerta estrutural encontrado.');
  process.exit(0);
}

if (errors.length > 0) {
  console.log(`\n[ERROS CRÍTICOS: ${errors.length}]`);
  for (const e of errors) console.log(`  - ${e}`);
}

if (warnings.length > 0) {
  console.log(`\n[ALERTAS PARA REVISÃO: ${warnings.length}]`);
  for (const w of warnings) console.log(`  - ${w}`);
}

process.exit(errors.length > 0 ? 1 : 0);
