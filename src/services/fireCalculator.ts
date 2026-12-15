import type {
  FireInput,
  FireResult,
  FireSwrSensitivityRow,
  FireYearRecord,
} from '../types/fire';

const MAX_SIMULATION_YEARS = 60;
const MAX_SIMULATION_MONTHS = MAX_SIMULATION_YEARS * 12;

/**
 * Converte taxa real anual (%) em taxa mensal composta equivalente (decimal)
 */
function annualPctToMonthlyRate(annualPct: number): number {
  if (!Number.isFinite(annualPct) || annualPct <= 0) return 0;
  return Math.pow(1 + annualPct / 100, 1 / 12) - 1;
}

/**
 * Calcula quantos meses são necessários para atingir `target` a partir de `initial`,
 * aportando `monthlyContribution` com juros compostos `monthlyRate`.
 * Retorna `null` se não for atingível em até 60 anos.
 */
function computeMonthsToTarget(
  initial: number,
  monthlyContribution: number,
  monthlyRate: number,
  target: number
): number | null {
  if (target <= 0) return 0;
  if (initial >= target) return 0;
  if (monthlyContribution <= 0 && (initial <= 0 || monthlyRate <= 0)) return null;

  let balance = initial;
  for (let m = 1; m <= MAX_SIMULATION_MONTHS; m++) {
    balance = balance * (1 + monthlyRate) + monthlyContribution;
    if (balance >= target) {
      return m;
    }
  }
  return null;
}

/**
 * Motor Matemático Puro — Calculadora de Independência Financeira (FIRE / Regra dos 4%)
 * Trabalha 100% em valores reais (poder de compra constante de hoje).
 */
