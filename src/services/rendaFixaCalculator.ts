import type {
  FixedIncomeAssetResult,
  RendaFixaEquivalenceRow,
  RendaFixaInput,
  RendaFixaResult,
  RendaFixaTermUnit,
  RendaFixaTimelinePoint,
} from '../types/rendaFixa';
import { round2 } from '../utils/formatters';

/**
 * Tabela regressiva oficial de IOF sobre rendimentos para resgates em menos de 30 dias
 * (Decreto nº 6.306/2007 — índice 1 = 1 dia até índice 29 = 29 dias)
 */
const TABELA_IOF_PERCENT: readonly number[] = [
  100, 96, 93, 90, 86, 83, 80, 76, 73, 70,
  66, 63, 60, 56, 53, 50, 46, 43, 40, 36,
  33, 30, 26, 23, 20, 16, 13, 10, 6, 3,
];

/**
 * Limite de isenção e alíquota oficial de custódia B3 para Tesouro Selic
 */
export const TESOURO_SELIC_B3_EXEMPTION = 10_000;
export const TESOURO_SELIC_B3_ANNUAL_RATE = 0.002;

/**
 * Carência regulatória mínima para LCI/LCA (Resolução CMN 5.119/2024: 9 meses / 270 dias)
 */
export const LCI_LCA_MIN_LOCKUP_DAYS = 270;

const EQUIVALENCE_BRACKETS: readonly { label: string; days: number }[] = [
  { label: 'Até 180 dias (6m)', days: 180 },
  { label: '181 a 360 dias (12m)', days: 360 },
  { label: '361 a 720 dias (18m)', days: 540 },
  { label: 'Acima de 720 dias (2 anos)', days: 730 },
  { label: 'Longo Prazo (5 anos)', days: 1825 },
];

/**
 * Converte prazo em dias corridos mantendo 12 meses === 365 dias === 1 ano
 */
export function convertTermToDays(termValue: number, termUnit: RendaFixaTermUnit): number {
  const safeVal = Math.max(0, termValue || 0);
  if (safeVal <= 0) return 0;

  let rawDays: number;
  switch (termUnit) {
    case 'days':
      rawDays = Math.floor(safeVal);
      break;
    case 'months':
      rawDays = Math.round(safeVal * (365 / 12));
      break;
    case 'years':
      rawDays = Math.round(safeVal * 365);
      break;
  }

  return Math.max(1, Math.min(36_500, rawDays));
}

/**
 * Retorna a alíquota oficial de IOF (%) para resgates abaixo de 30 dias corridos
 */
export function getIofRatePct(days: number): number {
  const d = Math.floor(days);
  if (d <= 0 || d >= 30) return 0;
  return TABELA_IOF_PERCENT[d] ?? 0;
}

/**
 * Retorna a alíquota oficial de IR (%) pela tabela regressiva de Renda Fixa (Lei 11.033/2004)
 */
export function getIrRatePct(days: number): { ratePct: number; label: string } {
  if (days <= 180) return { ratePct: 22.5, label: 'Até 180 dias (22,5%)' };
  if (days <= 360) return { ratePct: 20.0, label: '181 a 360 dias (20,0%)' };
  if (days <= 720) return { ratePct: 17.5, label: '361 a 720 dias (17,5%)' };
  return { ratePct: 15.0, label: 'Acima de 720 dias (15,0%)' };
}

