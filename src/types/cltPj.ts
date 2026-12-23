export type PjTaxRegime =
  | 'simples-iii-fator-r'
  | 'simples-v'
  | 'personalizado';

export interface CltPjInput {
  /** Salário bruto mensal CLT (R$) */
  cltGrossSalary: number;
  /** Benefícios mensais isentos CLT: VR, VA, plano de saúde, auxílios (R$/mês) */
  cltBenefits: number;
  /** PLR ou bônus anual CLT (R$/ano) */
  cltAnnualPlr: number;
  /** Quantidade de dependentes para dedução de IRRF */
  dependentsCount: number;
  /** Considerar FGTS (8%) como patrimônio no pacote CLT */
  includeFgts: boolean;
  /** Faturamento bruto mensal PJ (R$/mês) */
  pjMonthlyRevenue: number;
  /** Regime tributário PJ */
  pjRegime: PjTaxRegime;
  /** Alíquota personalizada sobre faturamento (%) — usada no modo 'personalizado' */
  pjCustomTaxRatePct: number;
  /** Custos fixos mensais PJ: contador, NF, plano de saúde próprio etc. (R$/mês) */
  pjMonthlyCosts: number;
  /** Meses faturados no ano (12 sem pausa ou 11 com 1 mês de férias sem faturar) */
  pjBilledMonths: 11 | 12;
}

export interface CltBreakdown {
  grossMonthly: number;
  grossAnnual: number;
  inssMonthly: number;
  irrfMonthly: number;
  inssAnnual: number;
  irrfAnnual: number;
  netMonthlyPayslip: number;
  thirteenthNetAnnual: number;
  vacationOneThirdNetAnnual: number;
  fgtsAnnual: number;
  fgtsMonthlyEquivalent: number;
  benefitsAnnual: number;
  plrAnnual: number;
  totalTaxesAnnual: number;
  totalTaxesMonthlyEquivalent: number;
  effectiveTaxRatePct: number;
  totalNetAnnual: number;
  totalNetMonthlyEquivalent: number;
  /** Soma mensal equivalente de benefícios + PLR + FGTS (quando incluído) */
  benefitsAndFgtsMonthlyEquivalent: number;
  /** Soma mensal equivalente de salários líquidos (12 meses + 13º + 1/3 férias) / 12 */
  cashSalaryMonthlyEquivalent: number;
}

export interface PjBreakdown {
  revenueMonthly: number;
  billedMonths: 11 | 12;
  grossAnnual: number;
  regime: PjTaxRegime;
  regimeLabel: string;
  dasEffectiveRatePct: number;
  dasMonthly: number;
  proLaboreMonthly: number;
  inssProLaboreMonthly: number;
  irrfProLaboreMonthly: number;
  profitDistributionMonthly: number;
  fixedCostsMonthly: number;
  fixedCostsAnnual: number;
  totalTaxesMonthlyBilled: number;
  totalTaxesAnnual: number;
  totalTaxesMonthlyEquivalent: number;
  effectiveTotalTaxRatePct: number;
  netMonthlyBilled: number;
  totalNetAnnual: number;
  totalNetMonthlyEquivalent: number;
  exceedsSimplesLimit: boolean;
}

export interface CltPjSensitivityRow {
  multiplier: number;
  pjMonthlyRevenue: number;
  pjNetMonthlyEquivalent: number;
  pjEffectiveTaxRatePct: number;
  monthlyDiffVsClt: number;
  pjWins: boolean;
}

export type ComparisonWinner = 'pj' | 'clt' | 'tie';

export interface CltPjResult {
  input: CltPjInput;
  clt: CltBreakdown;
  pj: PjBreakdown;
  winner: ComparisonWinner;
  /** Diferença mensal equivalente (positivo = PJ maior; negativo = CLT maior) */
  monthlyDiffPjMinusClt: number;
  /** Diferença anual total (positivo = PJ maior; negativo = CLT maior) */
  annualDiffPjMinusClt: number;
  /** Diferença percentual em relação ao menor regime (ou em relação à CLT) */
  diffPctOverClt: number;
  /** Faturamento mensal PJ necessário para empatar com o pacote CLT atual */
  equivalentPjMonthlyRevenue: number;
  /** Razão equivalentPjMonthlyRevenue / cltGrossSalary (ex.: 1.35x) */
  equivalentMultiplier: number;
  /** Tabela de sensibilidade para propostas PJ de 1,1x a 2,0x do bruto CLT */
  sensitivity: CltPjSensitivityRow[];
}
