import{a as x}from"./navbar-1cIXgdFg.js";import{j as k}from"./masks-D619hrtP.js";const w=`
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="12" y1="17" x2="12" y2="22"></line>
    <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z"></path>
  </svg>
`,I=`
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="23 4 23 10 17 10"></polyline>
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
  </svg>
`,N=`
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
`;function O(n,r){const t=n>0?"+":"-",e=Math.abs(n);switch(r){case"currency":return`${t} ${x(e)}`;case"currencyPerMonth":return`${t} ${x(e)}/mês`;case"quotas":{const o=Math.round(e);return`${t} ${o} ${o===1?"cota":"cotas"}`}case"months":{const o=Math.round(e);return`${t} ${o} ${o===1?"mês":"meses"}`}case"percent":return`${t} ${e.toFixed(2).replace(".",",")} p.p.`;case"integer":default:return`${t} ${Math.round(e).toLocaleString("pt-BR")}`}}function L(n){const r=document.getElementById(n);if(!r||!r.parentElement)return null;const t=`delta-badge-${n}`;let e=document.getElementById(t);return e||(e=document.createElement("div"),e.id=t,e.className="kpi-delta-badge",e.hidden=!0,e.setAttribute("aria-live","polite"),r.insertAdjacentElement("afterend",e)),e}function g(){document.querySelectorAll(".kpi-delta-badge").forEach(n=>{n.hidden=!0,n.textContent="",n.className="kpi-delta-badge"})}function j(n){const r=document.querySelector(".results-section");if(!r)return{update:()=>{},clear:()=>{},isPinned:()=>!1};let t=null;const e=document.createElement("div");e.id="scenario-compare-bar",e.className="scenario-bar",e.innerHTML=`
    <div class="scenario-bar-info">
      <span class="scenario-pill" id="scenario-pill">COMPARAÇÃO A vs. B</span>
      <span class="scenario-summary" id="scenario-summary">
        Fixe o cenário atual como referência e ajuste os campos ou sliders para comparar o impacto ao vivo.
      </span>
    </div>
    <div class="scenario-bar-actions">
      <button type="button" id="btn-pin-scenario" class="scenario-btn scenario-btn-pin">
        ${w}
        <span>Fixar Cenário A</span>
      </button>
      <button type="button" id="btn-update-scenario" class="scenario-btn" hidden title="Substituir Cenário A pelos valores atuais">
        ${I}
        <span>Atualizar A</span>
      </button>
      <button type="button" id="btn-clear-scenario" class="scenario-btn scenario-btn-ghost" hidden title="Encerrar comparação">
        ${N}
        <span>Encerrar</span>
      </button>
    </div>
  `,r.insertBefore(e,r.firstChild);const o=e.querySelector("#scenario-pill"),C=e.querySelector("#scenario-summary"),m=e.querySelector("#btn-pin-scenario"),h=e.querySelector("#btn-update-scenario"),f=e.querySelector("#btn-clear-scenario");function b(){if(!t){e.classList.remove("is-active"),o.textContent="COMPARAÇÃO A vs. B",C.textContent="Fixe o cenário atual como referência e ajuste os campos ou sliders para comparar o impacto ao vivo.",m.hidden=!1,h.hidden=!0,f.hidden=!0;return}e.classList.add("is-active"),o.textContent="CENÁRIO A FIXADO",C.textContent=`${t.summary} — altere valores ou sliders para ver a diferença no Cenário B.`,m.hidden=!0,h.hidden=!1,f.hidden=!1}function y(){if(!t){g();return}const i=n.getSnapshot();if(!i){g();return}const d=t.modeKey!==void 0&&i.modeKey!==void 0&&t.modeKey!==i.modeKey,c=new Map;t.metrics.forEach(a=>c.set(a.elementId,a)),i.metrics.forEach(a=>{const s=L(a.elementId);if(!s)return;const u=c.get(a.elementId);if(!u||a.skip||d&&a.elementId==="kpi-resultado"){s.hidden=!0;return}const l=a.value-u.value,E=a.format==="percent"?.005:.01;if(s.hidden=!1,Math.abs(l)<E){s.className="kpi-delta-badge is-same",s.textContent="= Igual ao Cenário A";return}const M=O(l,a.format);let $="";if(Math.abs(u.value)>1e-4&&a.format!=="percent"){const p=l/Math.abs(u.value)*100;Number.isFinite(p)&&Math.abs(p)<=9999&&($=` (${p>0?"+":""}${p.toFixed(1).replace(".",",")}%)`)}let v="is-neutral";a.betterWhen==="higher"?v=l>0?"is-positive":"is-negative":a.betterWhen==="lower"&&(v=l<0?"is-positive":"is-negative"),s.className=`kpi-delta-badge ${v}`,s.textContent=`${M}${$} vs. A`})}function A(i=!1){var c;if(n.validate&&!n.validate())return;(c=n.ensureCalculated)==null||c.call(n);const d=n.getSnapshot();d&&(t=d,b(),y(),k(i?"Cenário A atualizado com os parâmetros atuais.":"Cenário A fixado! Agora altere os campos ou sliders para comparar."))}function S(){t&&(t=null,b(),g())}return m.addEventListener("click",()=>A(!1)),h.addEventListener("click",()=>A(!0)),f.addEventListener("click",()=>{S(),k("Comparação de cenários encerrada.")}),b(),{update:y,clear:S,isPinned:()=>t!==null}}export{j as s};