function computeAssetForDays(
  id: 'cdb' | 'lci' | 'tesouroSelic',
  principal: number,
  days: number,
  grossAnnualRateRatio: number,
  taxExempt: boolean,
  applyB3Custody: boolean
): FixedIncomeAssetResult {
  const nameMap = {
    cdb: { name: 'CDB / RDB', shortName: 'CDB' },
    lci: { name: 'LCI / LCA (Isento)', shortName: 'LCI/LCA' },
    tesouroSelic: { name: 'Tesouro Selic', shortName: 'Tesouro Selic' },
  };
  const meta = nameMap[id];

  if (principal <= 0 || days <= 0) {
    return {
      id,
      name: meta.name,
      shortName: meta.shortName,
      taxExempt,
      grossAnnualRatePct: round2(grossAnnualRateRatio * 100),
      grossFinal: 0,
      grossProfit: 0,
      iofRatePct: 0,
      iofAmount: 0,
      irRatePct: 0,
      irAmount: 0,
      custodyFee: 0,
      totalTaxesAndFees: 0,
      netProfit: 0,
      netFinal: 0,
      netReturnPeriodPct: 0,
      netAnnualRatePct: 0,
    };
  }

  const years = days / 365;
  const grossFinalRaw = principal * Math.pow(1 + Math.max(0, grossAnnualRateRatio), years);
  const grossProfitRaw = Math.max(0, grossFinalRaw - principal);

  const iofRatePct = taxExempt ? 0 : getIofRatePct(days);
  const irRatePct = taxExempt ? 0 : getIrRatePct(days).ratePct;

  const iofAmount = round2(grossProfitRaw * (iofRatePct / 100));
  const irBase = Math.max(0, grossProfitRaw - iofAmount);
  const irAmount = round2(irBase * (irRatePct / 100));

  // Custódia B3 no Tesouro Selic: isenta até R$ 10.000; 0,20% a.a. sobre o excedente médio
  let custodyFee = 0;
  if (applyB3Custody) {
    const avgBalance = (principal + grossFinalRaw) / 2;
    const excessAboveExemption = Math.max(0, avgBalance - TESOURO_SELIC_B3_EXEMPTION);
    custodyFee = round2(excessAboveExemption * TESOURO_SELIC_B3_ANNUAL_RATE * years);
  }

  const grossFinal = round2(grossFinalRaw);
  const grossProfit = round2(grossFinal - principal);
  const totalTaxesAndFees = round2(iofAmount + irAmount + custodyFee);
  const netProfit = round2(grossProfit - totalTaxesAndFees);
  const netFinal = round2(principal + netProfit);

  const netReturnPeriodPct = principal > 0 ? round2((netProfit / principal) * 100) : 0;
  const netRatio = principal > 0 && netFinal > 0 ? netFinal / principal : 1;
  const netAnnualRatePct =
    years > 0 && principal > 0 ? round2((Math.pow(netRatio, 1 / years) - 1) * 100) : 0;

  return {
    id,
    name: meta.name,
    shortName: meta.shortName,
    taxExempt,
    grossAnnualRatePct: round2(grossAnnualRateRatio * 100),
    grossFinal,
    grossProfit,
    iofRatePct,
    iofAmount,
    irRatePct,
    irAmount,
    custodyFee,
    totalTaxesAndFees,
    netProfit,
    netFinal,
    netReturnPeriodPct,
    netAnnualRatePct,
  };
}

/**
 * Calcula taxas exatas de equivalência (% do CDI) entre CDB tributado e LCI/LCA isenta
 */
