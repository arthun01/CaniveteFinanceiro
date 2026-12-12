import{s as U,g as G}from"./index-13imx-gM.js";const _=[{id:"todas",label:"Todas"},{id:"investimentos",label:"Investimentos"},{id:"orcamento",label:"Orçamento"},{id:"credito-negocios",label:"Crédito & Negócios"}],f=[{id:"juros-compostos",href:"./juros-compostos/",title:"Calculadora de Juros Compostos",shortTitle:"Juros Compostos",category:"investimentos",categoryLabel:"Investimentos",tagline:"Projeção patrimonial com aportes mensais e curva exponencial",description:"Simule o efeito multiplicador do tempo e dos aportes recorrentes. Compare o capital investido com os juros acumulados em gráficos interativos e tabela detalhada.",highlights:["Aporte inicial, aportes mensais e taxas mensais ou anuais","Gráficos de composição patrimonial e evolução ao longo do tempo","Tabela completa com alternância mês a mês e ano a ano"],keywords:["juros","compostos","investir","investimentos","aporte","rendimento","patrimonio","selic","cdi","tesouro","cdb","longo prazo"],previewType:"compound-curve"},{id:"reserva-emergencia",href:"./reserva-emergencia/",title:"Calculadora de Reserva de Emergência",shortTitle:"Reserva de Emergência",category:"orcamento",categoryLabel:"Orçamento",tagline:"Meta ideal de segurança para CLT, Servidor ou Autônomo",description:"Descubra o colchão financeiro ideal para o seu perfil profissional e calcule em quantos meses você atinge 100% da meta com sua capacidade mensal de poupança.",highlights:["Cobertura personalizada de 3, 6 ou 12 meses de custo fixo","Estimativa real de tempo até completar sua reserva","Visualização do progresso e cronograma de acúmulo"],keywords:["reserva","emergencia","seguranca","clt","mei","autonomo","servidor","custo fixo","poupanca","colchao","protecao"],previewType:"emergency-tiers"},{id:"imposto-de-renda",href:"./imposto-de-renda/",title:"Calculadora de Imposto de Renda (IRRF)",shortTitle:"Imposto de Renda",category:"credito-negocios",categoryLabel:"Crédito & Negócios",tagline:"Retenção na fonte, INSS, deduções legais e alíquota efetiva",description:"Apure o imposto retido na fonte a partir da sua renda bruta com tabela progressiva atualizada, comparando deduções legais com o desconto simplificado.",highlights:["Cálculo de INSS, dependentes, pensão, saúde e educação","Desconto simplificado versus deduções legais passo a passo","Auditoria transparente em 3 tabelas contábeis detalhadas"],keywords:["imposto","renda","irrf","irpf","inss","salario","desconto","receita","dependente","deducao","aliquota","tributos"],previewType:"tax-brackets"},{id:"fundos-imobiliarios",href:"./fundos-imobiliarios/",title:"Simulador de Fundos Imobiliários (FIIs)",shortTitle:"Fundos Imobiliários",category:"investimentos",categoryLabel:"Investimentos",tagline:"Efeito bola de neve, dividendos isentos e Magic Number",description:"Projete o reinvestimento mensal de proventos de FIIs ao longo de 24 meses e descubra o Número Mágico de cotas para o fundo comprar novas cotas sozinho.",highlights:["Cálculo automático do Magic Number (ponto de autossuficiência)","Simulação mês a mês com reinvestimento integral de dividendos","Gráfico de cotas compradas do bolso versus via proventos"],keywords:["fii","fiis","fundos","imobiliarios","dividendos","proventos","cotas","renda passiva","bola de neve","magic number","numero magico","isento"],previewType:"fii-snowball"},{id:"financiamento",href:"./financiamento/",title:"Financiamento com Prestações Fixas",shortTitle:"Financiamento Price",category:"credito-negocios",categoryLabel:"Crédito & Negócios",tagline:"Tabela Price (Banco Central) com resolução de 4 variáveis",description:"Preencha quaisquer 3 dados entre valor financiado, prestação, prazo e taxa de juros para descobrir o 4º valor, o custo total de juros e a tabela de amortização.",highlights:["Fórmula oficial do Banco Central (Sistema Francês / Price)","Descubra taxa real embutida, parcela, prazo ou valor financiado","Cronograma de amortização mês a mês com juros e saldo devedor"],keywords:["financiamento","parcela","prestacao","price","banco central","veiculo","carro","imovel","emprestimo","cdc","taxa","amortizacao","credito"],previewType:"price-amortization"},{id:"margem-de-lucro",href:"./margem-de-lucro/",title:"Calculadora de Margem de Lucro & Markup",shortTitle:"Margem de Lucro",category:"credito-negocios",categoryLabel:"Crédito & Negócios",tagline:"Formação de preço de venda, lucro bruto e tabela de faixas",description:"Precifique produtos e serviços com precisão: calcule a margem real sobre a venda, o markup multiplicador, alertas de prejuízo e cenários de 10% a 80%.",highlights:["Separação clara entre margem sobre venda e markup sobre custo","Alertas visuais automáticos para vendas com prejuízo","Tabela de sensibilidade pronta para múltiplas faixas de margem"],keywords:["margem","lucro","markup","preco","venda","custo","precificacao","loja","negocio","produto","comercio","empresa"],previewType:"profit-margin"},{id:"regra-50-30-20",href:"./regra-50-30-20/",title:"Calculadora da Regra 50/30/20",shortTitle:"Regra 50/30/20",category:"orcamento",categoryLabel:"Orçamento",tagline:"Divisão equilibrada do salário, lista de gastos e PDF A4",description:"Organize sua renda líquida em 50% necessidades, 30% desejos e 20% investimentos ou quitação de dívidas. Cadastre gastos reais, compare com a meta e exporte em PDF.",highlights:["Bloco interativo para rabiscar gastos reais com barras de limite","Gráfico comparativo de meta ideal versus orçamento realizado","Projeção acumulada de 12 meses + exportação executiva em PDF"],keywords:["50","30","20","50/30/20","503020","orcamento","salario","gastos","despesas","pdf","dividas","planejamento","fixos","variaveis"],previewType:"budget-503020"}];function Q(t){switch(t){case"compound-curve":return`
        <div class="stage-specimen specimen-curve" aria-hidden="true">
          <div class="specimen-header">
            <span class="specimen-label">Evolução Exponencial</span>
            <span class="specimen-metric">Juros + Aportes</span>
          </div>
          <svg class="specimen-svg" viewBox="0 0 420 76" fill="none">
            <defs>
              <linearGradient id="sp-curve-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="currentColor" stop-opacity="0.22" />
                <stop offset="100%" stop-color="currentColor" stop-opacity="0.01" />
              </linearGradient>
            </defs>
            <path d="M 8 68 L 408 46" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 4" />
            <path d="M 8 68 C 125 66, 255 52, 408 10 L 408 72 L 8 72 Z" fill="url(#sp-curve-fill)" />
            <path d="M 8 68 C 125 66, 255 52, 408 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
            <circle cx="408" cy="10" r="4.5" fill="var(--lime-dark)" stroke="var(--card-bg)" stroke-width="2" />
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
      `}}function V(t){return t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim()}function T(t){return String(t).padStart(2,"0")}function S(){return typeof window<"u"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches}function H(){var $;U();const t=document.getElementById("portal-search-input"),m=document.getElementById("portal-search-clear"),w=document.getElementById("portal-reset-filters"),A=Array.from(document.querySelectorAll(".portal-filter-pill")),c=document.getElementById("tool-rail-scroll"),p=Array.from(document.querySelectorAll(".tool-rail-item")),P=document.getElementById("portal-empty-state"),k=document.getElementById("portal-rail-count"),F=document.querySelector(".portal-stage"),M=document.getElementById("portal-stage-content"),B=document.getElementById("stage-category"),z=document.getElementById("stage-counter"),D=document.getElementById("stage-title"),j=document.getElementById("stage-description"),q=document.getElementById("stage-preview"),R=document.getElementById("stage-highlights"),N=document.getElementById("stage-cta"),E=new Map,C=new Map;f.forEach((e,s)=>{E.set(e.id,e),C.set(e.id,s+1)}),_.forEach(e=>{const s=document.querySelector(`[data-count-for="${e.id}"]`);if(!s)return;const i=e.id==="todas"?f.length:f.filter(o=>o.category===e.id).length;s.textContent=String(i)}),p.forEach(e=>{const s=e.dataset.toolId??"",i=C.get(s),o=e.querySelector(".tool-rail-index");i!==void 0&&o&&(o.textContent=T(i))});let h="todas",d="",n=(($=f[0])==null?void 0:$.id)??"";function x(){return p.filter(e=>!e.hidden)}function I(){if(!c)return;const{scrollTop:e,scrollHeight:s,clientHeight:i}=c,o=s>i+2,r=e<=4,a=e+i>=s-4;c.classList.toggle("has-scroll-top",o&&!r),c.classList.toggle("has-scroll-bottom",o&&!a)}function J(e,s){const i=C.get(e.id)??1,o=f.length;B&&(B.textContent=e.categoryLabel),z&&(z.textContent=`${T(i)} / ${T(o)}`),D&&(D.textContent=e.title),j&&(j.textContent=e.description),q&&(q.innerHTML=Q(e.previewType)),R&&(R.innerHTML=e.highlights.map(r=>`<li>${r}</li>`).join("")),N&&(N.href=e.href),s&&M&&!S()&&G.fromTo(M,{opacity:.35,y:7},{opacity:1,y:0,duration:.22,ease:"power2.out",overwrite:!0})}function v(e,s=!0,i=!1){const o=E.get(e);if(!o)return;const r=n!==e;n=e,p.forEach(a=>{const l=a.dataset.toolId===e;a.classList.toggle("is-active",l),l?(a.setAttribute("aria-current","true"),i&&a.scrollIntoView({block:"nearest",behavior:S()?"auto":"smooth"})):a.removeAttribute("aria-current")}),(r||!s)&&J(o,s)}function W(e,s){if(!s)return!0;const i=V([e.title,e.shortTitle,e.categoryLabel,e.tagline,e.description,e.keywords.join(" ")].join(" "));return s.split(/\s+/).filter(Boolean).every(r=>i.includes(r))}function u(){const e=V(d),s=p.length;let i=0;p.forEach(a=>{const l=a.dataset.toolId??"",g=E.get(l);if(!g){a.hidden=!0;return}const L=h==="todas"||g.category===h,y=W(g,e),b=L&&y;a.hidden=!b,b&&(i+=1)}),m&&(m.hidden=d.length===0),P&&(P.hidden=i>0),F&&F.classList.toggle("is-empty",i===0),k&&(h!=="todas"||e.length>0?k.textContent=`${i} de ${s} ${s===1?"ferramenta":"ferramentas"}`:k.textContent=`${s} ${s===1?"ferramenta":"ferramentas"}`);const o=x(),r=o.some(a=>a.dataset.toolId===n);if(o.length>0&&!r){const a=o[0].dataset.toolId;a&&v(a,!0,!1)}requestAnimationFrame(I)}function O(e){h=e,A.forEach(s=>{const i=s.dataset.category===e;s.classList.toggle("active",i),s.setAttribute("aria-selected",String(i))}),u()}function K(){d="",t&&(t.value=""),O("todas"),t==null||t.focus()}t==null||t.addEventListener("input",()=>{d=t.value,u()}),t==null||t.addEventListener("keydown",e=>{if(e.key==="Enter"){const s=x();if(s.length===0)return;const i=s.find(o=>o.dataset.toolId===n)??s[0];i!=null&&i.href&&(window.location.href=i.href)}}),m==null||m.addEventListener("click",()=>{d="",t&&(t.value="",t.focus()),u()}),w==null||w.addEventListener("click",K),A.forEach(e=>{e.addEventListener("click",()=>{const s=e.dataset.category||"todas";O(s)})}),p.forEach(e=>{const s=e.dataset.toolId;s&&(e.addEventListener("mouseenter",()=>{window.innerWidth>900&&n!==s&&v(s,!0,!1)}),e.addEventListener("focus",()=>{window.innerWidth>900&&n!==s&&v(s,!0,!1)}))}),c==null||c.addEventListener("scroll",I,{passive:!0}),window.addEventListener("resize",I,{passive:!0}),document.addEventListener("keydown",e=>{var r;if(document.querySelector("dialog[open]"))return;const i=e.target,o=i!==null&&(i.tagName==="INPUT"||i.tagName==="TEXTAREA"||i.isContentEditable);if(e.key==="/"&&!o&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault(),t==null||t.focus(),t==null||t.select();return}if(e.key==="Escape"&&i===t){d.length>0?(e.preventDefault(),d="",t&&(t.value=""),u()):t==null||t.blur();return}if((e.key==="ArrowDown"||e.key==="ArrowUp")&&window.innerWidth>900&&(!o||i===t)){const a=x();if(a.length===0)return;e.preventDefault();const l=a.findIndex(b=>b.dataset.toolId===n),g=e.key==="ArrowDown"?1:-1,L=l===-1?0:(l+g+a.length)%a.length,y=(r=a[L])==null?void 0:r.dataset.toolId;y&&v(y,!0,!0)}}),n&&v(n,!1,!1),u(),S()||G.from(".portal-header, .portal-controls, .portal-hub, .portal-trust-strip",{y:16,opacity:0,duration:.55,stagger:.08,ease:"power3.out",clearProps:"transform,opacity"})}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",H):H();
