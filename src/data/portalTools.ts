import { formatCurrency, formatPercent } from '../utils/formatters';
import { calculateCltVsPj } from '../services/cltPjCalculator';
import { calculateEquivalenceRates } from '../services/rendaFixaCalculator';

export type PortalCategoryId =
  | 'todas'
  | 'investimentos'
  | 'orcamento'
  | 'credito-negocios';

export type PortalToolCategory = Exclude<PortalCategoryId, 'todas'>;

export interface PortalCategoryDef {
  readonly id: PortalCategoryId;
  readonly label: string;
}

export interface PortalLiveDemoResult {
  readonly metricLabel: string;
  readonly metricValue: string;
  readonly metricSub: string;
  readonly queryString: string;
}

export interface PortalLiveDemo {
  readonly controlLabel: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly defaultValue: number;
  readonly minLabel: string;
  readonly maxLabel: string;
  readonly formatControl: (value: number) => string;
  readonly compute: (value: number) => PortalLiveDemoResult;
}

export interface PortalTool {
  readonly id: string;
  readonly href: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly category: PortalToolCategory;
  readonly categoryLabel: string;
  readonly tagline: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly keywords: readonly string[];
  readonly liveDemo: PortalLiveDemo;
  readonly previewType:
    | 'compound-curve'
    | 'emergency-tiers'
    | 'tax-brackets'
    | 'fii-snowball'
    | 'price-amortization'
    | 'profit-margin'
    | 'budget-503020'
    | 'fire-milestone'
    | 'clt-pj-compare'
    | 'renda-fixa-compare';
}

export const PORTAL_CATEGORIES: readonly PortalCategoryDef[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'investimentos', label: 'Investimentos' },
  { id: 'orcamento', label: 'Orçamento' },
  { id: 'credito-negocios', label: 'Crédito & Negócios' },
] as const;