export function calculateEquivalenceRates(
  days: number,
  cdiAnnualPct: number,
  cdbPctOfCdi: number,
  lciPctOfCdi: number
): { equivalentLciPctOfCdi: number; equivalentCdbPctOfCdi: number } {
  const cdiRatio = Math.max(0, cdiAnnualPct) / 100;
  if (days <= 0 || cdiRatio <= 0) {
    return { equivalentLciPctOfCdi: 0, equivalentCdbPctOfCdi: 0 };
  }

  const years = days / 365;
  const iofRatio = getIofRatePct(days) / 100;
  const irRatio = getIrRatePct(days).ratePct / 100;
  const keepRatio = (1 - iofRatio) * (1 - irRatio);

  // 1) Qual % do CDI a LCI precisa pagar para empatar com o CDB informado?
  const cdbAnnualRate = cdiRatio * (Math.max(0, cdbPctOfCdi) / 100);
  const cdbGrossFactor = Math.pow(1 + cdbAnnualRate, years);
  const cdbNetFactor = 1 + (cdbGrossFactor - 1) * keepRatio;
  const eqLciAnnualRate = Math.pow(Math.max(1e-9, cdbNetFactor), 1 / years) - 1;
  const equivalentLciPctOfCdi = round2((eqLciAnnualRate / cdiRatio) * 100);

  // 2) Qual % do CDI um CDB precisa pagar para empatar com a LCI informada?
  const lciAnnualRate = cdiRatio * (Math.max(0, lciPctOfCdi) / 100);
  const lciNetFactor = Math.pow(1 + lciAnnualRate, years);
  const neededCdbGrossFactor =
    keepRatio > 0 ? 1 + (lciNetFactor - 1) / keepRatio : lciNetFactor;
  const eqCdbAnnualRate = Math.pow(Math.max(1e-9, neededCdbGrossFactor), 1 / years) - 1;
  const equivalentCdbPctOfCdi = round2((eqCdbAnnualRate / cdiRatio) * 100);

  return {
    equivalentLciPctOfCdi,
    equivalentCdbPctOfCdi,
  };
}

function formatDayLabel(days: number, totalDays: number): string {
  if (days === 0) return 'Hoje';
  if (totalDays <= 90) return `${days}d`;
  if (totalDays <= 730) {
    const months = Math.max(1, Math.round((days * 12) / 365));
    return `${months}m`;
  }
  const years = days / 365;
  return Number.isInteger(years) ? `${years}a` : `${years.toFixed(1).replace('.', ',')}a`;
}

function buildTimeline(
  principal: number,
  totalDays: number,
  cdbAnnualRate: number,
  lciAnnualRate: number,
  selicAnnualRate: number
): RendaFixaTimelinePoint[] {
  if (principal <= 0 || totalDays <= 0) return [];

  const steps = Math.min(12, Math.max(4, totalDays <= 12 ? totalDays : 10));
  const checkpoints = new Set<number>([0, totalDays]);

  for (let i = 1; i < steps; i++) {
    checkpoints.add(Math.round((totalDays * i) / steps));
  }

  // Inclui marcos fiscais relevantes que caiam dentro do prazo (30d, 181d, 361d, 721d)
  [30, 181, 361, 721].forEach((milestone) => {
    if (milestone < totalDays) {
      checkpoints.add(milestone);
    }
  });

  const sortedDays = Array.from(checkpoints).sort((a, b) => a - b);

  return sortedDays.map((d) => {
    if (d === 0) {
      return {
        days: 0,
        label: 'Hoje',
        cdbNetFinal: round2(principal),
        lciNetFinal: round2(principal),
        selicNetFinal: round2(principal),
      };
    }

    const cdb = computeAssetForDays('cdb', principal, d, cdbAnnualRate, false, false);
    const lci = computeAssetForDays('lci', principal, d, lciAnnualRate, true, false);
    const selic = computeAssetForDays('tesouroSelic', principal, d, selicAnnualRate, false, true);

    return {
      days: d,
      label: formatDayLabel(d, totalDays),
      cdbNetFinal: cdb.netFinal,
      lciNetFinal: lci.netFinal,
      selicNetFinal: selic.netFinal,
    };
  });
}

/**
 * Executa a comparação completa CDB vs. LCI/LCA vs. Tesouro Selic
 */
