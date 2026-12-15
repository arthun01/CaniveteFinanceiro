var H=Object.defineProperty;var W=(e,t,s)=>t in e?H(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var T=(e,t,s)=>W(e,typeof t!="symbol"?t+"":t,s);import{s as J,a as K}from"./navbar-CeIfkpCo.js";import{f as a,a as h,b as v,p as j,s as Q,c as X,i as l,d as Y,k as w,j as Z,h as tt,g as N}from"./masks-CS-Burgd.js";import{g as p}from"./index-DdEiTQuA.js";const et=[{min:0,max:1412,rate:.075},{min:1412,max:2666.68,rate:.09},{min:2666.68,max:4000.03,rate:.12},{min:4000.03,max:7786.02,rate:.14}],at=7786.02,nt=908.86;function ot(e){if(e<=0)return{inssDiscount:0,inssEffectiveRate:0};const t=Math.min(e,at);let s=0;for(const d of et)if(t>d.min){const u=Math.min(t,d.max)-d.min;s+=u*d.rate}const i=+Math.min(s,nt).toFixed(2),r=+(e>0?i/e*100:0).toFixed(2);return{inssDiscount:i,inssEffectiveRate:r}}const z=189.59,B=[{faixaIndex:1,label:"Até R$ 2.428,80",min:0,max:2428.8,aliquota:0,deducao:0},{faixaIndex:2,label:"De R$ 2.428,81 até R$ 2.826,65",min:2428.8,max:2826.65,aliquota:7.5,deducao:182.16},{faixaIndex:3,label:"De R$ 2.826,66 até R$ 3.751,05",min:2826.65,max:3751.05,aliquota:15,deducao:394.16},{faixaIndex:4,label:"De R$ 3.751,06 até R$ 4.664,68",min:3751.05,max:4664.68,aliquota:22.5,deducao:675.49},{faixaIndex:5,label:"Acima de R$ 4.664,68",min:4664.68,max:1/0,aliquota:27.5,deducao:908.73}];function st(e){return e<=2428.8?B[0]:e<=2826.65?B[1]:e<=3751.05?B[2]:e<=4664.68?B[3]:B[4]}function lt(e){const t=Math.max(0,e.grossSalary),s=Math.max(0,Math.floor(e.dependentsCount||0)),i=Math.max(0,e.educationExpenses||0),r=Math.max(0,e.alimonyExpenses||0),d=Math.max(0,e.medicalExpenses||0),{inssDiscount:u,inssEffectiveRate:c}=ot(t),D=+(s*z).toFixed(2),$=+(u+D+r+d+i).toFixed(2),x=Math.max(0,+(t-$).toFixed(2)),y=st(x),I=y.aliquota,C=y.deducao;let m=0;I>0&&x>0&&(m=x*(I/100)-C,m=Math.max(0,+m.toFixed(2)));const o=t>0&&m>0?+(m/t*100).toFixed(2):0,q=+(u+m).toFixed(2),G=Math.max(0,+(t-q).toFixed(2));return{input:e,grossSalary:t,inssDiscount:u,inssEffectiveRate:c,dependentsCount:s,dependentsDeduction:D,alimonyExpenses:r,medicalExpenses:d,educationExpenses:i,totalDeductions:$,taxableBase:x,faixa:y,aliquotaNominal:I,deductionParcel:C,taxDue:m,effectiveRate:o,totalMandatoryDiscounts:q,netSalary:G,isExempt:m===0}}class it{constructor(){T(this,"ctx",null);T(this,"currentTweens",{});T(this,"previousValues",{taxDue:0,grossSalary:0,inssDiscount:0,totalDeductions:0,taxableBase:0,effectiveRate:0,netSalary:0})}initEntranceAnimations(){this.ctx=p.context(()=>{p.from(".hero-badge, .hero-title, .hero-subtitle",{y:20,opacity:0,duration:.8,stagger:.12,ease:"power3.out"}),p.from(".calculator-form-card",{y:30,opacity:0,duration:.9,delay:.25,ease:"power3.out"})})}animateCounters(t,s,i,r,d,u,c){const D=document.getElementById("kpi-tax-due"),$=document.getElementById("kpi-gross"),x=document.getElementById("kpi-inss"),y=document.getElementById("kpi-deductions"),I=document.getElementById("kpi-base"),C=document.getElementById("kpi-effective"),m=document.getElementById("kpi-net");if(Object.values(this.currentTweens).forEach(o=>o==null?void 0:o.kill()),D){const o={val:this.previousValues.taxDue};this.currentTweens.taxDue=p.to(o,{val:t,duration:1.1,ease:"power2.out",onUpdate:()=>{D.textContent=a(o.val)},onComplete:()=>{this.previousValues.taxDue=t,D.textContent=a(t)}})}if($){const o={val:this.previousValues.grossSalary};this.currentTweens.grossSalary=p.to(o,{val:s,duration:1,ease:"power2.out",onUpdate:()=>{$.textContent=a(o.val)},onComplete:()=>{this.previousValues.grossSalary=s,$.textContent=a(s)}})}if(x){const o={val:this.previousValues.inssDiscount};this.currentTweens.inssDiscount=p.to(o,{val:i,duration:1,ease:"power2.out",onUpdate:()=>{x.textContent=a(o.val)},onComplete:()=>{this.previousValues.inssDiscount=i,x.textContent=a(i)}})}if(y){const o={val:this.previousValues.totalDeductions};this.currentTweens.totalDeductions=p.to(o,{val:r,duration:1,ease:"power2.out",onUpdate:()=>{y.textContent=a(o.val)},onComplete:()=>{this.previousValues.totalDeductions=r,y.textContent=a(r)}})}if(I){const o={val:this.previousValues.taxableBase};this.currentTweens.taxableBase=p.to(o,{val:d,duration:1,ease:"power2.out",onUpdate:()=>{I.textContent=a(o.val)},onComplete:()=>{this.previousValues.taxableBase=d,I.textContent=a(d)}})}if(C){const o={val:this.previousValues.effectiveRate};this.currentTweens.effectiveRate=p.to(o,{val:u,duration:1,ease:"power2.out",onUpdate:()=>{C.textContent=h(o.val,2)},onComplete:()=>{this.previousValues.effectiveRate=u,C.textContent=h(u,2)}})}if(m){const o={val:this.previousValues.netSalary};this.currentTweens.netSalary=p.to(o,{val:c,duration:1,ease:"power2.out",onUpdate:()=>{m.textContent=a(o.val)},onComplete:()=>{this.previousValues.netSalary=c,m.textContent=a(c)}})}}animateResultsReveal(){const t=document.getElementById("results-section");t&&p.fromTo(t,{opacity:0,y:30},{opacity:1,y:0,duration:.7,ease:"power2.out"})}destroy(){var t;(t=this.ctx)==null||t.revert()}}const V=new it,M=document.getElementById("ir-form"),E=document.getElementById("gross-salary"),g=document.getElementById("dependents-count"),S=document.getElementById("education-expenses"),R=document.getElementById("alimony-expenses"),b=document.getElementById("medical-expenses"),P=document.getElementById("btn-clear"),k=document.getElementById("table-entradas-body"),L=document.getElementById("table-deducoes-body"),U=document.getElementById("table-calculo-body"),F=document.getElementById("kpi-faixa-badge"),A=document.getElementById("kpi-summary-text");let n=null;function O(){return{grossSalary:N(E.value),dependentsCount:j(g.value),educationExpenses:N(S.value),alimonyExpenses:N(R.value),medicalExpenses:N(b.value)}}function dt(e){if(k&&(k.innerHTML=`
      <tr>
        <td><strong>Renda Mensal Bruta (Salário)</strong></td>
        <td>Rendimento formalizado antes dos descontos</td>
        <td class="col-highlight-total">${a(e.grossSalary)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total de Entradas Brutas</strong></td>
        <td>Base inicial para apuração tributária</td>
        <td class="col-highlight-total"><strong>${a(e.grossSalary)}</strong></td>
      </tr>
    `),L){const t=e.dependentsCount>0?`${e.dependentsCount} dependente(s) × ${a(z)}/mês`:"Nenhum dependente informado";L.innerHTML=`
      <tr class="table-row-highlight">
        <td><strong>Previdência Oficial (INSS)</strong></td>
        <td>Desconto progressivo automático (${h(e.inssEffectiveRate,2)} efetivo)</td>
        <td class="col-highlight-profit"><strong>${a(e.inssDiscount)}</strong></td>
      </tr>
      <tr>
        <td><strong>Dedução por Dependentes</strong></td>
        <td>${t}</td>
        <td>${a(e.dependentsDeduction)}</td>
      </tr>
      <tr>
        <td><strong>Pensão Alimentícia</strong></td>
        <td>Valor mensal fixado judicialmente</td>
        <td>${a(e.alimonyExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas Médicas</strong></td>
        <td>Gastos com saúde, planos e consultas</td>
        <td>${a(e.medicalExpenses)}</td>
      </tr>
      <tr>
        <td><strong>Despesas com Ensino</strong></td>
        <td>Instrução, escolas, faculdades e cursos</td>
        <td>${a(e.educationExpenses)}</td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Total Geral de Deduções</strong></td>
        <td>Soma do INSS e demais deduções legais</td>
        <td class="col-highlight-profit"><strong>${a(e.totalDeductions)}</strong></td>
      </tr>
    `}if(U){const t=e.isExempt?'<span style="color: var(--positive); font-weight: 700;">Isento de IRRF</span>':`<span style="color: var(--ink); font-weight: 700;">${e.faixa.label}</span>`,s=e.deductionParcel>0?a(e.deductionParcel):"R$ 0,00 (Faixa Isenta)";U.innerHTML=`
      <tr>
        <td><strong>Base de Cálculo do Imposto</strong></td>
        <td>Salário Bruto (${a(e.grossSalary)}) – Deduções Totais (${a(e.totalDeductions)})</td>
        <td class="col-highlight-total"><strong>${a(e.taxableBase)}</strong></td>
      </tr>
      <tr>
        <td><strong>Faixa da Tabela Progressiva</strong></td>
        <td>Enquadramento pela base de cálculo</td>
        <td>${t}</td>
      </tr>
      <tr>
        <td><strong>Alíquota Nominal da Faixa</strong></td>
        <td>Percentual aplicado sobre a base de cálculo</td>
        <td><strong>${h(e.aliquotaNominal,1)}</strong></td>
      </tr>
      <tr>
        <td><strong>Parcela a Deduzir</strong></td>
        <td>Abatimento legal correspondente à faixa</td>
        <td>${s}</td>
      </tr>
      <tr class="table-row-highlight">
        <td><strong>Imposto Retido na Fonte (IRRF)</strong></td>
        <td>(Base de Cálculo × Alíquota) – Parcela a Deduzir</td>
        <td class="col-highlight-profit" style="font-size: 16px;"><strong>${a(e.taxDue)}</strong></td>
      </tr>
      <tr>
        <td><strong>Alíquota Efetiva do IRRF</strong></td>
        <td>Percentual do imposto retido sobre o salário bruto total</td>
        <td><strong>${h(e.effectiveRate,2)}</strong></td>
      </tr>
      <tr>
        <td><strong>Total Descontado em Folha</strong></td>
        <td>Desconto do INSS (${a(e.inssDiscount)}) + IRRF (${a(e.taxDue)})</td>
        <td class="col-highlight-profit"><strong>${a(e.totalMandatoryDiscounts)}</strong></td>
      </tr>
      <tr class="table-row-total">
        <td><strong>Salário Líquido Estimado</strong></td>
        <td>Renda bruta mensal menos os descontos obrigatórios (INSS + IRRF)</td>
        <td class="col-highlight-total" style="font-size: 16px;"><strong>${a(e.netSalary)}</strong></td>
      </tr>
    `}}function f(e=!1){const t=O();n=lt(t),F&&(n.isExempt?(F.textContent="Isento de IRRF",F.className="lime-chip"):(F.textContent=`Faixa ${n.faixa.faixaIndex} (${h(n.aliquotaNominal,1)})`,F.className="lime-chip")),A&&(n.grossSalary===0?A.textContent="Informe sua renda mensal para calcular a retenção.":n.isExempt?A.textContent=`Base de ${a(n.taxableBase)} isenta de IRRF (INSS de ${a(n.inssDiscount)} deduzido).`:A.textContent=`Alíquota efetiva de ${h(n.effectiveRate,2)} sobre a renda bruta de ${a(n.grossSalary)} (INSS: ${a(n.inssDiscount)}).`),V.animateCounters(n.taxDue,n.grossSalary,n.inssDiscount,n.totalDeductions,n.taxableBase,n.effectiveRate,n.netSalary),dt(n),e&&V.animateResultsReveal()}function rt(){v(E,0),g.value="0",v(S,0),v(R,0),v(b,0),tt(),f(!1)}function _(){J(),v(E,0),g.value="0",v(S,0),v(R,0),v(b,0),g.addEventListener("input",()=>{const t=j(g.value);g.value=String(Math.max(0,t))}),M==null||M.addEventListener("submit",t=>{t.preventDefault(),f(!0)}),P==null||P.addEventListener("click",rt),Q({subtitle:"Apuração de Imposto de Renda Retido na Fonte (IRRF)",ensureCalculated:()=>{n||f(!1)},getSummary:()=>{const t=O();return`Renda Bruta: ${a(t.grossSalary)} • Dependentes: ${t.dependentsCount}`}}),X({ensureCalculated:()=>{n||f(!1)},getPayload:()=>{if(!n)return null;const t=n.grossSalary,s=t>0?n.netSalary/t*100:0,i=t>0?n.inssDiscount/t*100:0,r=t>0?n.taxDue/t*100:0;return{badge:"Imposto de Renda",title:"Apuração Mensal de IRRF & INSS",heroLabel:"Salário Líquido Estimado",heroValue:a(n.netSalary),heroSubtitle:n.isExempt?"Isento de retenção de Imposto de Renda na fonte":`Alíquota efetiva de IRRF: ${h(n.effectiveRate,2)} (${n.faixa.label})`,proportionBar:t>0?[{label:"Líquido",pct:s,color:"#d7f58b"},{label:"INSS",pct:i,color:"#528a74"},{label:"IRRF",pct:r,color:"#fb7185"}]:void 0,metrics:[{label:"Renda Bruta",value:a(t)},{label:"INSS",value:a(n.inssDiscount)},{label:"IRRF Retido",value:a(n.taxDue),accent:n.taxDue>0?"danger":"lime"}],paramsLine:`Bruto: ${a(t)} • Dependentes: ${n.dependentsCount} • Deduções Totais: ${a(n.totalDeductions)}`,fileSlug:"imposto-de-renda"}}}),V.initEntranceAnimations(),K([{label:"Salário R$ 4.500",apply:()=>{E.value=l(4500),g.value="0",S.value=l(0),R.value=l(0),b.value=l(0),f(!0)}},{label:"Salário R$ 7.500 + 1 dep.",apply:()=>{E.value=l(7500),g.value="1",S.value=l(0),R.value=l(0),b.value=l(0),f(!0)}},{label:"Salário R$ 15.000 + 2 dep.",apply:()=>{E.value=l(15e3),g.value="2",S.value=l(0),R.value=l(0),b.value=l(450),f(!0)}}]),Y({getParams:()=>{const t=O();return{renda:t.grossSalary,dep:t.dependentsCount,ensino:t.educationExpenses>0?t.educationExpenses:null,pensao:t.alimonyExpenses>0?t.alimonyExpenses:null,saude:t.medicalExpenses>0?t.medicalExpenses:null}},applyParams:t=>{const s=w(t,"renda"),i=Z(t,"dep"),r=w(t,"ensino"),d=w(t,"pensao"),u=w(t,"saude");let c=!1;return s!==null&&(E.value=l(s),c=!0),i!==null&&(g.value=String(i),c=!0),r!==null&&(S.value=l(r),c=!0),d!==null&&(R.value=l(d),c=!0),u!==null&&(b.value=l(u),c=!0),c},onAfterHydrate:()=>f(!0)})||f(!1)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",_):_();