export const PORTAL_TOOLS: readonly PortalTool[] = [
  {
    id: 'juros-compostos',
    href: './juros-compostos/',
    title: 'Calculadora de Juros Compostos',
    shortTitle: 'Juros Compostos',
    category: 'investimentos',
    categoryLabel: 'Investimentos',
    tagline: 'Projeção patrimonial com aportes mensais e curva exponencial',
    description:
      'Simule o efeito multiplicador do tempo e dos aportes recorrentes. Compare o capital investido com os juros acumulados em gráficos interativos e tabela detalhada.',
    highlights: [
      'Aporte inicial, aportes mensais e taxas mensais ou anuais',
      'Gráficos de composição patrimonial e evolução ao longo do tempo',
      'Tabela completa com alternância mês a mês e ano a ano',
    ],
    keywords: [
      'juros',
      'compostos',
      'investir',
      'investimentos',
      'aporte',
      'rendimento',
      'patrimonio',
      'selic',
      'cdi',
      'tesouro',
      'cdb',
      'longo prazo',
    ],
    previewType: 'compound-curve',
    liveDemo: {
      controlLabel: 'Aporte mensal (15 anos a 12% a.a.)',
      min: 200,
      max: 5000,
      step: 100,
      defaultValue: 1000,
      minLabel: 'R$ 200',
      maxLabel: 'R$ 5 mil',
      formatControl: (v) => `${formatCurrency(v)}/mês`,
      compute: (monthly) => {
        const months = 180;
        const rateM = Math.pow(1.12, 1 / 12) - 1;
        const initial = 5000;
        const total =
          initial * Math.pow(1 + rateM, months) +
          monthly * ((Math.pow(1 + rateM, months) - 1) / rateM);
        const invested = initial + monthly * months;
        const interest = Math.max(0, total - invested);
        return {
          metricLabel: 'Patrimônio em 15 anos',
          metricValue: formatCurrency(total),
          metricSub: `+${formatCurrency(interest)} só em juros compostos (inicial R$ 5 mil)`,
          queryString: `?inicial=${initial}&mensal=${monthly}&taxa=12&freq=yearly&prazo=15&tipo=years`,
        };
      },
    },
  },
  {
    id: 'reserva-emergencia',
    href: './reserva-emergencia/',
    title: 'Calculadora de Reserva de Emergência',
    shortTitle: 'Reserva de Emergência',
    category: 'orcamento',
    categoryLabel: 'Orçamento',
    tagline: 'Meta ideal de segurança para CLT, Servidor ou Autônomo',
    description:
      'Descubra o colchão financeiro ideal para o seu perfil profissional e calcule em quantos meses você atinge 100% da meta com sua capacidade mensal de poupança.',
    highlights: [
      'Cobertura personalizada de 3, 6 ou 12 meses de custo fixo',
      'Estimativa real de tempo até completar sua reserva',
      'Visualização do progresso e cronograma de acúmulo',
    ],
    keywords: [
      'reserva',
      'emergencia',
      'seguranca',
      'clt',
      'mei',
      'autonomo',
      'servidor',
      'custo fixo',
      'poupanca',
      'colchao',
      'protecao',
    ],
    previewType: 'emergency-tiers',
    liveDemo: {
      controlLabel: 'Custo fixo mensal (Perfil CLT · 6 meses)',
      min: 1500,
      max: 15000,
      step: 250,
      defaultValue: 4000,
      minLabel: 'R$ 1,5 mil',
      maxLabel: 'R$ 15 mil',
      formatControl: (v) => `${formatCurrency(v)}/mês`,
      compute: (expenses) => {
        const target = expenses * 6;
        const savings = Math.round(expenses * 0.25);
        const months = savings > 0 ? Math.ceil(target / savings) : 0;
        return {
          metricLabel: 'Meta ideal de proteção',
          metricValue: formatCurrency(target),
          metricSub: `Atingível em ~${months} meses poupando ${formatCurrency(savings)}/mês`,
          queryString: `?perfil=clt&salario=${Math.round(expenses * 1.4)}&custos=${expenses}&aporte=${savings}&atual=0`,
        };
      },
    },
  },
  {
    id: 'imposto-de-renda',
    href: './imposto-de-renda/',
    title: 'Calculadora de Imposto de Renda (IRRF)',
    shortTitle: 'Imposto de Renda',
    category: 'credito-negocios',
    categoryLabel: 'Crédito & Negócios',
    tagline: 'Retenção na fonte, INSS, deduções legais e alíquota efetiva',
    description:
      'Apure o imposto retido na fonte a partir da sua renda bruta com tabela progressiva atualizada, comparando deduções legais com o desconto simplificado.',
    highlights: [
      'Cálculo de INSS, dependentes, pensão, saúde e educação',
      'Desconto simplificado versus deduções legais passo a passo',
      'Auditoria transparente em 3 tabelas contábeis detalhadas',
    ],
    keywords: [
      'imposto',
      'renda',
      'irrf',
      'irpf',
      'inss',
      'salario',
      'desconto',
      'receita',
      'dependente',
      'deducao',
      'aliquota',
      'tributos',
    ],
    previewType: 'tax-brackets',
    liveDemo: {
      controlLabel: 'Salário bruto mensal (sem dependentes)',
      min: 2500,
      max: 20000,
      step: 250,
      defaultValue: 7500,
      minLabel: 'R$ 2,5 mil',
      maxLabel: 'R$ 20 mil',
      formatControl: (v) => formatCurrency(v),
      compute: (gross) => {
        // INSS progressivo aproximado + IRRF tabela vigente
        const inssBands = [
          [1518, 0.075],
          [2793.88, 0.09],
          [4190.83, 0.12],
          [8157.41, 0.14],
        ] as const;
        let inss = 0;
        let prev = 0;
        for (const [limit, rate] of inssBands) {
          if (gross > prev) {
            inss += (Math.min(gross, limit) - prev) * rate;
            prev = limit;
          }
        }
        const base = Math.max(0, gross - Math.max(inss, 607.2));
        let ir = 0;
        if (base > 4664.68) ir = base * 0.275 - 896.0;
        else if (base > 3751.05) ir = base * 0.225 - 662.77;
        else if (base > 2826.65) ir = base * 0.15 - 381.44;
        else if (base > 2428.8) ir = base * 0.075 - 182.16;
        ir = Math.max(0, ir);
        const net = Math.max(0, gross - inss - ir);
        const eff = gross > 0 ? (ir / gross) * 100 : 0;
        return {
          metricLabel: 'Salário líquido estimado',
          metricValue: formatCurrency(net),
          metricSub:
            ir > 0
              ? `IRRF ${formatCurrency(ir)} (efetiva ${eff.toFixed(1).replace('.', ',')}%) • INSS ${formatCurrency(inss)}`
              : `Isento de IRRF • INSS estimado de ${formatCurrency(inss)}`,
          queryString: `?renda=${gross}&dep=0`,
        };
      },
    },
  },
  {
    id: 'fundos-imobiliarios',
    href: './fundos-imobiliarios/',
    title: 'Simulador de Fundos Imobiliários (FIIs)',
    shortTitle: 'Fundos Imobiliários',
    category: 'investimentos',
    categoryLabel: 'Investimentos',
    tagline: 'Efeito bola de neve, dividendos isentos e Magic Number',
    description:
      'Projete o reinvestimento mensal de proventos de FIIs ao longo de 24 meses e descubra o Número Mágico de cotas para o fundo comprar novas cotas sozinho.',
    highlights: [
      'Cálculo automático do Magic Number (ponto de autossuficiência)',
      'Simulação mês a mês com reinvestimento integral de dividendos',
      'Gráfico de cotas compradas do bolso versus via proventos',
    ],
    keywords: [
      'fii',
      'fiis',
      'fundos',
      'imobiliarios',
      'dividendos',
      'proventos',
      'cotas',
      'renda passiva',
      'bola de neve',
      'magic number',
      'numero magico',
      'isento',
    ],
    previewType: 'fii-snowball',
    liveDemo: {
      controlLabel: 'Cotas por mês (cota R$ 10 · DY 11,5% a.a.)',
      min: 5,
      max: 100,
      step: 5,
      defaultValue: 25,
      minLabel: '5 cotas',
      maxLabel: '100 cotas',
      formatControl: (v) => `${v} cotas/mês`,
      compute: (monthlyQuotas) => {
        const cota = 10;
        const monthlyDy = Math.pow(1.115, 1 / 12) - 1;
        let quotas = 50;
        let cash = 0;
        for (let m = 0; m < 24; m++) {
          const div = quotas * cota * monthlyDy;
          cash += div;
          const boughtFromDiv = Math.floor(cash / cota);
          cash -= boughtFromDiv * cota;
          quotas += monthlyQuotas + boughtFromDiv;
        }
        const finalDiv = quotas * cota * monthlyDy;
        const magic = Math.ceil(1 / monthlyDy);
        return {
          metricLabel: 'Renda mensal isenta em 24m',
          metricValue: `${formatCurrency(finalDiv)}/mês`,
          metricSub: `${quotas} cotas acumuladas • Magic Number: ${magic} cotas`,
          queryString: `?ticker=MXRF11&dy=11.5&cota=10&ini=50&mes=${monthlyQuotas}&prazo=24`,
        };
      },
    },
  },
  {
    id: 'financiamento',
    href: './financiamento/',
    title: 'Financiamento com Prestações Fixas',
    shortTitle: 'Financiamento Price',
    category: 'credito-negocios',
    categoryLabel: 'Crédito & Negócios',
    tagline: 'Tabela Price (Banco Central) com resolução de 4 variáveis',
    description:
      'Preencha quaisquer 3 dados entre valor financiado, prestação, prazo e taxa de juros para descobrir o 4º valor, o custo total de juros e a tabela de amortização.',
    highlights: [
      'Fórmula oficial do Banco Central (Sistema Francês / Price)',
      'Descubra taxa real embutida, parcela, prazo ou valor financiado',
      'Cronograma de amortização mês a mês com juros e saldo devedor',
    ],
    keywords: [
      'financiamento',
      'parcela',
      'prestacao',
      'price',
      'banco central',
      'veiculo',
      'carro',
      'imovel',
      'emprestimo',
      'cdc',
      'taxa',
      'amortizacao',
      'credito',
    ],
    previewType: 'price-amortization',
    liveDemo: {
      controlLabel: 'Valor financiado (48x · 1,69% a.m.)',
      min: 10000,
      max: 200000,
      step: 5000,
      defaultValue: 60000,
      minLabel: 'R$ 10 mil',
      maxLabel: 'R$ 200 mil',
      formatControl: (v) => formatCurrency(v),
      compute: (principal) => {
        const n = 48;
        const j = 0.0169;
        const pmt = principal * ((j * Math.pow(1 + j, n)) / (Math.pow(1 + j, n) - 1));
        const totalInterest = pmt * n - principal;
        return {
          metricLabel: 'Prestação mensal fixa (Price)',
          metricValue: formatCurrency(pmt),
          metricSub: `48 parcelas fixas • Total de juros: ${formatCurrency(totalInterest)}`,
          queryString: `?modo=prestacao&meses=48&juros=1.69&financiado=${principal}`,
        };
      },
    },
  },
  {
    id: 'margem-de-lucro',
    href: './margem-de-lucro/',
    title: 'Calculadora de Margem de Lucro & Markup',
    shortTitle: 'Margem de Lucro',
    category: 'credito-negocios',
    categoryLabel: 'Crédito & Negócios',
    tagline: 'Formação de preço de venda, lucro bruto e tabela de faixas',
    description:
      'Precifique produtos e serviços com precisão: calcule a margem real sobre a venda, o markup multiplicador, alertas de prejuízo e cenários de 10% a 80%.',
    highlights: [
      'Separação clara entre margem sobre venda e markup sobre custo',
      'Alertas visuais automáticos para vendas com prejuízo',
      'Tabela de sensibilidade pronta para múltiplas faixas de margem',
    ],
    keywords: [
      'margem',
      'lucro',
      'markup',
      'preco',
      'venda',
      'custo',
      'precificacao',
      'loja',
      'negocio',
      'produto',
      'comercio',
      'empresa',
    ],
    previewType: 'profit-margin',
    liveDemo: {
      controlLabel: 'Margem desejada (sobre custo de R$ 100)',
      min: 15,
      max: 75,
      step: 5,
      defaultValue: 40,
      minLabel: '15%',
      maxLabel: '75%',
      formatControl: (v) => `${v}% margem`,
      compute: (marginPct) => {
        const cost = 100;
        const price = cost / (1 - marginPct / 100);
        const profit = price - cost;
        const markup = price / cost;
        return {
          metricLabel: 'Preço de venda ideal',
          metricValue: formatCurrency(price),
          metricSub: `Lucro de ${formatCurrency(profit)}/un. • Markup ${markup.toFixed(2).replace('.', ',')}×`,
          queryString: `?modo=margem&qtd=1&custo=${cost}&pct=${marginPct}`,
        };
      },
    },
  },
  {
    id: 'regra-50-30-20',
    href: './regra-50-30-20/',
    title: 'Calculadora da Regra 50/30/20',
    shortTitle: 'Regra 50/30/20',
    category: 'orcamento',
    categoryLabel: 'Orçamento',
    tagline: 'Divisão equilibrada do salário, lista de gastos e PDF A4',
    description:
      'Organize sua renda líquida em 50% necessidades, 30% desejos e 20% investimentos ou quitação de dívidas. Cadastre gastos reais, compare com a meta e exporte em PDF.',
    highlights: [
      'Bloco interativo para rabiscar gastos reais com barras de limite',
      'Gráfico comparativo de meta ideal versus orçamento realizado',
      'Projeção acumulada de 12 meses + exportação executiva em PDF',
    ],
    keywords: [
      '50',
      '30',
      '20',
      '50/30/20',
      '503020',
      'orcamento',
      'salario',
      'gastos',
      'despesas',
      'pdf',
      'dividas',
      'planejamento',
      'fixos',
      'variaveis',
    ],
    previewType: 'budget-503020',
    liveDemo: {
      controlLabel: 'Renda líquida mensal',
      min: 2000,
      max: 20000,
      step: 500,
      defaultValue: 6000,
      minLabel: 'R$ 2 mil',
      maxLabel: 'R$ 20 mil',
      formatControl: (v) => `${formatCurrency(v)}/mês`,
      compute: (income) => {
        const inv = income * 0.2;
        const fix = income * 0.5;
        const vari = income * 0.3;
        return {
          metricLabel: '20% para investir todo mês',
          metricValue: `${formatCurrency(inv)}/mês`,
          metricSub: `Fixos ${formatCurrency(fix)} • Desejos ${formatCurrency(vari)} • ${formatCurrency(inv * 12)}/ano`,
          queryString: `?renda=${income}`,
        };
      },
    },
  },
  {
    id: 'independencia-financeira',
    href: './independencia-financeira/',
    title: 'Calculadora de Independência Financeira (FIRE)',
    shortTitle: 'Independência (FIRE)',
    category: 'investimentos',
    categoryLabel: 'Investimentos',
    tagline: 'Número FIRE, Regra dos 4% (Trinity Study) e anos até viver de renda',
    description:
      'Descubra o patrimônio necessário para cobrir seu custo de vida com retiradas sustentáveis em valores reais. Simule aportes, compare taxas de retirada (3% a 5%) e veja o ano previsto da sua liberdade financeira.',
    highlights: [
      'Cálculo do Número FIRE com Taxa Segura de Retirada (SWR) ajustável',
      'Projeção em valores reais (acima da inflação) + linha de meta no gráfico',
      'Tabela interativa de sensibilidade (3% a 5%) e comparação Cenário A vs. B',
    ],
    keywords: [
      'fire',
      'independencia',
      'financeira',
      'aposentadoria',
      'viver de renda',
      'regra dos 4%',
      '4%',
      'trinity',
      'swr',
      'taxa segura',
      'retirada',
      'patrimonio',
      'renda passiva',
      'liberdade',
    ],
    previewType: 'fire-milestone',
    liveDemo: {
      controlLabel: 'Custo de vida mensal desejado (Regra dos 4%)',
      min: 3000,
      max: 20000,
      step: 500,
      defaultValue: 8000,
      minLabel: 'R$ 3 mil',
      maxLabel: 'R$ 20 mil',
      formatControl: (v) => `${formatCurrency(v)}/mês`,
      compute: (expense) => {
        const fireNumber = (expense * 12) / 0.04;
        const aporte = Math.round(expense * 0.45);
        return {
          metricLabel: 'Número FIRE (25× gasto anual)',
          metricValue: formatCurrency(fireNumber),
          metricSub: `Retirada sustentável de ${formatCurrency(expense)}/mês em poder de compra de hoje`,
          queryString: `?gasto=${expense}&atual=50000&aporte=${aporte}&taxa=6&swr=4`,
        };
      },
    },
  },
  {
    id: 'clt-vs-pj',
    href: './clt-vs-pj/',
    title: 'Comparador Salarial: CLT vs. PJ',
    shortTitle: 'CLT vs. PJ',
    category: 'credito-negocios',
    categoryLabel: 'Crédito & Negócios',
    tagline: 'Compare líquido anualizado, Simples Nacional (Fator R) e ponto de equivalência',
    description:
      'Compare salário bruto CLT (com 13º, 1/3 de férias, benefícios, PLR e FGTS) contra proposta PJ no Simples Nacional (Anexo III com Fator R ou Anexo V) e descubra quanto faturar para empatar.',
    highlights: [
      'INSS, IRRF, 13º, 1/3 de férias, benefícios, PLR e FGTS anualizados',
      'Simples Nacional Anexo III (Fator R 28%), Anexo V ou alíquota personalizada',
      'Ponto de equivalência exato e tabela clicável de propostas PJ (1,1× a 2,0×)',
    ],
    keywords: [
      'clt',
      'pj',
      'salario',
      'comparador',
      'simples nacional',
      'fator r',
      'anexo iii',
      'anexo v',
      'pro-labore',
      'fgts',
      'decimo terceiro',
      'ferias',
      'beneficios',
      'nota fiscal',
    ],
    previewType: 'clt-pj-compare',
    liveDemo: {
      controlLabel: 'Salário bruto CLT (+ R$ 1.200 benefícios + FGTS)',
      min: 3000,
      max: 25000,
      step: 500,
      defaultValue: 10000,
      minLabel: 'R$ 3 mil',
      maxLabel: 'R$ 25 mil',
      formatControl: (v) => `${formatCurrency(v)} CLT`,
      compute: (cltGross) => {
        const pjSuggested = Math.round((cltGross * 1.45) / 100) * 100;
        const sim = calculateCltVsPj({
          cltGrossSalary: cltGross,
          cltBenefits: 1200,
          cltAnnualPlr: 0,
          dependentsCount: 0,
          includeFgts: true,
          pjMonthlyRevenue: pjSuggested,
          pjRegime: 'simples-iii-fator-r',
          pjCustomTaxRatePct: 11.33,
          pjMonthlyCosts: 500,
          pjBilledMonths: 12,
        });
        return {
          metricLabel: 'PJ mínimo para empatar com a CLT',
          metricValue: `${formatCurrency(sim.equivalentPjMonthlyRevenue)}/mês`,
          metricSub: `${sim.equivalentMultiplier.toFixed(2).replace('.', ',')}× o bruto CLT (Anexo III Fator R • Equiv. CLT ${formatCurrency(sim.clt.totalNetMonthlyEquivalent)}/mês)`,
          queryString: `?clt=${cltGross}&benef=1200&fgts=1&pj=${pjSuggested}&regime=simples-iii-fator-r&custos=500&meses=12`,
        };
      },
    },
  },
  {
    id: 'renda-fixa',
    href: './renda-fixa/',
    title: 'Comparador de Renda Fixa: CDB vs. LCI/LCA',
    shortTitle: 'CDB vs. LCI/LCA',
    category: 'investimentos',
    categoryLabel: 'Investimentos',
    tagline: 'Compare CDB, LCI/LCA isenta e Tesouro Selic com IR regressivo e taxa de equivalência',
    description:
      'Descubra qual título de renda fixa deixa mais dinheiro líquido no bolso considerando tabela regressiva de IR (22,5% a 15%), IOF, taxa B3 e ponto de indiferença do CDI.',
    highlights: [
      'Tabela regressiva oficial de IR (22,5% a 15%), IOF (< 30 dias) e custódia B3',
      'Taxa exata de equivalência (% do CDI) entre CDB tributado e LCI/LCA isenta',
      'Gráficos de composição + evolução líquida e tabela clicável por faixa de IR',
    ],
    keywords: [
      'renda fixa',
      'cdb',
      'lci',
      'lca',
      'cri',
      'cra',
      'tesouro selic',
      'cdi',
      'selic',
      'isento',
      'imposto de renda',
      'tabela regressiva',
      'equivalencia',
      'fgc',
    ],
    previewType: 'renda-fixa-compare',
    liveDemo: {
      controlLabel: 'Taxa do CDB ofertado (1 ano · IR 17,5% · CDI 12%)',
      min: 95,
      max: 130,
      step: 1,
      defaultValue: 110,
      minLabel: '95% CDI',
      maxLabel: '130% CDI',
      formatControl: (v) => `${v}% do CDI`,
      compute: (cdbPct) => {
        const { equivalentLciPctOfCdi } = calculateEquivalenceRates(365, 12, cdbPct, 90);
        return {
          metricLabel: 'LCI / LCA mínima para empatar',
          metricValue: `${formatPercent(equivalentLciPctOfCdi, 2)} CDI`,
          metricSub: `Em 1 ano (IR 17,5%), qualquer LCI/LCA acima de ${formatPercent(equivalentLciPctOfCdi, 2)} vence este CDB`,
          queryString: `?valor=20000&prazo=12&unid=months&cdi=12&cdb=${cdbPct}&lci=90&spread=0.1`,
        };
      },
    },
  },
] as const;

