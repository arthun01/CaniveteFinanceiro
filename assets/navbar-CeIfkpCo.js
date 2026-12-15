(function(){const r=document.createElement("link").relList;if(r&&r.supports&&r.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))a(i);new MutationObserver(i=>{for(const c of i)if(c.type==="childList")for(const d of c.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&a(d)}).observe(document,{childList:!0,subtree:!0});function e(i){const c={};return i.integrity&&(c.integrity=i.integrity),i.referrerPolicy&&(c.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?c.credentials="include":i.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function a(i){if(i.ep)return;i.ep=!0;const c=e(i);fetch(i.href,c)}})();const ee=[{id:"todas",label:"Todas"},{id:"investimentos",label:"Investimentos"},{id:"orcamento",label:"Orçamento"},{id:"credito-negocios",label:"Crédito & Negócios"}],D=[{id:"juros-compostos",href:"./juros-compostos/",title:"Calculadora de Juros Compostos",shortTitle:"Juros Compostos",category:"investimentos",categoryLabel:"Investimentos",tagline:"Projeção patrimonial com aportes mensais e curva exponencial",description:"Simule o efeito multiplicador do tempo e dos aportes recorrentes. Compare o capital investido com os juros acumulados em gráficos interativos e tabela detalhada.",highlights:["Aporte inicial, aportes mensais e taxas mensais ou anuais","Gráficos de composição patrimonial e evolução ao longo do tempo","Tabela completa com alternância mês a mês e ano a ano"],keywords:["juros","compostos","investir","investimentos","aporte","rendimento","patrimonio","selic","cdi","tesouro","cdb","longo prazo"],previewType:"compound-curve"},{id:"reserva-emergencia",href:"./reserva-emergencia/",title:"Calculadora de Reserva de Emergência",shortTitle:"Reserva de Emergência",category:"orcamento",categoryLabel:"Orçamento",tagline:"Meta ideal de segurança para CLT, Servidor ou Autônomo",description:"Descubra o colchão financeiro ideal para o seu perfil profissional e calcule em quantos meses você atinge 100% da meta com sua capacidade mensal de poupança.",highlights:["Cobertura personalizada de 3, 6 ou 12 meses de custo fixo","Estimativa real de tempo até completar sua reserva","Visualização do progresso e cronograma de acúmulo"],keywords:["reserva","emergencia","seguranca","clt","mei","autonomo","servidor","custo fixo","poupanca","colchao","protecao"],previewType:"emergency-tiers"},{id:"imposto-de-renda",href:"./imposto-de-renda/",title:"Calculadora de Imposto de Renda (IRRF)",shortTitle:"Imposto de Renda",category:"credito-negocios",categoryLabel:"Crédito & Negócios",tagline:"Retenção na fonte, INSS, deduções legais e alíquota efetiva",description:"Apure o imposto retido na fonte a partir da sua renda bruta com tabela progressiva atualizada, comparando deduções legais com o desconto simplificado.",highlights:["Cálculo de INSS, dependentes, pensão, saúde e educação","Desconto simplificado versus deduções legais passo a passo","Auditoria transparente em 3 tabelas contábeis detalhadas"],keywords:["imposto","renda","irrf","irpf","inss","salario","desconto","receita","dependente","deducao","aliquota","tributos"],previewType:"tax-brackets"},{id:"fundos-imobiliarios",href:"./fundos-imobiliarios/",title:"Simulador de Fundos Imobiliários (FIIs)",shortTitle:"Fundos Imobiliários",category:"investimentos",categoryLabel:"Investimentos",tagline:"Efeito bola de neve, dividendos isentos e Magic Number",description:"Projete o reinvestimento mensal de proventos de FIIs ao longo de 24 meses e descubra o Número Mágico de cotas para o fundo comprar novas cotas sozinho.",highlights:["Cálculo automático do Magic Number (ponto de autossuficiência)","Simulação mês a mês com reinvestimento integral de dividendos","Gráfico de cotas compradas do bolso versus via proventos"],keywords:["fii","fiis","fundos","imobiliarios","dividendos","proventos","cotas","renda passiva","bola de neve","magic number","numero magico","isento"],previewType:"fii-snowball"},{id:"financiamento",href:"./financiamento/",title:"Financiamento com Prestações Fixas",shortTitle:"Financiamento Price",category:"credito-negocios",categoryLabel:"Crédito & Negócios",tagline:"Tabela Price (Banco Central) com resolução de 4 variáveis",description:"Preencha quaisquer 3 dados entre valor financiado, prestação, prazo e taxa de juros para descobrir o 4º valor, o custo total de juros e a tabela de amortização.",highlights:["Fórmula oficial do Banco Central (Sistema Francês / Price)","Descubra taxa real embutida, parcela, prazo ou valor financiado","Cronograma de amortização mês a mês com juros e saldo devedor"],keywords:["financiamento","parcela","prestacao","price","banco central","veiculo","carro","imovel","emprestimo","cdc","taxa","amortizacao","credito"],previewType:"price-amortization"},{id:"margem-de-lucro",href:"./margem-de-lucro/",title:"Calculadora de Margem de Lucro & Markup",shortTitle:"Margem de Lucro",category:"credito-negocios",categoryLabel:"Crédito & Negócios",tagline:"Formação de preço de venda, lucro bruto e tabela de faixas",description:"Precifique produtos e serviços com precisão: calcule a margem real sobre a venda, o markup multiplicador, alertas de prejuízo e cenários de 10% a 80%.",highlights:["Separação clara entre margem sobre venda e markup sobre custo","Alertas visuais automáticos para vendas com prejuízo","Tabela de sensibilidade pronta para múltiplas faixas de margem"],keywords:["margem","lucro","markup","preco","venda","custo","precificacao","loja","negocio","produto","comercio","empresa"],previewType:"profit-margin"},{id:"regra-50-30-20",href:"./regra-50-30-20/",title:"Calculadora da Regra 50/30/20",shortTitle:"Regra 50/30/20",category:"orcamento",categoryLabel:"Orçamento",tagline:"Divisão equilibrada do salário, lista de gastos e PDF A4",description:"Organize sua renda líquida em 50% necessidades, 30% desejos e 20% investimentos ou quitação de dívidas. Cadastre gastos reais, compare com a meta e exporte em PDF.",highlights:["Bloco interativo para rabiscar gastos reais com barras de limite","Gráfico comparativo de meta ideal versus orçamento realizado","Projeção acumulada de 12 meses + exportação executiva em PDF"],keywords:["50","30","20","50/30/20","503020","orcamento","salario","gastos","despesas","pdf","dividas","planejamento","fixos","variaveis"],previewType:"budget-503020"},{id:"independencia-financeira",href:"./independencia-financeira/",title:"Calculadora de Independência Financeira (FIRE)",shortTitle:"Independência (FIRE)",category:"investimentos",categoryLabel:"Investimentos",tagline:"Número FIRE, Regra dos 4% (Trinity Study) e anos até viver de renda",description:"Descubra o patrimônio necessário para cobrir seu custo de vida com retiradas sustentáveis em valores reais. Simule aportes, compare taxas de retirada (3% a 5%) e veja o ano previsto da sua liberdade financeira.",highlights:["Cálculo do Número FIRE com Taxa Segura de Retirada (SWR) ajustável","Projeção em valores reais (acima da inflação) + linha de meta no gráfico","Tabela interativa de sensibilidade (3% a 5%) e comparação Cenário A vs. B"],keywords:["fire","independencia","financeira","aposentadoria","viver de renda","regra dos 4%","4%","trinity","swr","taxa segura","retirada","patrimonio","renda passiva","liberdade"],previewType:"fire-milestone"}];function te(t){switch(t){case"compound-curve":return`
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
      `;case"emergency-tiers":return`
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
      `;case"tax-brackets":return`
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
      `;case"fii-snowball":return`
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
      `;case"price-amortization":return`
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
      `;case"profit-margin":return`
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
      `;case"budget-503020":return`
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
      `;case"fire-milestone":return`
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
      `}}const q={home:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>',"juros-compostos":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline><polyline points="16 7 22 7 22 13"></polyline></svg>',"reserva-emergencia":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>',"imposto-de-renda":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line><line x1="7" y1="15" x2="7.01" y2="15"></line><line x1="11" y1="15" x2="13" y2="15"></line></svg>',"fundos-imobiliarios":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><line x1="9" y1="6" x2="9" y2="6.01"></line><line x1="15" y1="6" x2="15" y2="6.01"></line><line x1="9" y1="10" x2="9" y2="10.01"></line><line x1="15" y1="10" x2="15" y2="10.01"></line><line x1="9" y1="14" x2="9" y2="14.01"></line><line x1="15" y1="14" x2="15" y2="14.01"></line></svg>',financiamento:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"></path><path d="M3 10h18"></path><path d="M5 6l7-3 7 3"></path><path d="M4 10v11"></path><path d="M20 10v11"></path><path d="M8 14v4"></path><path d="M12 14v4"></path><path d="M16 14v4"></path></svg>',"margem-de-lucro":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="5" x2="5" y2="19"></line><circle cx="6.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle></svg>',"regra-50-30-20":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>',"independencia-financeira":'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>'},w={pdf:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>',image:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>',compare:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"></path></svg>',share:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>',clear:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',themeDark:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',themeLight:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>',donate:'<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',legal:'<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="M9 12l2 2 4-4"></path></svg>',github:'<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"></path></svg>'};function h(t){return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function H(){var a;const t=document.querySelector("nav.navbar"),r=t==null?void 0:t.dataset.root;if(r)return r;const e=(a=document.querySelector("a.logo"))==null?void 0:a.getAttribute("href");return e&&e.replace(/\/$/,"")||"."}function G(){const t=document.querySelector(".mobile-nav-link.active[data-nav]");return(t==null?void 0:t.dataset.nav)||"home"}function V(t,r){const e=t.href.replace(/^\.\//,"");return`${r}/${e}`}function W(){return typeof navigator>"u"?!1:/Mac|iPhone|iPad|iPod/i.test(navigator.platform||navigator.userAgent)}let R=!1;function K(){if(R)return;R=!0;const t=document.getElementById("open-cmd-palette-btn"),r=document.getElementById("cmd-trigger-kbd");r&&(r.textContent=W()?"⌘K":"Ctrl K");const e=document.createElement("div");e.id="cmd-palette-backdrop",e.className="cmd-palette-backdrop",e.hidden=!0,e.innerHTML=`
    <div
      class="cmd-palette-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida e comandos"
    >
      <div class="cmd-palette-header">
        <span class="cmd-palette-search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </span>
        <input
          type="text"
          id="cmd-palette-input"
          class="cmd-palette-input"
          placeholder="Buscar calculadora ou ação rápida..."
          autocomplete="off"
          spellcheck="false"
          aria-label="Buscar calculadora ou ação rápida"
          aria-autocomplete="list"
          aria-controls="cmd-palette-list"
        />
        <button type="button" class="cmd-palette-esc-btn" id="cmd-palette-close" aria-label="Fechar busca rápida">
          <kbd>ESC</kbd>
        </button>
      </div>

      <div id="cmd-palette-list" class="cmd-palette-list" role="listbox" aria-label="Resultados"></div>

      <div class="cmd-palette-footer">
        <div class="cmd-palette-hints" aria-hidden="true">
          <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
          <span><kbd>↵</kbd> executar</span>
          <span><kbd>esc</kbd> fechar</span>
        </div>
        <span class="cmd-palette-count" id="cmd-palette-count"></span>
      </div>
    </div>
  `,document.body.appendChild(e);const a=e.querySelector("#cmd-palette-input"),i=e.querySelector("#cmd-palette-list"),c=e.querySelector("#cmd-palette-close"),d=e.querySelector("#cmd-palette-count");let p=!1,l=0,u=[],C=null;function B(){const o=H(),g=G(),n=[];if(g!=="home"){const s="Início — Portal de Ferramentas",v="Voltar para o hub com todas as calculadoras";n.push({id:"nav-home",group:"calculadoras",title:s,subtitle:v,badge:"Hub",iconSvg:q.home,titleNorm:h(s),searchText:h(`${s} ${v} home inicio portal hub menu principal voltar`),run:()=>{window.location.href=`${o}/`}})}D.forEach(s=>{const v=s.id===g;n.push({id:`tool-${s.id}`,group:"calculadoras",title:s.shortTitle,subtitle:s.tagline,badge:v?"Atual":s.categoryLabel,isCurrent:v,iconSvg:q[s.id]||q["juros-compostos"],titleNorm:h(`${s.shortTitle} ${s.title}`),searchText:h(`${s.shortTitle} ${s.title} ${s.tagline} ${s.categoryLabel} ${s.keywords.join(" ")}`),run:()=>{if(v){m();return}window.location.href=V(s,o)}})});const S=document.getElementById("btn-export-pdf");if(S){const s="Exportar Relatório em PDF (A4)",v="Gerar documento executivo pronto para impressão ou salvar em PDF";n.push({id:"action-export-pdf",group:"acoes",title:s,subtitle:v,badge:"Ação",iconSvg:w.pdf,titleNorm:h(s),searchText:h(`${s} ${v} imprimir print relatorio baixar salvar documento`),run:()=>{m(),window.setTimeout(()=>S.click(),60)}})}const L=document.getElementById("btn-share-card");if(L){const s="Baixar Imagem Resumo (WhatsApp / Stories)",v="Gerar cartão visual em PNG 1:1 ou 9:16 direto no navegador";n.push({id:"action-share-card",group:"acoes",title:s,subtitle:v,badge:"PNG",iconSvg:w.image,titleNorm:h(s),searchText:h(`${s} ${v} imagem card cartao png whatsapp stories instagram status foto baixar resumo`),run:()=>{m(),window.setTimeout(()=>L.click(),50)}})}const y=document.getElementById("btn-pin-scenario"),b=document.getElementById("btn-clear-scenario");if(y&&!y.hidden){const s="Fixar Cenário A para Comparação",v="Congelar os resultados atuais e comparar deltas ao vivo no Cenário B";n.push({id:"action-pin-scenario",group:"acoes",title:s,subtitle:v,badge:"A vs. B",iconSvg:w.compare,titleNorm:h(s),searchText:h(`${s} ${v} comparar cenario a b fixar delta diferenca referencia`),run:()=>{m(),y.click()}})}else if(b&&!b.hidden){const s="Encerrar Comparação Cenário A vs. B",v="Desfixar o Cenário A e ocultar os badges de diferença";n.push({id:"action-clear-scenario",group:"acoes",title:s,subtitle:v,badge:"A vs. B",iconSvg:w.compare,titleNorm:h(s),searchText:h(`${s} ${v} comparar cenario a b encerrar limpar desfixar`),run:()=>{m(),b.click()}})}const I=document.getElementById("btn-share-link");if(I){const s="Compartilhar Link da Simulação",v="Copiar URL preenchida com os parâmetros atuais";n.push({id:"action-share-link",group:"acoes",title:s,subtitle:v,badge:"Ação",iconSvg:w.share,titleNorm:h(s),searchText:h(`${s} ${v} copiar url link whatsapp enviar simulacao`),run:()=>{m(),window.setTimeout(()=>I.click(),40)}})}const M=document.getElementById("btn-clear");if(M){const s="Limpar / Resetar Campos",v="Zerar a simulação atual e começar do zero";n.push({id:"action-clear",group:"acoes",title:s,subtitle:v,badge:"Ação",iconSvg:w.clear,titleNorm:h(s),searchText:h(`${s} ${v} zerar apagar reiniciar formulario`),run:()=>{m(),M.click()}})}const N=document.documentElement.getAttribute("data-theme")||"light",x=N==="dark"?"Ativar Modo Claro":"Ativar Modo Escuro";n.push({id:"action-toggle-theme",group:"acoes",title:x,subtitle:"Alternar aparência entre tema claro e escuro com transição fluida",badge:"Tema",iconSvg:N==="dark"?w.themeLight:w.themeDark,titleNorm:h(x),searchText:h(`${x} tema dark light modo escuro claro aparencia lua sol cor`),run:()=>{const s=document.querySelector(".navbar .theme-toggle-btn");m(),O(s)}});const $=document.getElementById("open-donate-btn");if($){const s="Apoiar o Projeto (Pix)",v="Contribuir para manter o CaniveteFinanceiro gratuito e sem anúncios";n.push({id:"action-donate",group:"acoes",title:s,subtitle:v,badge:"Comunidade",iconSvg:w.donate,titleNorm:h(s),searchText:h(`${s} ${v} doar doacao cafe pix patrocinar ajudar`),run:()=>{m(),$.click()}})}return n.push({id:"action-github",group:"acoes",title:"Ver Código-Fonte no GitHub",subtitle:"Abrir repositório aberto do CaniveteFinanceiro em nova aba",badge:"Open Source",iconSvg:w.github,titleNorm:h("Ver Codigo-Fonte no GitHub"),searchText:h("github codigo fonte open source repositorio git"),run:()=>{m(),window.open("https://github.com/arthun01/CaniveteFinanceiro","_blank","noopener,noreferrer")}}),n.push({id:"action-privacy",group:"acoes",title:"Política de Privacidade",subtitle:"Processamento 100% local no navegador e zero coleta de dados",badge:"Legal",iconSvg:w.legal,titleNorm:h("Politica de Privacidade"),searchText:h("privacidade politica dados lgpd cookies localstorage legal"),run:()=>{window.location.href=`${o}/privacidade/`}}),n.push({id:"action-terms",group:"acoes",title:"Termos de Uso",subtitle:"Caráter educacional das simulações e condições gerais",badge:"Legal",iconSvg:w.legal,titleNorm:h("Termos de Uso"),searchText:h("termos de uso condicoes legal aviso responsabilidade"),run:()=>{window.location.href=`${o}/termos/`}}),n}function f(o,g){const n=h(g);if(!n)return o;const S=n.split(/\s+/).filter(Boolean);return o.filter(y=>S.every(b=>y.searchText.includes(b))).sort((y,b)=>{const I=y.titleNorm.startsWith(n)?2:y.titleNorm.includes(n)?1:0;return(b.titleNorm.startsWith(n)?2:b.titleNorm.includes(n)?1:0)-I})}function T(){var N;const o=B();if(u=f(o,a.value),l>=u.length&&(l=0),u.length===0){i.innerHTML=`
        <div class="cmd-palette-empty">
          <p class="cmd-palette-empty-title">Nenhum resultado para "${j(a.value.trim())}"</p>
          <p class="cmd-palette-empty-sub">Tente buscar por "juros", "fii", "irrf", "pdf", "tema" ou "pix".</p>
        </div>
      `,d.textContent="0 resultados";return}const g=u.filter(x=>x.group==="calculadoras"),n=u.filter(x=>x.group==="acoes"),y=a.value.trim().length>0&&((N=u[0])==null?void 0:N.group)==="acoes"?[{label:"Ações Rápidas",items:n},{label:"Calculadoras",items:g}]:[{label:"Calculadoras",items:g},{label:"Ações Rápidas",items:n}];u=y.flatMap(x=>x.items);let b="",I=0;y.forEach(x=>{x.items.length!==0&&(b+=`<div class="cmd-palette-group-label">${x.label}</div>`,x.items.forEach($=>{b+=k($,I,I===l),I++}))}),i.innerHTML=b,d.textContent=u.length===1?"1 opção":`${u.length} opções`;const M=i.querySelector(".cmd-palette-item.is-active");M?a.setAttribute("aria-activedescendant",M.id):a.removeAttribute("aria-activedescendant")}function k(o,g,n){const S=o.isCurrent?"cmd-item-badge is-current":"cmd-item-badge";return`
      <button
        type="button"
        id="cmd-opt-${g}"
        class="cmd-palette-item${n?" is-active":""}"
        role="option"
        aria-selected="${n?"true":"false"}"
        data-cmd-idx="${g}"
      >
        <span class="cmd-item-icon" aria-hidden="true">${o.iconSvg}</span>
        <span class="cmd-item-body">
          <span class="cmd-item-title">${j(o.title)}</span>
          <span class="cmd-item-sub">${j(o.subtitle)}</span>
        </span>
        ${o.badge?`<span class="${S}">${j(o.badge)}</span>`:""}
        <span class="cmd-item-enter" aria-hidden="true">↵</span>
      </button>
    `}function A(o,g=!0){if(u.length===0)return;const n=u.length;l=(o%n+n)%n,i.querySelectorAll(".cmd-palette-item").forEach((L,y)=>{const b=y===l;L.classList.toggle("is-active",b),L.setAttribute("aria-selected",b?"true":"false"),b&&(a.setAttribute("aria-activedescendant",L.id),g&&L.scrollIntoView({block:"nearest"}))})}function P(){var o,g;p||(p=!0,C=document.activeElement,(o=document.getElementById("mobile-menu"))==null||o.classList.remove("open"),(g=document.getElementById("mobile-menu-backdrop"))==null||g.classList.remove("open"),a.value="",l=0,T(),e.hidden=!1,window.requestAnimationFrame(()=>{e.classList.add("is-open")}),document.body.style.overflow="hidden",window.setTimeout(()=>{a.focus()},20))}function m(o=!0){if(!p)return;p=!1,e.classList.remove("is-open"),document.body.style.overflow="";const g=typeof window<"u"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,n=()=>{p||(e.hidden=!0)};g?n():window.setTimeout(n,160),o&&C&&typeof C.focus=="function"&&C.focus()}function E(o){const g=u[o];g&&g.run()}t==null||t.addEventListener("click",()=>{P()}),c.addEventListener("click",()=>m()),e.addEventListener("click",o=>{o.target===e&&m()}),a.addEventListener("input",()=>{l=0,T()}),a.addEventListener("keydown",o=>{o.key==="ArrowDown"?(o.preventDefault(),A(l+1,!0)):o.key==="ArrowUp"?(o.preventDefault(),A(l-1,!0)):o.key==="Enter"?(o.preventDefault(),E(l)):o.key==="Escape"&&(o.preventDefault(),m())}),i.addEventListener("click",o=>{const g=o.target.closest(".cmd-palette-item");if(!g)return;const n=Number(g.dataset.cmdIdx);Number.isFinite(n)&&E(n)}),i.addEventListener("mousemove",o=>{const g=o.target.closest(".cmd-palette-item");if(!g)return;const n=Number(g.dataset.cmdIdx);Number.isFinite(n)&&n!==l&&A(n,!1)}),document.addEventListener("keydown",o=>{if((o.ctrlKey||o.metaKey)&&o.key.toLowerCase()==="k"){o.preventDefault(),p?m():P();return}o.key==="Escape"&&p&&(o.preventDefault(),m())})}function j(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}let z=!1;function U(){const t=document.querySelector(".navbar-wrapper");if(!t)return;const r=()=>{t.classList.toggle("is-scrolled",window.scrollY>18)};window.addEventListener("scroll",r,{passive:!0}),r()}function _(){const t=document.querySelector(".mobile-nav-link.active[data-nav]"),r=t==null?void 0:t.dataset.nav;if(!r||r==="home")return;const e=document.querySelector(".hero, .hero-section");if(!e||e.querySelector(".page-breadcrumb"))return;const a=D.find(p=>p.id===r);if(!a)return;const i=document.querySelector("nav.navbar"),c=(i==null?void 0:i.dataset.root)||"..",d=document.createElement("nav");d.className="page-breadcrumb",d.setAttribute("aria-label","Navegação estrutural"),d.innerHTML=`
    <a href="${c}/" class="breadcrumb-link">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
      <span>Início</span>
    </a>
    <span class="breadcrumb-sep" aria-hidden="true">/</span>
    <span class="breadcrumb-cat">${a.categoryLabel}</span>
    <span class="breadcrumb-sep" aria-hidden="true">/</span>
    <span class="breadcrumb-current" aria-current="page">${a.shortTitle}</span>
  `,e.insertBefore(d,e.firstChild)}function J(){const t=document.querySelector(".calculator-form-card .form-actions");if(!t||t.querySelector(".action-dropdown"))return;const r=t.querySelector("#btn-share-link"),e=t.querySelector("#btn-share-card"),a=t.querySelector("#btn-export-pdf"),i=[];if(r&&i.push({btn:r,label:"Copiar Link",desc:"URL preenchida com a simulação"}),e&&i.push({btn:e,label:"Imagem PNG",desc:"Card resumo WhatsApp e Stories"}),a&&i.push({btn:a,label:"Exportar PDF",desc:"Relatório executivo em folha A4"}),i.length<2)return;const c=document.createElement("div");c.className="action-dropdown";const d=document.createElement("button");d.type="button",d.className="btn btn-secondary action-dropdown-trigger",d.setAttribute("aria-haspopup","menu"),d.setAttribute("aria-expanded","false"),d.innerHTML=`
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
      <polyline points="16 6 12 2 8 6"></polyline>
      <line x1="12" y1="2" x2="12" y2="15"></line>
    </svg>
    <span>Compartilhar / Exportar</span>
    <svg class="action-dropdown-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  `;const p=document.createElement("div");p.className="action-dropdown-menu",p.setAttribute("role","menu"),p.hidden=!0;const l=i[0].btn;t.insertBefore(c,l),c.appendChild(d),c.appendChild(p);let u=!1;const C=()=>{u&&(u=!1,c.classList.remove("is-open"),d.setAttribute("aria-expanded","false"),p.hidden=!0)},B=()=>{u||(u=!0,p.hidden=!1,c.classList.add("is-open"),d.setAttribute("aria-expanded","true"))};i.forEach(({btn:f,label:T,desc:k})=>{const A=f.querySelector("svg"),P=A?A.outerHTML:"";f.classList.remove("btn","btn-secondary"),f.classList.add("action-dropdown-item"),f.setAttribute("role","menuitem"),f.innerHTML=`
      <span class="action-dropdown-item-icon" aria-hidden="true">${P}</span>
      <span class="action-dropdown-item-text">
        <span class="action-dropdown-item-title">${T}</span>
        <span class="action-dropdown-item-desc">${k}</span>
      </span>
    `,f.addEventListener("click",()=>{C()}),p.appendChild(f)}),d.addEventListener("click",f=>{f.stopPropagation(),u?C():B()}),document.addEventListener("click",f=>{u&&!c.contains(f.target)&&C()}),document.addEventListener("keydown",f=>{f.key==="Escape"&&u&&(C(),d.focus())})}function Z(){const t=document.querySelectorAll(".table-container, .table-wrapper");t.length!==0&&t.forEach(r=>{var c,d;if((c=r.parentElement)!=null&&c.classList.contains("table-scroll-frame"))return;const e=document.createElement("div");e.className="table-scroll-frame",(d=r.parentNode)==null||d.insertBefore(e,r),e.appendChild(r);const a=()=>{const p=r.scrollWidth-r.clientWidth;if(p<=2){e.classList.remove("has-scroll-left","has-scroll-right");return}e.classList.toggle("has-scroll-left",r.scrollLeft>6),e.classList.toggle("has-scroll-right",r.scrollLeft<p-6)};if(r.addEventListener("scroll",a,{passive:!0}),window.addEventListener("resize",a,{passive:!0}),typeof ResizeObserver<"u"){const p=new ResizeObserver(a);p.observe(r);const l=r.querySelector("table");l&&p.observe(l)}new MutationObserver(()=>{window.requestAnimationFrame(a)}).observe(r,{childList:!0,subtree:!0}),window.requestAnimationFrame(a)})}function Y(){z||(z=!0,U(),_(),J(),Z())}function ie(t){var c,d;if(t.length===0)return;const r=document.querySelector(".calculator-form-card .form-actions");if(!r||(c=r.parentElement)!=null&&c.querySelector(".preset-chips-bar"))return;const e=document.createElement("div");e.className="preset-chips-bar",e.setAttribute("role","group"),e.setAttribute("aria-label","Exemplos rápidos de simulação");const a=document.createElement("span");a.className="preset-chips-label",a.textContent="Exemplos rápidos:",e.appendChild(a);const i=document.createElement("div");i.className="preset-chips-list",t.forEach(p=>{const l=document.createElement("button");l.type="button",l.className="preset-chip",l.textContent=p.label,l.addEventListener("click",()=>{i.querySelectorAll(".preset-chip").forEach(u=>u.classList.remove("is-selected")),l.classList.add("is-selected"),p.apply()}),i.appendChild(l)}),e.appendChild(i),(d=r.parentElement)==null||d.insertBefore(e,r)}function Q(){const t=localStorage.getItem("canivete-financeiro-theme");return t==="light"||t==="dark"?t:window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}function F(t){document.documentElement.setAttribute("data-theme",t),localStorage.setItem("canivete-financeiro-theme",t),X(t),window.dispatchEvent(new CustomEvent("theme-changed",{detail:{theme:t}}))}function O(t){const e=(document.documentElement.getAttribute("data-theme")||"light")==="dark"?"light":"dark",a=typeof window<"u"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,i=document;if(a||typeof i.startViewTransition!="function"){F(e);return}let c=window.innerWidth-48,d=36;if(t){const l=t.getBoundingClientRect();l.width>0&&l.height>0&&(c=l.left+l.width/2,d=l.top+l.height/2)}const p=Math.hypot(Math.max(c,window.innerWidth-c),Math.max(d,window.innerHeight-d));document.documentElement.classList.add("is-theme-transitioning");try{const l=i.startViewTransition(()=>{F(e)});l.ready.then(()=>{document.documentElement.animate({clipPath:[`circle(0px at ${c}px ${d}px)`,`circle(${p}px at ${c}px ${d}px)`]},{duration:480,easing:"cubic-bezier(0.22, 1, 0.36, 1)",pseudoElement:"::view-transition-new(root)"})}).catch(()=>{}),l.finished.catch(()=>{}).finally(()=>{document.documentElement.classList.remove("is-theme-transitioning")})}catch{document.documentElement.classList.remove("is-theme-transitioning"),F(e)}}function X(t){document.querySelectorAll(".theme-toggle-btn").forEach(e=>{const a=t==="dark";e.setAttribute("aria-label",a?"Ativar modo claro":"Ativar modo escuro"),e.innerHTML=a?`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>`:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>`})}function ae(){const t=Q();F(t),document.querySelectorAll(".theme-toggle-btn").forEach(m=>{m.addEventListener("click",()=>O(m))});const e=document.getElementById("hamburger-btn"),a=document.getElementById("mobile-menu"),i=document.getElementById("mobile-menu-backdrop"),c=document.getElementById("close-menu-btn");function d(){a==null||a.classList.add("open"),i==null||i.classList.add("open"),e==null||e.setAttribute("aria-expanded","true"),document.body.style.overflow="hidden"}function p(){a==null||a.classList.remove("open"),i==null||i.classList.remove("open"),e==null||e.setAttribute("aria-expanded","false"),document.body.style.overflow=""}e==null||e.addEventListener("click",()=>{a!=null&&a.classList.contains("open")?p():d()}),c==null||c.addEventListener("click",p),i==null||i.addEventListener("click",p);const l=a==null?void 0:a.querySelectorAll("a");l==null||l.forEach(m=>{m.addEventListener("click",p)});const u=document.getElementById("donate-dialog"),C=document.querySelectorAll("#open-donate-btn, #mobile-donate-btn"),B=document.getElementById("close-donate-btn"),f=document.getElementById("copy-pix-btn"),T=document.getElementById("pix-key-input"),k=document.getElementById("copy-pix-text");function A(){p(),u&&typeof u.showModal=="function"&&u.showModal()}function P(){u&&typeof u.close=="function"&&u.close()}C.forEach(m=>{m.addEventListener("click",A)}),B==null||B.addEventListener("click",P),u==null||u.addEventListener("click",m=>{const E=u.getBoundingClientRect();E.top<=m.clientY&&m.clientY<=E.top+E.height&&E.left<=m.clientX&&m.clientX<=E.left+E.width||P()}),f==null||f.addEventListener("click",async()=>{if(T)try{await navigator.clipboard.writeText(T.value),k&&(k.textContent="Copiado! ✓"),setTimeout(()=>{k&&(k.textContent="Copiar")},2500)}catch{T.select(),document.execCommand("copy"),k&&(k.textContent="Copiado! ✓"),setTimeout(()=>{k&&(k.textContent="Copiar")},2500)}}),K(),Y()}export{D as P,ie as a,ee as b,te as r,ae as s};