export function calculateRendaFixa(rawInput: Readonly<RendaFixaInput>): RendaFixaResult {
  const input: RendaFixaInput = {
    principal: Math.max(0, rawInput.principal || 0),
    termValue: Math.max(0, rawInput.termValue || 0),
    termUnit: rawInput.termUnit,
    cdiAnnualPct: Math.max(0, Math.min(50, rawInput.cdiAnnualPct || 0)),
    cdbPctOfCdi: Math.max(0, Math.min(300, rawInput.cdbPctOfCdi || 0)),
    lciPctOfCdi: Math.max(0, Math.min(300, rawInput.lciPctOfCdi || 0)),
    selicSpreadPct: Math.max(-5, Math.min(10, rawInput.selicSpreadPct || 0)),
  };

  const totalDays = convertTermToDays(input.termValue, input.termUnit);
  const years = totalDays / 365;
  const irInfo = getIrRatePct(totalDays || 1);
  const iofRatePct = totalDays > 0 ? getIofRatePct(totalDays) : 0;

  const cdiRatio = input.cdiAnnualPct / 100;
  const cdbAnnualRate = cdiRatio * (input.cdbPctOfCdi / 100);
  const lciAnnualRate = cdiRatio * (input.lciPctOfCdi / 100);
  const selicAnnualRate = Math.max(
    0,
    (1 + cdiRatio) * (1 + input.selicSpreadPct / 100) - 1
  );

  const cdb = computeAssetForDays('cdb', input.principal, totalDays, cdbAnnualRate, false, false);
  const lci = computeAssetForDays('lci', input.principal, totalDays, lciAnnualRate, true, false);
  const tesouroSelic = computeAssetForDays(
    'tesouroSelic',
    input.principal,
    totalDays,
    selicAnnualRate,
    false,
    true
  );

  const ranked = [cdb, lci, tesouroSelic].sort((a, b) => b.netFinal - a.netFinal);
  const winner = ranked[0];
  const runnerUp = ranked[1];
  const winnerAdvantageBrl = round2(winner.netFinal - runnerUp.netFinal);
  const isTie = input.principal <= 0 || totalDays <= 0 || winnerAdvantageBrl < 0.05;
  const lciMinusCdbBrl = round2(lci.netFinal - cdb.netFinal);

  const { equivalentLciPctOfCdi, equivalentCdbPctOfCdi } = calculateEquivalenceRates(
    totalDays,
    input.cdiAnnualPct,
    input.cdbPctOfCdi,
    input.lciPctOfCdi
  );

  const timeline = buildTimeline(
    input.principal,
    totalDays,
    cdbAnnualRate,
    lciAnnualRate,
    selicAnnualRate
  );

  const equivalenceByBracket: RendaFixaEquivalenceRow[] = EQUIVALENCE_BRACKETS.map((b) => {
    const eq = calculateEquivalenceRates(
      b.days,
      input.cdiAnnualPct,
      input.cdbPctOfCdi,
      input.lciPctOfCdi
    );
    const simCdb = computeAssetForDays('cdb', input.principal, b.days, cdbAnnualRate, false, false);
    const simLci = computeAssetForDays('lci', input.principal, b.days, lciAnnualRate, true, false);
    const diff = round2(simLci.netFinal - simCdb.netFinal);
    const winnerId: 'cdb' | 'lci' | 'tie' =
      input.principal <= 0 || Math.abs(diff) < 0.05 ? 'tie' : diff > 0 ? 'lci' : 'cdb';

    return {
      label: b.label,
      days: b.days,
      irRatePct: getIrRatePct(b.days).ratePct,
      equivalentLciPctOfCdi: eq.equivalentLciPctOfCdi,
      equivalentCdbPctOfCdi: eq.equivalentCdbPctOfCdi,
      cdbNetFinal: simCdb.netFinal,
      lciNetFinal: simLci.netFinal,
      winnerId,
    };
  });

  return {
    input,
    totalDays,
    years,
    irRatePct: irInfo.ratePct,
    irBracketLabel: irInfo.label,
    iofRatePct,
    hasIofWarning: totalDays > 0 && totalDays < 30,
    hasLciLockupWarning: totalDays > 0 && totalDays < LCI_LCA_MIN_LOCKUP_DAYS,
    cdb,
    lci,
    tesouroSelic,
    winner,
    runnerUp,
    winnerAdvantageBrl,
    isTie,
    lciMinusCdbBrl,
    equivalentLciPctOfCdi,
    equivalentCdbPctOfCdi,
    timeline,
    equivalenceByBracket,
  };
}
