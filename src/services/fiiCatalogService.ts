import type { FiiCatalogData, FiiMarketQuote } from '../types/fii';

const CATALOG_URL = '../data/fiis.json';

let catalogPromise: Promise<FiiCatalogData | null> | null = null;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Carrega a base estática diária de FIIs (gerada via GitHub Actions).
 * Falha silenciosamente retornando null para preservar o uso 100% manual/offline.
 */
export function loadFiiCatalog(): Promise<FiiCatalogData | null> {
  if (catalogPromise) return catalogPromise;

  catalogPromise = (async () => {
    try {
      const response = await fetch(CATALOG_URL, { cache: 'default' });
      if (!response.ok) return null;
      const data = (await response.json()) as Partial<FiiCatalogData>;
      if (!Array.isArray(data?.fiis) || data.fiis.length === 0) return null;

      const validFiis = data.fiis.filter(
        (item): item is FiiMarketQuote =>
          Boolean(item) &&
          typeof item.ticker === 'string' &&
          typeof item.price === 'number' &&
          item.price > 0 &&
          typeof item.dy12m === 'number' &&
          item.dy12m >= 0
      );

      if (validFiis.length === 0) return null;

      return {
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : '',
        source: typeof data.source === 'string' ? data.source : 'B3 (fechamento diário)',
        count: validFiis.length,
        fiis: validFiis,
      };
    } catch {
      return null;
    }
  })();

  return catalogPromise;
}

/**
 * Busca rápida por ticker, nome ou segmento com priorização por prefixo exato.
 */
export function searchFiiCatalog(
  fiis: FiiMarketQuote[],
  rawQuery: string,
  limit = 8
): FiiMarketQuote[] {
  const query = normalizeText(rawQuery);
  if (!query) {
    return fiis.slice(0, limit);
  }

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: Array<{ item: FiiMarketQuote; score: number; index: number }> = [];

  fiis.forEach((item, index) => {
    const tickerNorm = normalizeText(item.ticker);
    const nameNorm = normalizeText(item.name);
    const segmentNorm = normalizeText(item.segment);
    const haystack = `${tickerNorm} ${nameNorm} ${segmentNorm}`;

    if (!tokens.every((token) => haystack.includes(token))) {
      return;
    }

    let score = 10;
    if (tickerNorm === query) score = 100;
    else if (tickerNorm.startsWith(query)) score = 80;
    else if (tickerNorm.includes(query)) score = 60;
    else if (nameNorm.startsWith(query)) score = 45;
    else if (segmentNorm.startsWith(query)) score = 30;

    scored.push({ item, score, index });
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.slice(0, limit).map((entry) => entry.item);
}

/**
 * Encontra um FII exato pelo ticker (case-insensitive).
 */
export function findFiiByTicker(
  fiis: FiiMarketQuote[],
  rawTicker: string
): FiiMarketQuote | undefined {
  const clean = rawTicker.trim().toUpperCase();
  if (!clean) return undefined;
  return fiis.find((item) => item.ticker.toUpperCase() === clean);
}

/**
 * Formata a data ISO da base para exibição curta (ex.: "22/12").
 */
export function formatCatalogDateShort(isoDate: string): string {
  if (!isoDate) return '';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).format(parsed);
}
