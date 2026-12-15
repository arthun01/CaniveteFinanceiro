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
  readonly previewType:
    | 'compound-curve'
    | 'emergency-tiers'
    | 'tax-brackets'
    | 'fii-snowball'
    | 'price-amortization'
    | 'profit-margin'
    | 'budget-503020'
    | 'fire-milestone';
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
  }
}
