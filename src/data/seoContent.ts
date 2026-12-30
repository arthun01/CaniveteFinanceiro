/**
 * Fonte única de verdade para blocos estáticos de SEO On-Page:
 * - Perguntas Frequentes (FAQ) renderizadas no HTML + Schema.org FAQPage (100% sincronizados)
 * - Interlinking (Calculadoras Relacionadas) injetado em build-time pelo plugin Vite
 *
 * Sem dependências de DOM: importado diretamente por vite.config.ts em build-time.
 */

export interface SeoFaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface SeoRelatedSummary {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly category: string;
}

export interface CalculatorSeoBlock {
  readonly related: readonly [string, string, string];
  readonly faqs: readonly SeoFaqItem[];
}

export const CALCULATOR_SUMMARIES: Readonly<Record<string, SeoRelatedSummary>> = {
  'juros-compostos': {
    slug: 'juros-compostos',
    title: 'Juros Compostos',
    description: 'Simule a evolução patrimonial com aportes mensais e efeito juros sobre juros.',
    category: 'Investimentos',
  },
  'reserva-emergencia': {
    slug: 'reserva-emergencia',
    title: 'Reserva de Emergência',
    description: 'Calcule o colchão ideal (3, 6 ou 12 meses) para seu perfil profissional.',
    category: 'Orçamento',
  },
  'imposto-de-renda': {
    slug: 'imposto-de-renda',
    title: 'Imposto de Renda (IRRF)',
    description: 'Apure INSS, IRRF retido na fonte, deduções legais e alíquota efetiva.',
    category: 'Crédito & Negócios',
  },
  'fundos-imobiliarios': {
    slug: 'fundos-imobiliarios',
    title: 'Fundos Imobiliários (FIIs)',
    description: 'Projete dividendos isentos reinvestidos e descubra seu Número Mágico.',
    category: 'Investimentos',
  },
  financiamento: {
    slug: 'financiamento',
    title: 'Financiamento (Tabela Price)',
    description: 'Descubra parcela fixa, taxa de juros real, prazo ou saldo amortizado.',
    category: 'Crédito & Negócios',
  },
  'margem-de-lucro': {
    slug: 'margem-de-lucro',
    title: 'Margem de Lucro & Markup',
    description: 'Forme o preço de venda ideal sem confundir margem sobre venda e markup.',
    category: 'Crédito & Negócios',
  },
  'regra-50-30-20': {
    slug: 'regra-50-30-20',
    title: 'Regra 50/30/20',
    description: 'Divida sua renda líquida entre essenciais, desejos e investimentos.',
    category: 'Orçamento',
  },
  'independencia-financeira': {
    slug: 'independencia-financeira',
    title: 'Independência Financeira (FIRE)',
    description: 'Calcule seu Número FIRE e em quantos anos pode viver de renda pela Regra dos 4%.',
    category: 'Investimentos',
  },
  'clt-vs-pj': {
    slug: 'clt-vs-pj',
    title: 'CLT vs. PJ',
    description: 'Compare ganho líquido anual, FGTS, benefícios e Simples Nacional (Fator R).',
    category: 'Crédito & Negócios',
  },
  'renda-fixa': {
    slug: 'renda-fixa',
    title: 'CDB vs. LCI/LCA e Tesouro Selic',
    description: 'Compare renda fixa com IR regressivo e descubra a taxa exata de equivalência.',
    category: 'Investimentos',
  },
};

