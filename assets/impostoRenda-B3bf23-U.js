var j=Object.defineProperty;var z=(a,t,l)=>t in a?j(a,t,{enumerable:!0,configurable:!0,writable:!0,value:l}):a[t]=l;var S=(a,t,l)=>z(a,typeof t!="symbol"?t+"":t,l);import{a as e,d as g,s as H,b as G,e as _,D as W}from"./navbar-DgSzRm4x.js";import{a as m,h as q,s as J,b as K,f as s,c as Q,r as E,i as X,d as Y,p as R}from"./masks-D619hrtP.js";import{g as r}from"./index-DdEiTQuA.js";class Z{constructor(){S(this,"ctx",null);S(this,"currentTweens",{});S(this,"previousValues",{taxDue:0,grossSalary:0,inssDiscount:0,totalDeductions:0,taxableBase:0,effectiveRate:0,netSalary:0})}initEntranceAnimations(){this.ctx=r.context(()=>{r.from(".hero-badge, .hero-title, .hero-subtitle",{y:20,opacity:0,duration:.8,stagger:.12,ease:"power3.out"}),r.from(".calculator-form-card",{y:30,opacity:0,duration:.9,delay:.25,ease:"power3.out"})})}animateCounters(t,l,c,p,h,I,d){const C=document.getElementById("kpi-tax-due"),$=document.getElementById("kpi-gross"),B=document.getElementById("kpi-inss"),w=document.getElementById("kpi-deductions"),T=document.getElementById("kpi-base"),F=document.getElementById("kpi-effective"),P=document.getElementById("kpi-net");if(Object.values(this.currentTweens).forEach(o=>o==null?void 0:o.kill()),C){const o={val:this.previousValues.taxDue};this.currentTweens.taxDue=r.to(o,{val:t,duration:1.1,ease:"power2.out",onUpdate:()=>{C.textContent=e(o.val)},onComplete:()=>{this.previousValues.taxDue=t,C.textContent=e(t)}})}if($){const o={val:this.previousValues.grossSalary};this.currentTweens.grossSalary=r.to(o,{val:l,duration:1,ease:"power2.out",onUpdate:()=>{$.textContent=e(o.val)},onComplete:()=>{this.previousValues.grossSalary=l,$.textContent=e(l)}})}if(B){const o={val:this.previousValues.inssDiscount};this.currentTweens.inssDiscount=r.to(o,{val:c,duration:1,ease:"power2.out",onUpdate:()=>{B.textContent=e(o.val)},onComplete:()=>{this.previousValues.inssDiscount=c,B.textContent=e(c)}})}if(w){const o={val:this.previousValues.totalDeductions};this.currentTweens.totalDeductions=r.to(o,{val:p,duration:1,ease:"power2.out",onUpdate:()=>{w.textContent=e(o.val)},onComplete:()=>{this.previousValues.totalDeductions=p,w.textContent=e(p)}})}if(T){const o={val:this.previousValues.taxableBase};this.currentTweens.taxableBase=r.to(o,{val:h,duration:1,ease:"power2.out",onUpdate:()=>{T.textContent=e(o.val)},onComplete:()=>{this.previousValues.taxableBase=h,T.textContent=e(h)}})}if(F){const o={val:this.previousValues.effectiveRate};this.currentTweens.effectiveRate=r.to(o,{val:I,duration:1,ease:"power2.out",onUpdate:()=>{F.textContent=g(o.val,2)},onComplete:()=>{this.previousValues.effectiveRate=I,F.textContent=g(I,2)}})}if(P){const o={val:this.previousValues.netSalary};this.currentTweens.netSalary=r.to(o,{val:d,duration:1,ease:"power2.out",onUpdate:()=>{P.textContent=e(o.val)},onComplete:()=>{this.previousValues.netSalary=d,P.textContent=e(d)}})}}animateResultsReveal(){const t=document.getElementById("results-section");t&&r.fromTo(t,{opacity:0,y:30},{opacity:1,y:0,duration:.7,ease:"power2.out"})}destroy(){var t;(t=this.ctx)==null||t.revert()}}const A=new Z,N=document.getElementById("ir-form"),f=document.getElementById("gross-salary"),i=document.getElementById("dependents-count"),v=document.getElementById("education-expenses"),y=document.getElementById("alimony-expenses"),x=document.getElementById("medical-expenses"),V=document.getElementById("btn-clear"),L=document.getElementById("table-entradas-body"),M=document.getElementById("table-deducoes-body"),O=document.getElementById("table-calculo-body"),b=document.getElementById("kpi-faixa-badge"),D=document.getElementById("kpi-summary-text");let n=null;function k(){return{grossSalary:R(f.value),dependentsCount:q(i.value),educationExpenses:R(v.value),alimonyExpenses:R(y.value),medicalExpenses:R(x.value)}}function tt(a){if(L&&(L.innerHTML=`
      <tr>
        <td><strong>Renda Mensal Bruta (Salário)</strong></td>
        <td>Rendimento formalizado antes dos descontos</td>
        <td class="col-highlight-total">${e(a.grossSalary)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total de Entradas Brutas</strong></td>
        <td>Base inicial para apuração tributária</td>
        <td class="col-highlight-total"><strong>${e(a.grossSalary)}</strong></td>
      </tr>
    `),M){const t=a.dependentsCount>0?`${a.dependentsCount} dependente(s) × ${e(W)}/mês`:"Nenhum dependente informado";M.innerHTML=`
      <tr class="table-row-highlight">
        <td><strong>Previdência Oficial (INSS)</strong></td>
        <td>Desconto progressivo automático (${g(a.inssEffectiveRate,2)} efetivo)</td>
        <td class="col-highlight-profit"><strong>${e(a.inssDiscount)}</strong></td>
      </tr>
      <tr>
        <td><strong>Dedução por Dependentes</strong></td>
        <td>${t}</td>
        <td>${e(a.dependentsDeduction)}</td>
      </tr>
      <tr>
        <td><strong>Pensão Alimentícia</strong></td>
        <td>Valor mensal fixado judicialmente</td>
        <td>${e(a.alimonyExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas Médicas</strong></td>
        <td>Gastos com saúde, planos e consultas</td>
        <td>${e(a.medicalExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas com Ensino</strong></td>
        <td>Instrução, escolas, faculdades e cursos</td>
        <td>${e(a.educationExpenses)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total Geral de Deduções</strong></td>
        <td>Soma do INSS e demais deduções legais</td>
        <td class="col-highlight-profit"><strong>${e(a.totalDeductions)}</strong></td>
      </tr>
    `}if(O){const t=a.isExempt?'<span style="color: var(--positive); font-weight: 700;">Isento de IRRF</span>':`<span style="color: var(--ink); font-weight: 700;">${a.faixa.label}</span>`,l=a.deductionParcel>0?e(a.deductionParcel):"R$ 0,00 (Faixa Isenta)";O.innerHTML=`
      <tr>
        <td><strong>Base de Cálculo do Imposto</strong></td>
        <td>Salário Bruto (${e(a.grossSalary)}) – Deduções Totais (${e(a.totalDeductions)})</td>
        <td class="col-highlight-total"><strong>${e(a.taxableBase)}</strong></td>
      </tr>
      <tr>
        <td><strong>Faixa da Tabela Progressiva</strong></td>
        <td>Enquadramento pela base de cálculo</td>
        <td>${t}</td>
      </tr>
      <tr>
        <td><strong>Alíquota Nominal da Faixa</strong></td>
        <td>Percentual aplicado sobre a base de cálculo</td>
        <td><strong>${g(a.aliquotaNominal,1)}</strong></td>
      </tr>
      <tr>
        <td><strong>Parcela a Deduzir</strong></td>
        <td>Abatimento legal correspondente à faixa</td>
        <td>${l}</td>
      </tr>
      <tr class="table-row-highlight">
        <td><strong>Imposto Retido na Fonte (IRRF)</strong></td>
        <td>(Base de Cálculo × Alíquota) – Parcela a Deduzir</td>
        <td class="col-highlight-profit" style="font-size: 16px;"><strong>${e(a.taxDue)}</strong></td>
      </tr>
      <tr>
        <td><strong>Alíquota Efetiva do IRRF</strong></td>
        <td>Percentual do imposto retido sobre o salário bruto total</td>
        <td><strong>${g(a.effectiveRate,2)}</strong></td>
      </tr>
      <tr>
        <td><strong>Total Descontado em Folha</strong></td>
        <td>Desconto do INSS (${e(a.inssDiscount)}) + IRRF (${e(a.taxDue)})</td>
        <td class="col-highlight-profit"><strong>${e(a.totalMandatoryDiscounts)}</strong></td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Salário Líquido Estimado</strong></td>
        <td>Renda bruta mensal menos os descontos obrigatórios (INSS + IRRF)</td>
        <td class="col-highlight-total" style="font-size: 16px;"><strong>${e(a.netSalary)}</strong></td>
      </tr>
    `}}function u(a=!1){const t=k();n=_(t),b&&(n.isExempt?(b.textContent="Isento de IRRF",b.className="lime-chip"):(b.textContent=`Faixa ${n.faixa.faixaIndex} (${g(n.aliquotaNominal,1)})`,b.className="lime-chip")),D&&(n.grossSalary===0?D.textContent="Informe sua renda mensal para calcular a retenção.":n.isExempt?D.textContent=`Base de ${e(n.taxableBase)} isenta de IRRF (INSS de ${e(n.inssDiscount)} deduzido).`:D.textContent=`Alíquota efetiva de ${g(n.effectiveRate,2)} sobre a renda bruta de ${e(n.grossSalary)} (INSS: ${e(n.inssDiscount)}).`),A.animateCounters(n.taxDue,n.grossSalary,n.inssDiscount,n.totalDeductions,n.taxableBase,n.effectiveRate,n.netSalary),tt(n),a&&A.animateResultsReveal()}function et(){m(f,0),i.value="0",m(v,0),m(y,0),m(x,0),Y(),u(!1)}function U(){H(),m(f,0),i.value="0",m(v,0),m(y,0),m(x,0),i.addEventListener("input",()=>{const t=q(i.value);i.value=String(Math.max(0,t))}),N==null||N.addEventListener("submit",t=>{t.preventDefault(),u(!0)}),V==null||V.addEventListener("click",et),J({subtitle:"Apuração de Imposto de Renda Retido na Fonte (IRRF)",ensureCalculated:()=>{n||u(!1)},getSummary:()=>{const t=k();return`Renda Bruta: ${e(t.grossSalary)} • Dependentes: ${t.dependentsCount}`}}),K({ensureCalculated:()=>{n||u(!1)},getPayload:()=>{if(!n)return null;const t=n.grossSalary,l=t>0?n.netSalary/t*100:0,c=t>0?n.inssDiscount/t*100:0,p=t>0?n.taxDue/t*100:0;return{badge:"Imposto de Renda",title:"Apuração Mensal de IRRF & INSS",heroLabel:"Salário Líquido Estimado",heroValue:e(n.netSalary),heroSubtitle:n.isExempt?"Isento de retenção de Imposto de Renda na fonte":`Alíquota efetiva de IRRF: ${g(n.effectiveRate,2)} (${n.faixa.label})`,proportionBar:t>0?[{label:"Líquido",pct:l,color:"#d7f58b"},{label:"INSS",pct:c,color:"#528a74"},{label:"IRRF",pct:p,color:"#fb7185"}]:void 0,metrics:[{label:"Renda Bruta",value:e(t)},{label:"INSS",value:e(n.inssDiscount)},{label:"IRRF Retido",value:e(n.taxDue),accent:n.taxDue>0?"danger":"lime"}],paramsLine:`Bruto: ${e(t)} • Dependentes: ${n.dependentsCount} • Deduções Totais: ${e(n.totalDeductions)}`,fileSlug:"imposto-de-renda"}}}),A.initEntranceAnimations(),G([{label:"Salário R$ 4.500",apply:()=>{f.value=s(4500),i.value="0",v.value=s(0),y.value=s(0),x.value=s(0),u(!0)}},{label:"Salário R$ 7.500 + 1 dep.",apply:()=>{f.value=s(7500),i.value="1",v.value=s(0),y.value=s(0),x.value=s(0),u(!0)}},{label:"Salário R$ 15.000 + 2 dep.",apply:()=>{f.value=s(15e3),i.value="2",v.value=s(0),y.value=s(0),x.value=s(450),u(!0)}}]),Q({getParams:()=>{const t=k();return{renda:t.grossSalary,dep:t.dependentsCount,ensino:t.educationExpenses>0?t.educationExpenses:null,pensao:t.alimonyExpenses>0?t.alimonyExpenses:null,saude:t.medicalExpenses>0?t.medicalExpenses:null}},applyParams:t=>{const l=E(t,"renda"),c=X(t,"dep"),p=E(t,"ensino"),h=E(t,"pensao"),I=E(t,"saude");let d=!1;return l!==null&&(f.value=s(l),d=!0),c!==null&&(i.value=String(c),d=!0),p!==null&&(v.value=s(p),d=!0),h!==null&&(y.value=s(h),d=!0),I!==null&&(x.value=s(I),d=!0),d},onAfterHydrate:()=>u(!0)})||u(!1)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",U):U();
