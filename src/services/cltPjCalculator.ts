import type {
  CltBreakdown,
  CltPjInput,
  CltPjResult,
  CltPjSensitivityRow,
  ComparisonWinner,
  PjBreakdown,
  PjTaxRegime,
} from '../types/cltPj';
import {
  calculateImpostoRenda,
  DEDUCAO_POR_DEPENDENTE_MENSAL,
  getFaixaIR,
  TETO_SALARIO_INSS,
} from './impostoRendaCalculator';
import { round2 } from '../utils/formatters';

interface SimplesBracket {
  readonly maxRbt12: number;
  readonly nominalRate: number;
  readonly deduction: number;
}

/**
 * Salário mínimo de referência alinhado à 1ª faixa da tabela INSS do projeto
 */
export const SALARIO_MINIMO_REF = 1412.0;

/**
 * Teto anual de faturamento do Simples Nacional (LC 123/2006)
 */
export const SIMPLES_NACIONAL_TETO_ANUAL = 4_800_000;

/**
 * Alíquota de INSS do sócio (Contribuinte Individual sobre Pró-labore)
 */
export const INSS_PRO_LABORE_RATE = 0.11;

/**
 * Percentual mínimo de folha/pró-labore para enquadramento no Fator R (Anexo V -> Anexo III)
 */
export const FATOR_R_MIN_RATIO = 0.28;

/**
 * Tabela oficial do Simples Nacional — Anexo III (Serviços / Fator R >= 28%)
 */
export const TABELA_SIMPLES_ANEXO_III: readonly SimplesBracket[] = [
  { maxRbt12: 180_000, nominalRate: 0.06, deduction: 0 },
  { maxRbt12: 360_000, nominalRate: 0.112, deduction: 9_360 },
  { maxRbt12: 720_000, nominalRate: 0.135, deduction: 17_640 },
  { maxRbt12: 1_800_000, nominalRate: 0.16, deduction: 35_640 },
  { maxRbt12: 3_600_000, nominalRate: 0.21, deduction: 125_640 },
  { maxRbt12: 4_800_000, nominalRate: 0.33, deduction: 648_000 },
] as const;

/**
 * Tabela oficial do Simples Nacional — Anexo V (Serviços intelectuais sem Fator R)
 */
export const TABELA_SIMPLES_ANEXO_V: readonly SimplesBracket[] = [
  { maxRbt12: 180_000, nominalRate: 0.155, deduction: 0 },
  { maxRbt12: 360_000, nominalRate: 0.18, deduction: 4_500 },
  { maxRbt12: 720_000, nominalRate: 0.195, deduction: 9_900 },
  { maxRbt12: 1_800_000, nominalRate: 0.205, deduction: 17_100 },
  { maxRbt12: 3_600_000, nominalRate: 0.23, deduction: 62_100 },
  { maxRbt12: 4_800_000, nominalRate: 0.305, deduction: 540_000 },
] as const;

const SENSITIVITY_MULTIPLIERS: readonly number[] = [1.1, 1.25, 1.4, 1.6, 1.8, 2.0];

/**
 * Calcula a alíquota efetiva do Simples Nacional pela fórmula oficial:
 * Alíquota Efetiva = ((RBT12 × Alíquota Nominal) − Parcela a Deduzir) / RBT12
 */
export function calculateSimplesEffectiveRate(
  rbt12: number,
  brackets: readonly SimplesBracket[]
): { effectiveRatePct: number; exceedsLimit: boolean } {
  if (rbt12 <= 0) {
    return { effectiveRatePct: round2(brackets[0].nominalRate * 100), exceedsLimit: false };
  }

  const exceedsLimit = rbt12 > SIMPLES_NACIONAL_TETO_ANUAL;
  const clampedRbt12 = Math.min(rbt12, SIMPLES_NACIONAL_TETO_ANUAL);
  const bracket =
    brackets.find((b) => clampedRbt12 <= b.maxRbt12) ?? brackets[brackets.length - 1];

  const effectiveRatio = Math.max(
    0,
    (clampedRbt12 * bracket.nominalRate - bracket.deduction) / clampedRbt12
  );

  return {
    effectiveRatePct: round2(effectiveRatio * 100),
    exceedsLimit,
  };
}

