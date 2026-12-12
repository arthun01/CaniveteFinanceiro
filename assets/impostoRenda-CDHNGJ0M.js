var H=Object.defineProperty;var W=(e,t,s)=>t in e?H(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var D=(e,t,s)=>W(e,typeof t!="symbol"?t+"":t,s);import{g as m,s as J}from"./index-13imx-gM.js";import{f as n,a as v,b as g,p as j,s as K,c as Q,j as C,i as X,h as $,g as Y,e as B}from"./formatters-ChLVSr7D.js";const Z=[{min:0,max:1412,rate:.075},{min:1412,max:2666.68,rate:.09},{min:2666.68,max:4000.03,rate:.12},{min:4000.03,max:7786.02,rate:.14}],tt=7786.02,et=908.86;function nt(e){if(e<=0)return{inssDiscount:0,inssEffectiveRate:0};const t=Math.min(e,tt);let s=0;for(const i of Z)if(t>i.min){const l=Math.min(t,i.max)-i.min;s+=l*i.rate}const d=+Math.min(s,et).toFixed(2),c=+(e>0?d/e*100:0).toFixed(2);return{inssDiscount:d,inssEffectiveRate:c}}const z=189.59,S=[{faixaIndex:1,label:"Até R$ 2.428,80",min:0,max:2428.8,aliquota:0,deducao:0},{faixaIndex:2,label:"De R$ 2.428,81 até R$ 2.826,65",min:2428.8,max:2826.65,aliquota:7.5,deducao:182.16},{faixaIndex:3,label:"De R$ 2.826,66 até R$ 3.751,05",min:2826.65,max:3751.05,aliquota:15,deducao:394.16},{faixaIndex:4,label:"De R$ 3.751,06 até R$ 4.664,68",min:3751.05,max:4664.68,aliquota:22.5,deducao:675.49},{faixaIndex:5,label:"Acima de R$ 4.664,68",min:4664.68,max:1/0,aliquota:27.5,deducao:908.73}];function at(e){return e<=2428.8?S[0]:e<=2826.65?S[1]:e<=3751.05?S[2]:e<=4664.68?S[3]:S[4]}function ot(e){const t=Math.max(0,e.grossSalary),s=Math.max(0,Math.floor(e.dependentsCount||0)),d=Math.max(0,e.educationExpenses||0),c=Math.max(0,e.alimonyExpenses||0),i=Math.max(0,e.medicalExpenses||0),{inssDiscount:l,inssEffectiveRate:r}=nt(t),y=+(s*z).toFixed(2),E=+(l+y+c+i+d).toFixed(2),p=Math.max(0,+(t-E).toFixed(2)),x=at(p),f=x.aliquota,I=x.deducao;let u=0;f>0&&p>0&&(u=p*(f/100)-I,u=Math.max(0,+u.toFixed(2)));const a=t>0&&u>0?+(u/t*100).toFixed(2):0,k=+(l+u).toFixed(2),G=Math.max(0,+(t-k).toFixed(2));return{input:e,grossSalary:t,inssDiscount:l,inssEffectiveRate:r,dependentsCount:s,dependentsDeduction:y,alimonyExpenses:c,medicalExpenses:i,educationExpenses:d,totalDeductions:E,taxableBase:p,faixa:x,aliquotaNominal:f,deductionParcel:I,taxDue:u,effectiveRate:a,totalMandatoryDiscounts:k,netSalary:G,isExempt:u===0}}class st{constructor(){D(this,"ctx",null);D(this,"currentTweens",{});D(this,"previousValues",{taxDue:0,grossSalary:0,inssDiscount:0,totalDeductions:0,taxableBase:0,effectiveRate:0,netSalary:0})}initEntranceAnimations(){this.ctx=m.context(()=>{m.from(".hero-badge, .hero-title, .hero-subtitle",{y:20,opacity:0,duration:.8,stagger:.12,ease:"power3.out"}),m.from(".calculator-form-card",{y:30,opacity:0,duration:.9,delay:.25,ease:"power3.out"})})}animateCounters(t,s,d,c,i,l,r){const y=document.getElementById("kpi-tax-due"),E=document.getElementById("kpi-gross"),p=document.getElementById("kpi-inss"),x=document.getElementById("kpi-deductions"),f=document.getElementById("kpi-base"),I=document.getElementById("kpi-effective"),u=document.getElementById("kpi-net");if(Object.values(this.currentTweens).forEach(a=>a==null?void 0:a.kill()),y){const a={val:this.previousValues.taxDue};this.currentTweens.taxDue=m.to(a,{val:t,duration:1.1,ease:"power2.out",onUpdate:()=>{y.textContent=n(a.val)},onComplete:()=>{this.previousValues.taxDue=t,y.textContent=n(t)}})}if(E){const a={val:this.previousValues.grossSalary};this.currentTweens.grossSalary=m.to(a,{val:s,duration:1,ease:"power2.out",onUpdate:()=>{E.textContent=n(a.val)},onComplete:()=>{this.previousValues.grossSalary=s,E.textContent=n(s)}})}if(p){const a={val:this.previousValues.inssDiscount};this.currentTweens.inssDiscount=m.to(a,{val:d,duration:1,ease:"power2.out",onUpdate:()=>{p.textContent=n(a.val)},onComplete:()=>{this.previousValues.inssDiscount=d,p.textContent=n(d)}})}if(x){const a={val:this.previousValues.totalDeductions};this.currentTweens.totalDeductions=m.to(a,{val:c,duration:1,ease:"power2.out",onUpdate:()=>{x.textContent=n(a.val)},onComplete:()=>{this.previousValues.totalDeductions=c,x.textContent=n(c)}})}if(f){const a={val:this.previousValues.taxableBase};this.currentTweens.taxableBase=m.to(a,{val:i,duration:1,ease:"power2.out",onUpdate:()=>{f.textContent=n(a.val)},onComplete:()=>{this.previousValues.taxableBase=i,f.textContent=n(i)}})}if(I){const a={val:this.previousValues.effectiveRate};this.currentTweens.effectiveRate=m.to(a,{val:l,duration:1,ease:"power2.out",onUpdate:()=>{I.textContent=v(a.val,2)},onComplete:()=>{this.previousValues.effectiveRate=l,I.textContent=v(l,2)}})}if(u){const a={val:this.previousValues.netSalary};this.currentTweens.netSalary=m.to(a,{val:r,duration:1,ease:"power2.out",onUpdate:()=>{u.textContent=n(a.val)},onComplete:()=>{this.previousValues.netSalary=r,u.textContent=n(r)}})}}animateResultsReveal(){const t=document.getElementById("results-section");t&&m.fromTo(t,{opacity:0,y:30},{opacity:1,y:0,duration:.7,ease:"power2.out"})}destroy(){var t;(t=this.ctx)==null||t.revert()}}const O=new st,N=document.getElementById("ir-form"),T=document.getElementById("gross-salary"),h=document.getElementById("dependents-count"),w=document.getElementById("education-expenses"),A=document.getElementById("alimony-expenses"),M=document.getElementById("medical-expenses"),P=document.getElementById("btn-clear"),q=document.getElementById("table-entradas-body"),L=document.getElementById("table-deducoes-body"),U=document.getElementById("table-calculo-body"),R=document.getElementById("kpi-faixa-badge"),F=document.getElementById("kpi-summary-text");let o=null;function V(){return{grossSalary:B(T.value),dependentsCount:j(h.value),educationExpenses:B(w.value),alimonyExpenses:B(A.value),medicalExpenses:B(M.value)}}function it(e){if(q&&(q.innerHTML=`
      <tr>
        <td><strong>Renda Mensal Bruta (Salário)</strong></td>
        <td>Rendimento formalizado antes dos descontos</td>
        <td class="col-highlight-total">${n(e.grossSalary)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total de Entradas Brutas</strong></td>
        <td>Base inicial para apuração tributária</td>
        <td class="col-highlight-total"><strong>${n(e.grossSalary)}</strong></td>
      </tr>
    `),L){const t=e.dependentsCount>0?`${e.dependentsCount} dependente(s) × ${n(z)}/mês`:"Nenhum dependente informado";L.innerHTML=`
      <tr class="table-row-highlight">
        <td><strong>Previdência Oficial (INSS)</strong></td>
        <td>Desconto progressivo automático (${v(e.inssEffectiveRate,2)} efetivo)</td>
        <td class="col-highlight-profit"><strong>${n(e.inssDiscount)}</strong></td>
      </tr>
      <tr>
        <td><strong>Dedução por Dependentes</strong></td>
        <td>${t}</td>
        <td>${n(e.dependentsDeduction)}</td>
      </tr>
      <tr>
        <td><strong>Pensão Alimentícia</strong></td>
        <td>Valor mensal fixado judicialmente</td>
        <td>${n(e.alimonyExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas Médicas</strong></td>
        <td>Gastos com saúde, planos e consultas</td>
        <td>${n(e.medicalExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas com Ensino</strong></td>
        <td>Instrução, escolas, faculdades e cursos</td>
        <td>${n(e.educationExpenses)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total Geral de Deduções</strong></td>
        <td>Soma do INSS e demais deduções legais</td>
        <td class="col-highlight-profit"><strong>${n(e.totalDeductions)}</strong></td>
      </tr>
    `}if(U){const t=e.isExempt?'<span style="color: var(--positive); font-weight: 700;">Isento de IRRF</span>':`<span style="color: var(--ink); font-weight: 700;">${e.faixa.label}</span>`,s=e.deductionParcel>0?n(e.deductionParcel):"R$ 0,00 (Faixa Isenta)";U.innerHTML=`
      <tr>
        <td><strong>Base de Cálculo do Imposto</strong></td>
        <td>Salário Bruto (${n(e.grossSalary)}) – Deduções Totais (${n(e.totalDeductions)})</td>
        <td class="col-highlight-total"><strong>${n(e.taxableBase)}</strong></td>
      </tr>
      <tr>
        <td><strong>Faixa da Tabela Progressiva</strong></td>
        <td>Enquadramento pela base de cálculo</td>
        <td>${t}</td>
      </tr>
      <tr>
        <td><strong>Alíquota Nominal da Faixa</strong></td>
        <td>Percentual aplicado sobre a base de cálculo</td>
        <td><strong>${v(e.aliquotaNominal,1)}</strong></td>
      </tr>
      <tr>
        <td><strong>Parcela a Deduzir</strong></td>
        <td>Abatimento legal correspondente à faixa</td>
        <td>${s}</td>
      </tr>
      <tr class="table-row-highlight">
        <td><strong>Imposto Retido na Fonte (IRRF)</strong></td>
        <td>(Base de Cálculo × Alíquota) – Parcela a Deduzir</td>
        <td class="col-highlight-profit" style="font-size: 16px;"><strong>${n(e.taxDue)}</strong></td>
      </tr>
      <tr>
        <td><strong>Alíquota Efetiva do IRRF</strong></td>
        <td>Percentual do imposto retido sobre o salário bruto total</td>
        <td><strong>${v(e.effectiveRate,2)}</strong></td>
      </tr>
      <tr>
        <td><strong>Total Descontado em Folha</strong></td>
        <td>Desconto do INSS (${n(e.inssDiscount)}) + IRRF (${n(e.taxDue)})</td>
        <td class="col-highlight-profit"><strong>${n(e.totalMandatoryDiscounts)}</strong></td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Salário Líquido Estimado</strong></td>
        <td>Renda bruta mensal menos os descontos obrigatórios (INSS + IRRF)</td>
        <td class="col-highlight-total" style="font-size: 16px;"><strong>${n(e.netSalary)}</strong></td>
      </tr>
    `}}function b(e=!1){const t=V();o=ot(t),R&&(o.isExempt?(R.textContent="Isento de IRRF",R.className="lime-chip"):(R.textContent=`Faixa ${o.faixa.faixaIndex} (${v(o.aliquotaNominal,1)})`,R.className="lime-chip")),F&&(o.grossSalary===0?F.textContent="Informe sua renda mensal para calcular a retenção.":o.isExempt?F.textContent=`Base de ${n(o.taxableBase)} isenta de IRRF (INSS de ${n(o.inssDiscount)} deduzido).`:F.textContent=`Alíquota efetiva de ${v(o.effectiveRate,2)} sobre a renda bruta de ${n(o.grossSalary)} (INSS: ${n(o.inssDiscount)}).`),O.animateCounters(o.taxDue,o.grossSalary,o.inssDiscount,o.totalDeductions,o.taxableBase,o.effectiveRate,o.netSalary),it(o),e&&O.animateResultsReveal()}function dt(){g(T,0),h.value="0",g(w,0),g(A,0),g(M,0),Y(),b(!1)}function _(){J(),g(T,0),h.value="0",g(w,0),g(A,0),g(M,0),h.addEventListener("input",()=>{const t=j(h.value);h.value=String(Math.max(0,t))}),N==null||N.addEventListener("submit",t=>{t.preventDefault(),b(!0)}),P==null||P.addEventListener("click",dt),K({subtitle:"Apuração de Imposto de Renda Retido na Fonte (IRRF)",ensureCalculated:()=>{o||b(!1)},getSummary:()=>{const t=V();return`Renda Bruta: ${n(t.grossSalary)} • Dependentes: ${t.dependentsCount}`}}),O.initEntranceAnimations(),Q({getParams:()=>{const t=V();return{renda:t.grossSalary,dep:t.dependentsCount,ensino:t.educationExpenses>0?t.educationExpenses:null,pensao:t.alimonyExpenses>0?t.alimonyExpenses:null,saude:t.medicalExpenses>0?t.medicalExpenses:null}},applyParams:t=>{const s=C(t,"renda"),d=X(t,"dep"),c=C(t,"ensino"),i=C(t,"pensao"),l=C(t,"saude");let r=!1;return s!==null&&(T.value=$(s),r=!0),d!==null&&(h.value=String(d),r=!0),c!==null&&(w.value=$(c),r=!0),i!==null&&(A.value=$(i),r=!0),l!==null&&(M.value=$(l),r=!0),r},onAfterHydrate:()=>b(!0)})||b(!1)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",_):_();