export function calculateFire(rawInput: FireInput): FireResult {
  const monthlyExpense = Math.max(0, Number.isFinite(rawInput.monthlyExpense) ? rawInput.monthlyExpense : 0);
  const currentNetWorth = Math.max(0, Number.isFinite(rawInput.currentNetWorth) ? rawInput.currentNetWorth : 0);
  const monthlyContribution = Math.max(
    0,
    Number.isFinite(rawInput.monthlyContribution) ? rawInput.monthlyContribution : 0
  );
  const realAnnualReturnPct = Math.max(
    0,
    Math.min(50, Number.isFinite(rawInput.realAnnualReturnPct) ? rawInput.realAnnualReturnPct : 6)
  );
  const safeWithdrawalRatePct = Math.max(
    1,
    Math.min(15, Number.isFinite(rawInput.safeWithdrawalRatePct) ? rawInput.safeWithdrawalRatePct : 4)
  );

  const input: FireInput = {
    monthlyExpense,
    currentNetWorth,
    monthlyContribution,
    realAnnualReturnPct,
    safeWithdrawalRatePct,
  };

  const annualExpense = monthlyExpense * 12;
  const swrDecimal = safeWithdrawalRatePct / 100;
  const multiplierYears = 1 / swrDecimal;
  const fireNumber = annualExpense > 0 ? annualExpense / swrDecimal : 0;

  const currentPassiveIncome = (currentNetWorth * swrDecimal) / 12;
  const currentProgressPct =
    fireNumber > 0 ? Math.min(100, (currentNetWorth / fireNumber) * 100) : 0;
  const alreadyFire = fireNumber > 0 && currentNetWorth >= fireNumber;

  const monthlyRate = annualPctToMonthlyRate(realAnnualReturnPct);
  const currentCalendarYear = new Date().getFullYear();

  if (fireNumber <= 0) {
    return {
      input,
      fireNumber: 0,
      annualExpense: 0,
      multiplierYears,
      currentProgressPct: 0,
      currentPassiveIncome,
      alreadyFire: false,
      isReachable: false,
      monthsToFire: null,
      yearsPart: 0,
      monthsPart: 0,
      targetCalendarYear: null,
      totalContributedAtGoal: currentNetWorth,
      futureContributionsAtGoal: 0,
      totalInterestAtGoal: 0,
      finalNetWorthAtGoal: currentNetWorth,
      yearlyRecords: [],
      swrSensitivity: [],
    };
  }

  // Simulação mês a mês até alcançar o Número FIRE (máx. 60 anos)
  let balance = currentNetWorth;
  let contributed = currentNetWorth;
  let reachedMonth: number | null = alreadyFire ? 0 : null;
  let totalContributedAtGoal = currentNetWorth;
  let totalInterestAtGoal = 0;
  let finalNetWorthAtGoal = currentNetWorth;

  const yearlyRecords: FireYearRecord[] = [];
  const previewYearsWhenUnreachable = 30;

  // Define quantos anos registrar na trajetória (se já atingiu, projeta 5 anos de continuidade)
  const exactMonths = computeMonthsToTarget(
    currentNetWorth,
    monthlyContribution,
    monthlyRate,
    fireNumber
  );
  const horizonYears =
    exactMonths === null
      ? previewYearsWhenUnreachable
      : alreadyFire
        ? 5
        : Math.min(MAX_SIMULATION_YEARS, Math.max(1, Math.ceil(exactMonths / 12)));

  let fireFlaggedInTable = alreadyFire;

  for (let year = 1; year <= horizonYears; year++) {
    let reachedThisYear = false;

    for (let mInYear = 1; mInYear <= 12; mInYear++) {
      const globalMonth = (year - 1) * 12 + mInYear;
      balance = balance * (1 + monthlyRate) + monthlyContribution;
      contributed += monthlyContribution;

      if (reachedMonth === null && balance >= fireNumber) {
        reachedMonth = globalMonth;
        totalContributedAtGoal = contributed;
        finalNetWorthAtGoal = balance;
        totalInterestAtGoal = Math.max(0, balance - contributed);
        if (!fireFlaggedInTable) {
          reachedThisYear = true;
          fireFlaggedInTable = true;
        }
      }
    }

    const interestTotal = Math.max(0, balance - contributed);
    const monthlyPassiveIncome = (balance * swrDecimal) / 12;
    const percentOfFire = fireNumber > 0 ? (balance / fireNumber) * 100 : 0;

    yearlyRecords.push({
      year,
      calendarYear: currentCalendarYear + year,
      contributedTotal: contributed,
      interestTotal,
      accumulated: balance,
      monthlyPassiveIncome,
      percentOfFire,
      reachedFireThisYear: reachedThisYear,
    });
  }

  if (reachedMonth === null) {
    totalContributedAtGoal = contributed;
    finalNetWorthAtGoal = balance;
    totalInterestAtGoal = Math.max(0, balance - contributed);
  }

  const isReachable = reachedMonth !== null;
  const yearsPart = reachedMonth !== null ? Math.floor(reachedMonth / 12) : 0;
  const monthsPart = reachedMonth !== null ? reachedMonth % 12 : 0;
  const targetCalendarYear =
    reachedMonth !== null ? currentCalendarYear + Math.ceil(reachedMonth / 12) : null;

  const futureContributionsAtGoal = Math.max(0, totalContributedAtGoal - currentNetWorth);

  // Tabela comparativa de sensibilidade da Taxa Segura de Retirada (3,0% a 5,0%)
  const swrBands: Array<{ swrPct: number; profileLabel: string }> = [
    { swrPct: 3.0, profileLabel: 'Ultra Conservador (Perpétuo)' },
    { swrPct: 3.5, profileLabel: 'Conservador (Aposentadoria Longa)' },
    { swrPct: 4.0, profileLabel: 'Regra dos 4% (Trinity Study)' },
    { swrPct: 4.5, profileLabel: 'Moderado / Flexível' },
    { swrPct: 5.0, profileLabel: 'Arrojado (Requer Gestão Ativa)' },
  ];

  const swrSensitivity: FireSwrSensitivityRow[] = swrBands.map(({ swrPct, profileLabel }) => {
    const bandTarget = annualExpense / (swrPct / 100);
    const bandMonths = computeMonthsToTarget(
      currentNetWorth,
      monthlyContribution,
      monthlyRate,
      bandTarget
    );
    return {
      swrPct,
      multiplierYears: 100 / swrPct,
      fireNumber: bandTarget,
      monthsToFire: bandMonths,
      yearsToFire: bandMonths !== null ? bandMonths / 12 : null,
      profileLabel,
    };
  });

  return {
    input,
    fireNumber,
    annualExpense,
    multiplierYears,
    currentProgressPct,
    currentPassiveIncome,
    alreadyFire,
    isReachable,
    monthsToFire: reachedMonth,
    yearsPart,
    monthsPart,
    targetCalendarYear,
    totalContributedAtGoal,
    futureContributionsAtGoal,
    totalInterestAtGoal,
    finalNetWorthAtGoal,
    yearlyRecords,
    swrSensitivity,
  };
}
