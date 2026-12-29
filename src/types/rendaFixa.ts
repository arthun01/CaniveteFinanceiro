export type RendaFixaTermUnit = 'days' | 'months' | 'years';

export type FixedIncomeAssetId = 'cdb' | 'lci' | 'tesouroSelic';

export interface RendaFixaInput {
  /** Valor inicial investido (R$) */
  principal: number;
  /** Prazo informado na unidade escolhida */
  termValue: number;
  /** Unidade do prazo */
  termUnit: RendaFixaTermUnit;
  /** Taxa CDI / Selic anual de referência (% a.a.) */
  cdiAnnualPct: number;
  /** Rentabilidade ofertada do CDB (% do CDI) */
  cdbPctOfCdi: number;
  /** Rentabilidade ofertada da LCI/LCA (% do CDI, isento de IR) */
  lciPctOfCdi: number;
  /** Spread adicional sobre a Selic no Tesouro Selic (% a.a.) */
  selicSpreadPct: number;
}

export interface FixedIncomeAssetResult {
  id: FixedIncomeAssetId;
  name: string;
  shortName: string;
  taxExempt: boolean;
  grossAnnualRatePct: number;
  grossFinal: number;
  grossProfit: number;
  iofRatePct: number;
  iofAmount: number;
  irRatePct: number;
  irAmount: number;
  custodyFee: number;
  totalTaxesAndFees: number;
  netProfit: number;
  netFinal: number;
  netReturnPeriodPct: number;
  netAnnualRatePct: number;
}

export interface RendaFixaTimelinePoint {
  days: number;
  label: string;
  cdbNetFinal: number;
  lciNetFinal: number;
  selicNetFinal: number;
}

export interface RendaFixaEquivalenceRow {
  label: string;
  days: number;
  irRatePct: number;
  equivalentLciPctOfCdi: number;
  equivalentCdbPctOfCdi: number;
  cdbNetFinal: number;
  lciNetFinal: number;
  winnerId: 'cdb' | 'lci' | 'tie';
}

export interface RendaFixaResult {
  input: RendaFixaInput;
  totalDays: number;
  years: number;
  irRatePct: number;
  irBracketLabel: string;
  iofRatePct: number;
  hasIofWarning: boolean;
  hasLciLockupWarning: boolean;
  cdb: FixedIncomeAssetResult;
  lci: FixedIncomeAssetResult;
  tesouroSelic: FixedIncomeAssetResult;
  /** Melhor opção pelo valor líquido final */
  winner: FixedIncomeAssetResult;
  /** Segundo colocado para cálculo da vantagem em R$ */
  runnerUp: FixedIncomeAssetResult;
  /** Vantagem líquida do campeão sobre o 2º colocado (R$) */
  winnerAdvantageBrl: number;
  /** Empate técnico (< R$ 0,05 de diferença) */
  isTie: boolean;
  /** Diferença líquida LCI - CDB (positivo = LCI vence) */
  lciMinusCdbBrl: number;
  /** % do CDI que uma LCI/LCA precisa pagar para empatar com o CDB informado */
  equivalentLciPctOfCdi: number;
  /** % do CDI que um CDB precisa pagar para empatar com a LCI/LCA informada */
  equivalentCdbPctOfCdi: number;
  /** Curva de evolução líquida ao longo do prazo */
  timeline: RendaFixaTimelinePoint[];
  /** Tabela de equivalência nas faixas oficiais da tabela regressiva */
  equivalenceByBracket: RendaFixaEquivalenceRow[];
}
