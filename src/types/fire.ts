export interface FireInput {
  /** Custo de vida / renda passiva mensal desejada em valores de hoje (R$) */
  monthlyExpense: number;
  /** Patrimônio já investido hoje (R$) */
  currentNetWorth: number;
  /** Aporte mensal regular (R$) */
  monthlyContribution: number;
  /** Rentabilidade real anual líquida acima da inflação (% a.a., ex.: 6) */
  realAnnualReturnPct: number;
  /** Taxa segura de retirada anual — SWR (% a.a., padrão clássico 4.0) */
  safeWithdrawalRatePct: number;
}

export interface FireYearRecord {
  year: number;
  calendarYear: number;
  contributedTotal: number;
  interestTotal: number;
  accumulated: number;
  monthlyPassiveIncome: number;
  percentOfFire: number;
  reachedFireThisYear: boolean;
}

export interface FireSwrSensitivityRow {
  swrPct: number;
  multiplierYears: number;
  fireNumber: number;
  monthsToFire: number | null;
  yearsToFire: number | null;
  profileLabel: string;
}

export interface FireResult {
  input: FireInput;
  /** Meta patrimonial total: (monthlyExpense * 12) / (swr / 100) */
  fireNumber: number;
  /** Custo de vida anual desejado */
  annualExpense: number;
  /** Multiplicador de despesas anuais (ex.: 25x para 4%) */
  multiplierYears: number;
  /** Percentual da meta já conquistado com o patrimônio atual */
  currentProgressPct: number;
  /** Renda passiva mensal sustentável que o patrimônio atual já gera */
  currentPassiveIncome: number;
  /** Se o patrimônio inicial já alcança o Número FIRE */
  alreadyFire: boolean;
  /** Se a meta é alcançável dentro do horizonte simulado (até 60 anos) */
  isReachable: boolean;
  /** Meses necessários para atingir a meta (null se inalcançável em 60 anos) */
  monthsToFire: number | null;
  /** Anos inteiros até o FIRE */
  yearsPart: number;
  /** Meses restantes (0–11) até o FIRE */
  monthsPart: number;
  /** Ano calendário estimado de conquista do FIRE */
  targetCalendarYear: number | null;
  /** Total aportado (inicial + contribuições futuras) até o momento FIRE (ou fim do horizonte) */
  totalContributedAtGoal: number;
  /** Aportes futuros (excluindo patrimônio inicial) até o momento FIRE */
  futureContributionsAtGoal: number;
  /** Juros reais compostos acumulados até o momento FIRE */
  totalInterestAtGoal: number;
  /** Patrimônio final no marco FIRE (ou ao fim do horizonte) */
  finalNetWorthAtGoal: number;
  /** Evolução anual até atingir o FIRE (+ 2 anos extras para visualizar continuidade) */
  yearlyRecords: FireYearRecord[];
  /** Tabela de sensibilidade para taxas de retirada de 3,0% a 5,0% */
  swrSensitivity: FireSwrSensitivityRow[];
}