/**
 * Gera o mini-preview visual (SVG/CSS puro) para o Palco Interativo da Home
 */
export function renderToolPreview(previewType: PortalTool['previewType']): string {
  switch (previewType) {
    case 'compound-curve':
      return `
        <div class="stage-specimen specimen-curve" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Evolução Exponencial</span>
            <span class="specimen-metric">Juros + Aportes</span>
          </div>
          <svg class="specimen-svg" viewBox="0 0 420 76" fill="none">
            <defs>
              <linearGradient id="sp-curve-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="currentColor" stop-opacity="0.24" />
                <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <path class="specimen-curve-baseline" d="M 8 68 L 408 46" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4" />
            <path class="specimen-curve-area" d="M 8 68 C 125 66, 255 52, 408 10 L 408 72 L 8 72 Z" fill="url(#sp-curve-fill)" />
            <path class="specimen-curve-line" d="M 8 68 C 125 66, 255 52, 408 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
            <circle class="specimen-curve-pulse" cx="408" cy="10" r="8" fill="var(--lime-dark)" opacity="0.28" />
            <circle class="specimen-curve-dot" cx="408" cy="10" r="4.5" fill="var(--lime-dark)" stroke="var(--card-bg)" stroke-width="2" />
          </svg>
        </div>
      `;

    case 'emergency-tiers':
      return `
        <div class="stage-specimen specimen-tiers" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Níveis de Proteção</span>
            <span class="specimen-metric">3 · 6 · 12 meses</span>
          </div>
          <div class="specimen-tier-list">
            <div class="specimen-tier-row">
              <span>Servidor</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill" style="width: 32%"></div></div>
              <strong>3m</strong>
            </div>
            <div class="specimen-tier-row">
              <span>CLT</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill is-accent" style="width: 60%"></div></div>
              <strong>6m</strong>
            </div>
            <div class="specimen-tier-row">
              <span>Autônomo</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill" style="width: 100%"></div></div>
              <strong>12m</strong>
            </div>
          </div>
        </div>
      `;

    case 'tax-brackets':
      return `
        <div class="stage-specimen specimen-bars" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Faixas Progressivas IRRF</span>
            <span class="specimen-metric">Isento até 27,5%</span>
          </div>
          <div class="specimen-columns">
            <div class="specimen-col"><div class="specimen-col-bar" style="height: 14%"></div><span>0%</span></div>
            <div class="specimen-col"><div class="specimen-col-bar" style="height: 32%"></div><span>7,5%</span></div>
            <div class="specimen-col"><div class="specimen-col-bar" style="height: 54%"></div><span>15%</span></div>
            <div class="specimen-col"><div class="specimen-col-bar is-accent" style="height: 76%"></div><span>22,5%</span></div>
            <div class="specimen-col"><div class="specimen-col-bar is-strong" style="height: 100%"></div><span>27,5%</span></div>
          </div>
        </div>
      `;

    case 'fii-snowball':
      return `
        <div class="stage-specimen specimen-bars" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Proventos Reinvestidos</span>
            <span class="specimen-metric">Magic Number</span>
          </div>
          <div class="specimen-snowball">
            <div class="specimen-threshold"></div>
            <div class="specimen-columns is-dense">
              <div class="specimen-col"><div class="specimen-col-bar" style="height: 20%"></div></div>
              <div class="specimen-col"><div class="specimen-col-bar" style="height: 28%"></div></div>
              <div class="specimen-col"><div class="specimen-col-bar" style="height: 38%"></div></div>
              <div class="specimen-col"><div class="specimen-col-bar" style="height: 50%"></div></div>
              <div class="specimen-col"><div class="specimen-col-bar is-accent" style="height: 66%"></div></div>
              <div class="specimen-col"><div class="specimen-col-bar is-accent" style="height: 82%"></div></div>
              <div class="specimen-col"><div class="specimen-col-bar is-strong" style="height: 100%"></div></div>
            </div>
          </div>
        </div>
      `;

    case 'price-amortization':
      return `
        <div class="stage-specimen specimen-price" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Prestação Fixa (Price)</span>
            <span class="specimen-metric">Juros ↓ · Amortização ↑</span>
          </div>
          <div class="specimen-stacked-cols">
            <div class="specimen-stack"><div class="stack-top" style="height: 76%"></div><div class="stack-bottom" style="height: 24%"></div></div>
            <div class="specimen-stack"><div class="stack-top" style="height: 64%"></div><div class="stack-bottom" style="height: 36%"></div></div>
            <div class="specimen-stack"><div class="stack-top" style="height: 52%"></div><div class="stack-bottom" style="height: 48%"></div></div>
            <div class="specimen-stack"><div class="stack-top" style="height: 38%"></div><div class="stack-bottom" style="height: 62%"></div></div>
            <div class="specimen-stack"><div class="stack-top" style="height: 24%"></div><div class="stack-bottom" style="height: 76%"></div></div>
            <div class="specimen-stack"><div class="stack-top" style="height: 10%"></div><div class="stack-bottom" style="height: 90%"></div></div>
          </div>
        </div>
      `;

    case 'profit-margin':
      return `
        <div class="stage-specimen specimen-margin" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Composição do Preço</span>
            <span class="specimen-metric">Custo + Margem</span>
          </div>
          <div class="specimen-split-bar">
            <div class="split-seg seg-cost" style="width: 62%">Custo 62%</div>
            <div class="split-seg seg-profit" style="width: 38%">Lucro 38%</div>
          </div>
          <div class="specimen-foot-row">
            <span>Markup 1,61×</span>
            <span>Faixas 10% a 80%</span>
          </div>
        </div>
      `;

    case 'budget-503020':
      return `
        <div class="stage-specimen specimen-budget" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Divisão da Renda Líquida</span>
            <span class="specimen-metric">50 / 30 / 20</span>
          </div>
          <div class="specimen-split-bar">
            <div class="split-seg seg-fixos" style="width: 50%">50%</div>
            <div class="split-seg seg-var" style="width: 30%">30%</div>
            <div class="split-seg seg-inv" style="width: 20%">20%</div>
          </div>
          <div class="specimen-foot-row">
            <span>Fixos · Variáveis · Investir</span>
            <span>Exportar PDF A4</span>
          </div>
        </div>
      `;

    case 'fire-milestone':
      return `
        <div class="stage-specimen specimen-curve" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Meta FIRE · Regra dos 4%</span>
            <span class="specimen-metric">25× custo anual</span>
          </div>
          <svg class="specimen-svg" viewBox="0 0 420 76" fill="none">
            <defs>
              <linearGradient id="sp-fire-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="currentColor" stop-opacity="0.24" />
                <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <path class="specimen-curve-baseline" d="M 8 22 L 408 22" stroke="var(--lime-dark)" stroke-width="1.5" stroke-dasharray="5 4" />
            <path class="specimen-curve-area" d="M 8 68 C 120 65, 225 46, 336 22 L 408 10 L 408 72 L 8 72 Z" fill="url(#sp-fire-fill)" />
            <path class="specimen-curve-line" d="M 8 68 C 120 65, 225 46, 336 22 L 408 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
            <circle class="specimen-curve-pulse" cx="336" cy="22" r="9" fill="var(--lime-dark)" opacity="0.3" />
            <circle class="specimen-curve-dot" cx="336" cy="22" r="4.5" fill="var(--lime-dark)" stroke="var(--card-bg)" stroke-width="2" />
          </svg>
        </div>
      `;

    case 'clt-pj-compare':
      return `
        <div class="stage-specimen specimen-tiers" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Líquido Anualizado ÷ 12</span>
            <span class="specimen-metric">CLT vs. PJ (Fator R)</span>
          </div>
          <div class="specimen-tier-list">
            <div class="specimen-tier-row">
              <span>CLT Total</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill" style="width: 68%"></div></div>
              <strong>1,00×</strong>
            </div>
            <div class="specimen-tier-row">
              <span>PJ Empate</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill is-accent" style="width: 78%"></div></div>
              <strong>~1,3×</strong>
            </div>
            <div class="specimen-tier-row">
              <span>PJ 1,5×</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill is-strong" style="width: 96%"></div></div>
              <strong>+18%</strong>
            </div>
          </div>
        </div>
      `;

    case 'renda-fixa-compare':
      return `
        <div class="stage-specimen specimen-tiers" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Equivalência Líquida · 1 Ano</span>
            <span class="specimen-metric">IR 17,5% vs. Isento</span>
          </div>
          <div class="specimen-tier-list">
            <div class="specimen-tier-row">
              <span>Selic</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill" style="width: 72%"></div></div>
              <strong>100%</strong>
            </div>
            <div class="specimen-tier-row">
              <span>CDB</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill is-accent" style="width: 84%"></div></div>
              <strong>110%</strong>
            </div>
            <div class="specimen-tier-row">
              <span>LCI/LCA</span>
              <div class="specimen-bar-track"><div class="specimen-bar-fill is-strong" style="width: 94%"></div></div>
              <strong>92% ★</strong>
            </div>
          </div>
        </div>
      `;
  }
}