function getRegimeLabel(regime: PjTaxRegime): string {
  switch (regime) {
    case 'simples-iii-fator-r':
      return 'Simples Nacional · Anexo III (Fator R)';
    case 'simples-v':
      return 'Simples Nacional · Anexo V';
    case 'personalizado':
      return 'Alíquota Personalizada';
  }
}

/**
 * Calcula o pacote CLT mensal e anualizado reaproveitando o motor oficial de INSS + IRRF
 */
export function calculateCltBreakdown(input: Readonly<CltPjInput>): CltBreakdown {
  const grossMonthly = Math.max(0, input.cltGrossSalary || 0);
  const benefitsMonthly = Math.max(0, input.cltBenefits || 0);
  const plrAnnual = Math.max(0, input.cltAnnualPlr || 0);
  const dependentsCount = Math.max(0, Math.floor(input.dependentsCount || 0));

  if (grossMonthly <= 0) {
    const benefitsAnnual = round2(benefitsMonthly * 12);
    const totalNetAnnual = round2(benefitsAnnual + plrAnnual);
    const totalNetMonthlyEquivalent = round2(totalNetAnnual / 12);
    return {
      grossMonthly: 0,
      grossAnnual: 0,
      inssMonthly: 0,
      irrfMonthly: 0,
      inssAnnual: 0,
      irrfAnnual: 0,
      netMonthlyPayslip: 0,
      thirteenthNetAnnual: 0,
      vacationOneThirdNetAnnual: 0,
      fgtsAnnual: 0,
      fgtsMonthlyEquivalent: 0,
      benefitsAnnual,
      plrAnnual: round2(plrAnnual),
      totalTaxesAnnual: 0,
      totalTaxesMonthlyEquivalent: 0,
      effectiveTaxRatePct: 0,
      totalNetAnnual,
      totalNetMonthlyEquivalent,
      benefitsAndFgtsMonthlyEquivalent: totalNetMonthlyEquivalent,
      cashSalaryMonthlyEquivalent: 0,
    };
  }

  // 1. Holerite mensal oficial (INSS + IRRF)
  const monthlyIr = calculateImpostoRenda({
    grossSalary: grossMonthly,
    dependentsCount,
    educationExpenses: 0,
    alimonyExpenses: 0,
    medicalExpenses: 0,
  });

  const inssMonthly = monthlyIr.inssDiscount;
  const irrfMonthly = monthlyIr.taxDue;
  const netMonthlyPayslip = monthlyIr.netSalary;

  // 2. 13º Salário (tributação exclusiva com mesma base mensal)
  const thirteenthNetAnnual = netMonthlyPayslip;

  // 3. Adicional de 1/3 de Férias (tributado junto com o salário do mês de férias)
  const vacationOneThirdGross = grossMonthly / 3;
  const vacationMonthIr = calculateImpostoRenda({
    grossSalary: round2(grossMonthly + vacationOneThirdGross),
    dependentsCount,
    educationExpenses: 0,
    alimonyExpenses: 0,
    medicalExpenses: 0,
  });

  const vacationOneThirdNetAnnual = Math.max(
    0,
    round2(vacationMonthIr.netSalary - netMonthlyPayslip)
  );
  const vacationOneThirdInssExtra = Math.max(
    0,
    round2(vacationMonthIr.inssDiscount - inssMonthly)
  );
  const vacationOneThirdIrrfExtra = Math.max(
    0,
    round2(vacationMonthIr.taxDue - irrfMonthly)
  );

  // 4. FGTS (8% sobre 12 salários + 13º + 1/3 de férias = 13,3333 salários)
  const grossAnnual = round2(grossMonthly * (13 + 1 / 3));
  const fgtsAnnual = round2(grossAnnual * 0.08);
  const fgtsMonthlyEquivalent = round2(fgtsAnnual / 12);

  // 5. Benefícios e PLR
  const benefitsAnnual = round2(benefitsMonthly * 12);
  const plrAnnualRounded = round2(plrAnnual);

  // 6. Totais de impostos e líquido anualizado (exatos por tributo)
  const inssAnnual = round2(inssMonthly * 13 + vacationOneThirdInssExtra);
  const irrfAnnual = round2(irrfMonthly * 13 + vacationOneThirdIrrfExtra);
  const totalTaxesAnnual = round2(inssAnnual + irrfAnnual);
  const totalTaxesMonthlyEquivalent = round2(totalTaxesAnnual / 12);
  const effectiveTaxRatePct =
    grossAnnual > 0 ? round2((totalTaxesAnnual / grossAnnual) * 100) : 0;

  const cashSalaryAnnual = round2(
    netMonthlyPayslip * 12 + thirteenthNetAnnual + vacationOneThirdNetAnnual
  );
  const cashSalaryMonthlyEquivalent = round2(cashSalaryAnnual / 12);

  const includedFgtsAnnual = input.includeFgts ? fgtsAnnual : 0;
  const benefitsAndFgtsAnnual = round2(benefitsAnnual + plrAnnualRounded + includedFgtsAnnual);
  const benefitsAndFgtsMonthlyEquivalent = round2(benefitsAndFgtsAnnual / 12);

  const totalNetAnnual = round2(cashSalaryAnnual + benefitsAndFgtsAnnual);
  const totalNetMonthlyEquivalent = round2(totalNetAnnual / 12);

  return {
    grossMonthly: round2(grossMonthly),
    grossAnnual,
    inssMonthly,
    irrfMonthly,
    inssAnnual,
    irrfAnnual,
    netMonthlyPayslip,
    thirteenthNetAnnual,
    vacationOneThirdNetAnnual,
    fgtsAnnual,
    fgtsMonthlyEquivalent,
    benefitsAnnual,
    plrAnnual: plrAnnualRounded,
    totalTaxesAnnual,
    totalTaxesMonthlyEquivalent,
    effectiveTaxRatePct,
    totalNetAnnual,
    totalNetMonthlyEquivalent,
    benefitsAndFgtsMonthlyEquivalent,
    cashSalaryMonthlyEquivalent,
  };
}