export const CALCULATOR_SEO_BLOCKS: Readonly<Record<string, CalculatorSeoBlock>> = {
  'juros-compostos': {
    related: ['renda-fixa', 'independencia-financeira', 'fundos-imobiliarios'],
    faqs: [
      {
        question: 'Qual a diferença entre juros simples e juros compostos?',
        answer:
          'Nos juros simples, a taxa incide apenas sobre o capital inicial. Nos juros compostos, os rendimentos de cada período são incorporados ao saldo e passam a gerar novos rendimentos nos meses seguintes, criando um crescimento exponencial no longo prazo.',
      },
      {
        question: 'Como converter taxa de juros anual para mensal corretamente?',
        answer:
          'A conversão exata em regime composto usa a fórmula da taxa equivalente: i_mensal = (1 + i_anual)^(1/12) - 1. Dividir a taxa anual por 12 superestima o ganho efetivo, por isso a calculadora utiliza a equivalência composta oficial.',
      },
      {
        question: 'Os aportes mensais entram no cálculo de juros desde qual mês?',
        answer:
          'No modelo padrão de aportes postecipados, o capital inicial rende desde o primeiro mês e cada aporte mensal passa a render juros compostos nos períodos subsequentes, refletindo como funcionam aplicações recorrentes mensais.',
      },
    ],
  },
  'reserva-emergencia': {
    related: ['renda-fixa', 'regra-50-30-20', 'juros-compostos'],
    faqs: [
      {
        question: 'Quantos meses de despesas devo guardar na reserva de emergência?',
        answer:
          'A referência de mercado considera 3 meses de custos essenciais para servidores públicos estáveis, 6 meses para profissionais CLT e 12 meses para autônomos, freelancers, MEI ou empresários com renda variável.',
      },
      {
        question: 'Devo calcular a reserva sobre o salário ou sobre o custo fixo mensal?',
        answer:
          'A reserva de emergência deve cobrir seus custos fixos essenciais mensais (moradia, alimentação, saúde, contas básicas e compromissos inadiáveis), e não necessariamente todo o salário bruto ou gastos supérfluos.',
      },
      {
        question: 'Onde deixar a reserva de emergência rendendo com segurança?',
        answer:
          'A prioridade da reserva é liquidez diária e baixíssimo risco, como Tesouro Selic ou CDB de liquidez diária pagando pelo menos 100% do CDI em instituição sólida com cobertura do FGC.',
      },
    ],
  },
  'imposto-de-renda': {
    related: ['clt-vs-pj', 'regra-50-30-20', 'margem-de-lucro'],
    faqs: [
      {
        question: 'Qual a diferença entre alíquota nominal e alíquota efetiva do IRRF?',
        answer:
          'A alíquota nominal (7,5% a 27,5%) é aplicada apenas sobre a parcela do salário que ultrapassa cada faixa da tabela progressiva. Já a alíquota efetiva mostra o percentual real de imposto pago em relação ao seu rendimento bruto total.',
      },
      {
        question: 'Quando compensa usar o desconto simplificado em vez das deduções legais?',
        answer:
          'O desconto simplificado mensal substitui todas as deduções legais (INSS, dependentes e pensão) por um valor fixo. Ele vale a pena sempre que a soma das suas deduções legais for menor que esse desconto padrão — a calculadora compara os dois automaticamente.',
      },
      {
        question: 'O INSS é descontado antes do cálculo do Imposto de Renda?',
        answer:
          'Sim. No método de deduções legais, a contribuição previdenciária oficial (INSS) é abatida da renda bruta junto com dependentes e pensão alimentícia judicial para formar a base de cálculo do IRRF.',
      },
    ],
  },
  'fundos-imobiliarios': {
    related: ['juros-compostos', 'independencia-financeira', 'renda-fixa'],
    faqs: [
      {
        question: 'O que é o Número Mágico (Magic Number) nos Fundos Imobiliários?',
        answer:
          'O Número Mágico é a quantidade mínima de cotas de um FII necessária para que os dividendos mensais recebidos sejam suficientes para comprar pelo menos 1 nova cota do mesmo fundo sem precisar tirar dinheiro do bolso.',
      },
      {
        question: 'Os dividendos de FIIs são realmente isentos de Imposto de Renda?',
        answer:
          'Sim. Para pessoas físicas, os rendimentos distribuídos por Fundos Imobiliários negociados em bolsa que atendem aos critérios da Lei 11.033/04 são isentos de IR. Já o ganho de capital na venda das cotas com lucro tem alíquota de 20%.',
      },
      {
        question: 'O Dividend Yield (DY) passado garante os mesmos rendimentos no futuro?',
        answer:
          'Não. O DY de 12 meses reflete o histórico recente do fundo e pode variar conforme a taxa Selic, inflação (IPCA), vacância dos imóveis e inadimplência da carteira. Use o simulador como projeção educacional.',
      },
    ],
  },
  financiamento: {
    related: ['juros-compostos', 'regra-50-30-20', 'reserva-emergencia'],
    faqs: [
      {
        question: 'Como funciona o financiamento pela Tabela Price?',
        answer:
          'Na Tabela Price (Sistema Francês de Amortização), todas as parcelas têm o mesmo valor fixo do início ao fim. Nos primeiros meses a maior parte da prestação paga juros, e ao longo do prazo a amortização do saldo devedor cresce progressivamente.',
      },
      {
        question: 'Como descobrir a taxa de juros embutida em um financiamento?',
        answer:
          'Selecione o modo "Taxa de Juros" na calculadora e informe o valor financiado, o número de meses e o valor da parcela oferecida. O simulador resolve numericamente a taxa mensal efetiva embutida no contrato.',
      },
      {
        question: 'Posso antecipar parcelas e obter desconto nos juros?',
        answer:
          'Sim. Pelo Código de Defesa do Consumidor, você tem direito à liquidação ou amortização antecipada de financiamentos com redução proporcional dos juros futuros ainda não incorridos.',
      },
    ],
  },
  'margem-de-lucro': {
    related: ['clt-vs-pj', 'imposto-de-renda', 'financiamento'],
    faqs: [
      {
        question: 'Qual a diferença entre margem de lucro e markup?',
        answer:
          'A margem de lucro mede quanto do preço final de venda sobra como lucro (Lucro ÷ Preço de Venda) e nunca chega a 100%. Já o markup é o índice aplicado sobre o custo do produto para formar o preço de venda e pode facilmente passar de 100%.',
      },
      {
        question: 'Por que somar 30% sobre o custo não gera 30% de margem de lucro?',
        answer:
          'Se um produto custa R$ 100 e você vende por R$ 130 (markup de 30%), o lucro de R$ 30 dividido pelo preço de venda (R$ 130) resulta em uma margem real de 23,08%. Para obter 30% de margem real, o preço correto é R$ 142,86.',
      },
      {
        question: 'Impostos e taxas de cartão devem entrar no cálculo do preço?',
        answer:
          'Sim. Para uma precificação saudável, inclua todos os custos diretos unitários (compra, frete, embalagem) e considere impostos sobre a nota fiscal e taxas de meio de pagamento ao definir a margem bruta desejada.',
      },
    ],
  },
  'regra-50-30-20': {
    related: ['reserva-emergencia', 'juros-compostos', 'financiamento'],
    faqs: [
      {
        question: 'Como funciona a regra 50/30/20 no orçamento pessoal?',
        answer:
          'O método propõe dividir sua renda líquida mensal em três fatias: até 50% para necessidades essenciais (moradia, contas, alimentação), até 30% para desejos e estilo de vida (lazer, restaurantes, assinaturas) e no mínimo 20% para investimentos ou quitação de dívidas.',
      },
      {
        question: 'Devo aplicar a regra 50/30/20 sobre o salário bruto ou líquido?',
        answer:
          'Sempre sobre a renda líquida — o valor que efetivamente cai na sua conta após descontos de INSS, Imposto de Renda e benefícios retidos em folha. Se você tem dívidas, os 20% devem priorizar quitá-las antes de investir.',
      },
      {
        question: 'E se meus custos essenciais passarem de 50% da renda?',
        answer:
          'Isso é muito comum em cidades com alto custo de moradia. Use a divisão 50/30/20 como bússola: se os essenciais ocupam 60%, reduza temporariamente os desejos para 20% a fim de preservar sua capacidade de poupar ou investir.',
      },
    ],
  },
  'independencia-financeira': {
    related: ['juros-compostos', 'fundos-imobiliarios', 'renda-fixa'],
    faqs: [
      {
        question: 'O que é o Número FIRE e como funciona a Regra dos 4%?',
        answer:
          'O Número FIRE é o patrimônio investido necessário para cobrir seu custo de vida indefinidamente por meio de retiradas sustentáveis. Pela Regra dos 4% (Trinity Study), equivale a 25 vezes o seu gasto anual (ou 300 vezes o gasto mensal).',
      },
      {
        question: 'Por que usar rentabilidade real acima da inflação no cálculo FIRE?',
        answer:
          'Usar a rentabilidade real (já descontando a inflação, como IPCA + 6% a.a.) garante que o patrimônio projetado e a renda passiva mensal sejam expressos no poder de compra de hoje, sem distorção inflacionária.',
      },
      {
        question: 'A Regra dos 4% funciona no Brasil?',
        answer:
          'No Brasil, os juros reais costumam ser historicamente mais altos, mas há maior volatilidade e risco tributário. Investidores mais conservadores costumam testar taxas seguras de retirada (SWR) entre 3,5% e 4% ao ano na tabela de sensibilidade.',
      },
    ],
  },
  'clt-vs-pj': {
    related: ['imposto-de-renda', 'reserva-emergencia', 'margem-de-lucro'],
    faqs: [
      {
        question: 'Quanto um PJ precisa faturar para empatar com um salário CLT?',
        answer:
          'Depende dos benefícios CLT (VR/VA, plano de saúde, PLR, FGTS), do regime tributário PJ e da provisão de férias. Em geral, no Simples Nacional Anexo III (Fator R), o ponto de equilíbrio fica entre 1,25x e 1,55x o salário bruto CLT.',
      },
      {
        question: 'Como funciona o Fator R no Simples Nacional para PJ?',
        answer:
          'Atividades de prestação de serviços intelectuais sujeitas ao Anexo V (alíquota inicial de 15,5%) podem migrar para o Anexo III (a partir de 6%) quando a folha de pagamento / pró-labore representa pelo menos 28% do faturamento bruto.',
      },
      {
        question: 'O FGTS deve entrar na comparação entre CLT e PJ?',
        answer:
          'Sim, pois o empregador deposita 8% do salário bruto mensalmente em uma conta vinculada ao trabalhador (sem descontar do salário). Como o FGTS tem restrições de saque, o comparador permite ligar ou desligar esse item com um clique.',
      },
    ],
  },
  'renda-fixa': {
    related: ['juros-compostos', 'reserva-emergencia', 'fundos-imobiliarios'],
    faqs: [
      {
        question: 'Quanto uma LCI ou LCA precisa pagar para vencer um CDB de 110% do CDI?',
        answer:
          'Depende do prazo da tabela regressiva de Imposto de Renda. Em 1 ano (IR de 17,5% após 360 dias), um CDB a 110% do CDI equivale a uma LCI/LCA de 90,75% do CDI. Acima de 720 dias (IR de 15%), a equivalência sobe para cerca de 93,5% do CDI.',
      },
      {
        question: 'Como funciona a taxa de custódia da B3 no Tesouro Selic?',
        answer:
          'Investidores pessoa física têm isenção total da taxa de custódia da B3 para aplicações de até R$ 10.000 no Tesouro Selic. Sobre o saldo que exceder R$ 10.000, incide 0,20% ao ano.',
      },
      {
        question: 'Qual a diferença de carência e risco entre CDB e LCI/LCA?',
        answer:
          'CDB, LCI e LCA contam com a mesma garantia do FGC (até R$ 250 mil por CPF e instituição, teto de R$ 1 milhão a cada 4 anos). A principal diferença prática é a liquidez: LCI e LCA têm prazo mínimo de carência de 9 meses (270 dias), enquanto muitos CDBs oferecem liquidez diária.',
      },
    ],
  },
};
