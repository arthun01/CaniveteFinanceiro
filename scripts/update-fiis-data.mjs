#!/usr/bin/env node
/**
 * Atualiza public/data/fiis.json com cotação de fechamento e DY 12m
 * dos principais FIIs líquidos da B3 via Yahoo Finance (zero dependências).
 *
 * Uso: npm run update:fiis
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const CATALOG_PATH = resolve(__dirname, 'fii-catalog.json');
const OUTPUT_PATH = resolve(ROOT, 'public/data/fiis.json');

const DELAY_MS = 320;
const MIN_SUCCESS_RATIO = 0.7;
const YAHOO_HOSTS = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const round4 = (n) => Math.round((n + Number.EPSILON) * 10000) / 10000;

function loadPreviousQuotes() {
  const map = new Map();
  if (!existsSync(OUTPUT_PATH)) return map;
  try {
    const raw = JSON.parse(readFileSync(OUTPUT_PATH, 'utf-8'));
    if (Array.isArray(raw?.fiis)) {
      for (const item of raw.fiis) {
        if (item?.ticker && typeof item.price === 'number' && item.price > 0) {
          map.set(String(item.ticker).toUpperCase(), item);
        }
      }
    }
  } catch {
    // Ignora cache corrompido
  }
  return map;
}

async function fetchYahooFii(ticker, hostIndex = 0, attempt = 1) {
  const host = YAHOO_HOSTS[(hostIndex + attempt - 1) % YAHOO_HOSTS.length];
  const url = `https://${host}/v8/finance/chart/${encodeURIComponent(
    ticker
  )}.SA?range=1y&interval=1mo&events=div`;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(12000),
    });

    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
      await sleep(1600 * attempt);
      return fetchYahooFii(ticker, hostIndex, attempt + 1);
    }

    if (!res.ok) {
      return { ok: false, reason: `HTTP ${res.status}` };
    }

    const payload = await res.json();
    const result = payload?.chart?.result?.[0];
    if (!result?.meta) {
      return { ok: false, reason: 'EMPTY_RESULT' };
    }

    const rawPrice =
      Number(result.meta.regularMarketPrice) ||
      Number(result.meta.chartPreviousClose) ||
      0;

    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      return { ok: false, reason: 'INVALID_PRICE' };
    }

    // Filtra proventos dos últimos 370 dias e limita aos 12 mais recentes
    const nowSec = Math.floor(Date.now() / 1000);
    const cutoffSec = nowSec - 370 * 86400;
    const rawDivs = Object.values(result.events?.dividends || {})
      .filter(
        (d) =>
          d &&
          Number.isFinite(Number(d.amount)) &&
          Number(d.amount) > 0 &&
          Number(d.date) >= cutoffSec
      )
      .sort((a, b) => Number(a.date) - Number(b.date));

    const recent12 = rawDivs.slice(-12);
    const dividends12m = recent12.reduce((acc, d) => acc + Number(d.amount), 0);
    const lastDividend = recent12.length > 0 ? Number(recent12[recent12.length - 1].amount) : 0;

    let dy12m = rawPrice > 0 ? (dividends12m / rawPrice) * 100 : 0;
    if (dy12m <= 0 || dy12m > 40) {
      return { ok: false, reason: 'INVALID_DY' };
    }

    return {
      ok: true,
      price: round2(rawPrice),
      dy12m: round2(dy12m),
      lastDividend: round4(lastDividend),
      dividends12m: round2(dividends12m),
    };
  } catch (err) {
    if (attempt < 4) {
      await sleep(1600 * attempt);
      return fetchYahooFii(ticker, hostIndex, attempt + 1);
    }
    return { ok: false, reason: err?.message || 'FETCH_ERROR' };
  }
}

async function main() {
  const catalog = JSON.parse(readFileSync(CATALOG_PATH, 'utf-8'));
  const previousMap = loadPreviousQuotes();

  const results = [];
  let liveSuccess = 0;
  let fallbackUsed = 0;
  const failures = [];

  for (let i = 0; i < catalog.length; i += 1) {
    const entry = catalog[i];
    const ticker = entry.ticker.trim().toUpperCase();
    const fetched = await fetchYahooFii(ticker, i);

    if (fetched.ok) {
      liveSuccess += 1;
      results.push({
        ticker,
        name: entry.name,
        segment: entry.segment,
        price: fetched.price,
        dy12m: fetched.dy12m,
        lastDividend: fetched.lastDividend,
        dividends12m: fetched.dividends12m,
      });
    } else {
      const prev = previousMap.get(ticker);
      if (prev) {
        fallbackUsed += 1;
        failures.push(`${ticker} (${fetched.reason} -> mantido cache)`);
        results.push({
          ...prev,
          name: entry.name,
          segment: entry.segment,
        });
      } else {
        failures.push(`${ticker} (${fetched.reason})`);
      }
    }

    if (i + 1 < catalog.length) {
      await sleep(DELAY_MS);
    }
  }

  const validFiis = results;
  const ratio = liveSuccess / catalog.length;

  console.log(
    `[update-fiis] Coleta concluída: ${liveSuccess}/${catalog.length} ao vivo, ${fallbackUsed} via cache, ${validFiis.length} válidos.`
  );

  if (failures.length > 0) {
    console.warn('[update-fiis] Avisos:', failures.join(', '));
  }

  if (ratio < MIN_SUCCESS_RATIO && previousMap.size > 0) {
    console.error(
      `[update-fiis] Taxa de sucesso (${(ratio * 100).toFixed(1)}%) abaixo do mínimo (${MIN_SUCCESS_RATIO * 100}%). Mantendo arquivo anterior intacto.`
    );
    process.exit(1);
  }

  if (validFiis.length === 0) {
    console.error('[update-fiis] Nenhum FII válido obtido. Abortando.');
    process.exit(1);
  }

  const output = {
    updatedAt: new Date().toISOString(),
    source: 'B3 / Yahoo Finance (fechamento diário)',
    count: validFiis.length,
    fiis: validFiis,
  };

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf-8');
  console.log(`[update-fiis] Salvo com sucesso em ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('[update-fiis] Erro fatal:', err);
  process.exit(1);
});