/**
 * Calcula tributos, pró-labore, custos fixos e líquido real no regime PJ
 */
export function calculatePjBreakdown(
  pjMonthlyRevenueRaw: number,
  input: Readonly<CltPjInput>
): PjBreakdown {
  const revenueMonthly = Math.max(0, pjMonthlyRevenueRaw || 0);
  const billedMonths: 11 | 12 = input.pjBilledMonths === 11 ? 11 : 12;
  const fixedCostsMonthly = Math.max(0, input.pjMonthlyCosts || 0);
  const fixedCostsAnnual = round2(fixedCostsMonthly * 12);
  const dependentsCount = Math.max(0, Math.floor(input.dependentsCount || 0));
  const regime = input.pjRegime;
  const regimeLabel = getRegimeLabel(regime);

  const grossAnnual = round2(revenueMonthly * billedMonths);

  if (revenueMonthly <= 0) {
    const defaultRate =
      regime === 'simples-iii-fator-r'
        ? 6
        : regime === 'simples-v'
          ? 15.5
          : Math.max(0, Math.min(40, input.pjCustomTaxRatePct || 0));

    return {
      revenueMonthly: 0,
      billedMonths,
      grossAnnual: 0,
      regime,
      regimeLabel,
      dasEffectiveRatePct: round2(defaultRate),
      dasMonthly: 0,
      proLaboreMonthly: 0,
      inssProLaboreMonthly: 0,
      irrfProLaboreMonthly: 0,
      profitDistributionMonthly: 0,
      fixedCostsMonthly: round2(fixedCostsMonthly),
      fixedCostsAnnual,
      totalTaxesMonthlyBilled: 0,
      totalTaxesAnnual: 0,
      totalTaxesMonthlyEquivalent: 0,
      effectiveTotalTaxRatePct: 0,
      netMonthlyBilled: round2(-fixedCostsMonthly),
      totalNetAnnual: round2(-fixedCostsAnnual),
      totalNetMonthlyEquivalent: round2(-fixedCostsMonthly),
      exceedsSimplesLimit: false,
    };
  }

  // 1. Imposto sobre faturamento (DAS Simples ou Alíquota Personalizada)
  let dasEffectiveRatePct = 0;
  let exceedsSimplesLimit = false;

  if (regime === 'simples-iii-fator-r') {
    const res = calculateSimplesEffectiveRate(grossAnnual, TABELA_SIMPLES_ANEXO_III);
    dasEffectiveRatePct = res.effectiveRatePct;
    exceedsSimplesLimit = res.exceedsLimit;
  } else if (regime === 'simples-v') {
    const res = calculateSimplesEffectiveRate(grossAnnual, TABELA_SIMPLES_ANEXO_V);
    dasEffectiveRatePct = res.effectiveRatePct;
    exceedsSimplesLimit = res.exceedsLimit;
  } else {
    dasEffectiveRatePct = round2(Math.max(0, Math.min(40, input.pjCustomTaxRatePct || 0)));
  }

  const dasMonthly = round2(revenueMonthly * (dasEffectiveRatePct / 100));

  // 2. Pró-labore mensal (28% no Fator R ou 1 salário mínimo nos demais regimes)
  const desiredProLabore =
    regime === 'simples-iii-fator-r'
      ? Math.max(SALARIO_MINIMO_REF, revenueMonthly * FATOR_R_MIN_RATIO)
      : SALARIO_MINIMO_REF;

  const maxAvailableForProLabore = Math.max(0, revenueMonthly - dasMonthly);
  const proLaboreMonthly = round2(Math.min(desiredProLabore, maxAvailableForProLabore));

  // 3. INSS do Pró-labore (11% até o teto do INSS)
  const inssProLaboreMonthly = round2(
    Math.min(proLaboreMonthly, TETO_SALARIO_INSS) * INSS_PRO_LABORE_RATE
  );

  // 4. IRRF sobre Pró-labore (mesma tabela progressiva oficial + dependentes)
  const dependentsDeduction = dependentsCount * DEDUCAO_POR_DEPENDENTE_MENSAL;
  const irTaxableBase = Math.max(
    0,
    round2(proLaboreMonthly - inssProLaboreMonthly - dependentsDeduction)
  );
  const faixaIr = getFaixaIR(irTaxableBase);
  const irrfProLaboreMonthly =
    faixaIr.aliquota > 0 && irTaxableBase > 0
      ? Math.max(0, round2(irTaxableBase * (faixaIr.aliquota / 100) - faixaIr.deducao))
      : 0;

  // 5. Distribuição de lucros isenta e totais anuais
  const totalTaxesMonthlyBilled = round2(dasMonthly + inssProLaboreMonthly + irrfProLaboreMonthly);
  const totalTaxesAnnual = round2(totalTaxesMonthlyBilled * billedMonths);
  const totalTaxesMonthlyEquivalent = round2(totalTaxesAnnual / 12);

  const netMonthlyBilled = round2(revenueMonthly - totalTaxesMonthlyBilled - fixedCostsMonthly);
  const profitDistributionMonthly = Math.max(
    0,
    round2(revenueMonthly - dasMonthly - proLaboreMonthly - fixedCostsMonthly)
  );

  const totalNetAnnual = round2(grossAnnual - totalTaxesAnnual - fixedCostsAnnual);
  const totalNetMonthlyEquivalent = round2(totalNetAnnual / 12);
  const effectiveTotalTaxRatePct =
    grossAnnual > 0 ? round2((totalTaxesAnnual / grossAnnual) * 100) : 0;

  return {
    revenueMonthly: round2(revenueMonthly),
    billedMonths,
    grossAnnual,
    regime,
    regimeLabel,
    dasEffectiveRatePct,
    dasMonthly,
    proLaboreMonthly,
    inssProLaboreMonthly,
    irrfProLaboreMonthly,
    profitDistributionMonthly,
    fixedCostsMonthly: round2(fixedCostsMonthly),
    fixedCostsAnnual,
    totalTaxesMonthlyBilled,
    totalTaxesAnnual,
    totalTaxesMonthlyEquivalent,
    effectiveTotalTaxRatePct,
    netMonthlyBilled,
    totalNetAnnual,
    totalNetMonthlyEquivalent,
    exceedsSimplesLimit,
  };
}

/**
 * Encontra o faturamento mensal PJ exato que empata com o líquido anual CLT (busca binária determinística)
 */
export function findEquivalentPjRevenue(
  targetAnnualNet: number,
  input: Readonly<CltPjInput>
): number {
  if (targetAnnualNet <= 0) return 0;

  let low = 0;
  let high = Math.max(10_000, (targetAnnualNet / 12) * 2.5 + input.pjMonthlyCosts * 2);

  // Expande limite superior até garantir que high supera targetAnnualNet
  let guard = 0;
  while (calculatePjBreakdown(high, input).totalNetAnnual < targetAnnualNet && guard < 20) {
    high *= 2;
    guard++;
  }

  // 44 iterações -> precisão muito inferior a R$ 0,01
  for (let i = 0; i < 44; i++) {
    const mid = (low + high) / 2;
    const netAtMid = calculatePjBreakdown(mid, input).totalNetAnnual;
    if (netAtMid < targetAnnualNet) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return round2(high);
}

/**
 * Executa a comparação completa CLT vs. PJ com ponto de equivalência e sensibilidade
 */
export function calculateCltVsPj(rawInput: Readonly<CltPjInput>): CltPjResult {
  const input: CltPjInput = {
    cltGrossSalary: Math.max(0, rawInput.cltGrossSalary || 0),
    cltBenefits: Math.max(0, rawInput.cltBenefits || 0),
    cltAnnualPlr: Math.max(0, rawInput.cltAnnualPlr || 0),
    dependentsCount: Math.max(0, Math.min(20, Math.floor(rawInput.dependentsCount || 0))),
    includeFgts: Boolean(rawInput.includeFgts),
    pjMonthlyRevenue: Math.max(0, rawInput.pjMonthlyRevenue || 0),
    pjRegime: rawInput.pjRegime,
    pjCustomTaxRatePct: Math.max(0, Math.min(40, rawInput.pjCustomTaxRatePct || 0)),
    pjMonthlyCosts: Math.max(0, rawInput.pjMonthlyCosts || 0),
    pjBilledMonths: rawInput.pjBilledMonths === 11 ? 11 : 12,
  };

  const clt = calculateCltBreakdown(input);
  const pj = calculatePjBreakdown(input.pjMonthlyRevenue, input);

  const annualDiffPjMinusClt = round2(pj.totalNetAnnual - clt.totalNetAnnual);
  const monthlyDiffPjMinusClt = round2(pj.totalNetMonthlyEquivalent - clt.totalNetMonthlyEquivalent);

  let winner: ComparisonWinner = 'tie';
  if (Math.abs(monthlyDiffPjMinusClt) >= 1) {
    winner = monthlyDiffPjMinusClt > 0 ? 'pj' : 'clt';
  }

  const diffPctOverClt =
    clt.totalNetAnnual > 0 ? round2((annualDiffPjMinusClt / clt.totalNetAnnual) * 100) : 0;

  const equivalentPjMonthlyRevenue = findEquivalentPjRevenue(clt.totalNetAnnual, input);
  const equivalentMultiplier =
    input.cltGrossSalary > 0 ? round2(equivalentPjMonthlyRevenue / input.cltGrossSalary) : 0;

  const sensitivity: CltPjSensitivityRow[] =
    input.cltGrossSalary > 0
      ? SENSITIVITY_MULTIPLIERS.map((multiplier) => {
          const pjRev = round2(input.cltGrossSalary * multiplier);
          const simPj = calculatePjBreakdown(pjRev, input);
          const monthlyDiffVsClt = round2(
            simPj.totalNetMonthlyEquivalent - clt.totalNetMonthlyEquivalent
          );
          return {
            multiplier,
            pjMonthlyRevenue: pjRev,
            pjNetMonthlyEquivalent: simPj.totalNetMonthlyEquivalent,
            pjEffectiveTaxRatePct: simPj.effectiveTotalTaxRatePct,
            monthlyDiffVsClt,
            pjWins: monthlyDiffVsClt >= 0,
          };
        })
      : [];

  return {
    input,
    clt,
    pj,
    winner,
    monthlyDiffPjMinusClt,
    annualDiffPjMinusClt,
    diffPctOverClt,
    equivalentPjMonthlyRevenue,
    equivalentMultiplier,
    sensitivity,
  };
}
