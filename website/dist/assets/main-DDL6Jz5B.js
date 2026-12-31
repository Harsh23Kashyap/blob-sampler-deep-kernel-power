(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))s(a);new MutationObserver(a=>{for(const i of a)if(i.type==="childList")for(const o of i.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function n(a){const i={};return a.integrity&&(i.integrity=a.integrity),a.referrerPolicy&&(i.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?i.credentials="include":a.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function s(a){if(a.ep)return;a.ep=!0;const i=n(a);fetch(a.href,i)}})();async function ee(){const e=await fetch(new URL("data.json",document.baseURI),{cache:"no-store"});if(!e.ok)throw new Error(`HTTP ${e.status}`);const t=await e.json();if(t.schema!==1||!Array.isArray(t.claims))throw new Error("unexpected data shape");return t}function U(e,t,n,s){const a={schema:1,package_version:n.package_version,data_sha256:n.data_sha256,claim_ids:s,exported_at:new Date().toISOString(),...t},i=new Blob([JSON.stringify(a,null,1)],{type:"application/json"}),o=document.createElement("a");o.href=URL.createObjectURL(i),o.download=e,o.click(),URL.revokeObjectURL(o.href)}const q=window.matchMedia("(prefers-reduced-motion: reduce)");class te{constructor(t,n,s,a){this.steps=t,this.intervalMs=n,this.onStep=s,this.onState=a,document.addEventListener("visibilitychange",()=>{document.hidden&&this.pause()})}steps;intervalMs;onStep;onState;timer;step=0;play(){if(q.matches){this.jump(this.steps-1);return}this.timer===void 0&&(this.onState("playing"),this.timer=window.setInterval(()=>{if(this.step>=this.steps-1){this.stop("done");return}this.jump(this.step+1)},this.intervalMs))}pause(){this.timer!==void 0&&this.stop("paused")}reset(){this.stop("paused"),this.jump(0)}jump(t){this.step=Math.max(0,Math.min(t,this.steps-1)),this.onStep(this.step)}stop(t){window.clearInterval(this.timer),this.timer=void 0,this.onState(t)}}function se(e,t){try{const n=localStorage.getItem(e);if(!n)return t;const s=JSON.parse(n);return typeof s=="object"&&s!==null?{...t,...s}:t}catch{return t}}function G(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}const B="blobd-inspector",I={mmd_d:"MMD-D",mmd_o:"MMD-O (my variant)"},ne={mmd_d:["C1","C3","C5"],mmd_o:["C6","C5"]},ae={repro:"Reproduction, n_b = 40, released sampler, development seeds",ext:"Extension, n_b = 20, released sampler setting against Table 6 setting"},re="http://www.w3.org/2000/svg",T=document.querySelector("#status"),N=document.querySelector("#error"),g=document.querySelector("#app"),M=e=>e.replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]),v=e=>e.reduce((t,n)=>t+n,0);function ie(e,t){const n=e.claims.find(s=>s.id===t);if(!n)throw new Error(`claim ${t} missing`);return n.text}function h(e,t,n){const s=e.claims.find(a=>a.id===t);if(!s||s.display_values[n]===void 0)throw new Error(`claim ${t} value ${n} missing`);return s.display_values[n]}const w=(e,t)=>`<p class="claim">${M(ie(e,t))} <span class="cid">${t}</span></p>`;function d(e,t,n){const s=document.createElementNS(re,e);for(const[a,i]of Object.entries(t))s.setAttribute(a,String(i));return n!==void 0&&(s.textContent=n),s}function J(e,t,n){const s=(e+n)/2,a=Math.sqrt(((e-n)/2)**2+t*t),i=.5*Math.atan2(2*t,e-n)*180/Math.PI;return{rx:2*Math.sqrt(s+a),ry:2*Math.sqrt(Math.max(s-a,0)),angle:i}}function oe(e){const t=u=>Number(h(e,"C5",u)),n=J(t(0),t(1),t(2)),s=J(t(3),t(4),t(3)),a=d("svg",{viewBox:"0 0 360 300",role:"img",class:"plate","aria-label":"Corner blob covariance at 2 standard deviations in the two settings: the Table 6 ellipse lies along the diagonal, the released sampler ellipse leans less steeply. Both have the same axis lengths."}),i=230,o=150,b=160;a.append(d("line",{x1:o-125,y1:b,x2:o+125,y2:b,class:"axis"}),d("line",{x1:o,y1:b-125,x2:o,y2:b+125,class:"axis"}));const m=(u,l)=>d("ellipse",{cx:o,cy:b,rx:u.rx*i,ry:u.ry*i,transform:`rotate(${-u.angle} ${o} ${b})`,class:l});a.append(m(s,"ell-table"),m(n,"ell-code"));const $=d("g",{class:"locator",transform:"translate(292 34)"});for(let u=0;u<3;u++)for(let l=0;l<3;l++)$.append(d("circle",{cx:u*20,cy:l*20,r:u===0&&l===2?6:3,class:u===0&&l===2?"loc-on":"loc"}));return a.append($,d("text",{x:282,y:104,class:"plate-note"},"blob centres")),a.append(d("text",{x:18,y:286,class:"lbl-table"},"Table 6 setting"),d("text",{x:200,y:286,class:"lbl-code"},"released sampler")),a}function le(e,t){const n=e.trials.mmd_d,s=n.map(p=>(v(p.released)-v(p.table6))/p.released.length),a=e.analysis.mmd_d,i=Math.min(-.3,Math.floor(Math.min(...s)*10)/10),o=Math.max(.3,Math.ceil(Math.max(...s)*10)/10),b=640,m=240,$=24,u=24,l=120,f=p=>$+(p-i)/(o-i)*(b-$-u),x=d("svg",{viewBox:`0 0 ${b} ${m}`,class:"chart",role:"img","aria-label":`MMD-D power difference per trial, released minus Table 6, for ${n.length} trials. Mean ${h(e,"C1",2)}, 95 percent interval ${h(e,"C1",4)} to ${h(e,"C1",5)}. Target ${h(e,"C4",0)}, tie margin ${h(e,"C4",1)}.`});x.append(d("rect",{x:f(a.ci95[0]),y:l-34,width:f(a.ci95[1])-f(a.ci95[0]),height:68,class:"ci"}));for(let p=Math.ceil(i*10);p<=Math.floor(o*10);p++){const y=p/10;x.append(d("line",{x1:f(y),y1:l+44,x2:f(y),y2:l+50,class:"tick"}),d("text",{x:f(y),y:l+66,class:"tick-l","text-anchor":"middle"},y===0?"0":y.toFixed(1)))}x.append(d("line",{x1:$,y1:l+44,x2:b-u,y2:l+44,class:"axis"}));const D=(p,y,S,_)=>{x.append(d("line",{x1:f(p),y1:l-70,x2:f(p),y2:l+44,class:"ref"}),d("text",{x:f(p)+_,y:l-60,class:"ref-l","text-anchor":S},y))};D(-.05,`tie margin ${h(e,"C4",1)}`,"end",-6),D(.1,`target ${h(e,"C4",0)}`,"start",6);const E=new Map;return n.forEach((p,y)=>{const S=Math.round(s[y]*1e3),_=E.get(S)??0;E.set(S,_+1);const j=l+30-_*9;x.append(d("circle",{cx:f(s[y]),cy:j,r:4,class:p.seed===t?"dot dot-on":"dot"})),p.seed===t&&x.append(d("circle",{cx:f(s[y]),cy:j,r:9,class:"ring"}))}),x.append(d("line",{x1:f(a.mean_diff),y1:l-34,x2:f(a.mean_diff),y2:l+34,class:"mean"})),x.append(d("text",{x:f(a.mean_diff),y:l+86,class:"mean-l","text-anchor":"middle"},`mean ${h(e,"C1",2)}`)),x.append(d("text",{x:$,y:m-6,class:"tick-l","text-anchor":"start"},"power difference, released minus Table 6")),x}function K(e,t,n=""){const s=e[0].hits.length,a=12,i=70,o=d("svg",{viewBox:`0 0 ${i+s*a+8} ${e.length*30+10}`,class:`strip ${n}`.trim(),role:"img","aria-label":t});return e.forEach((b,m)=>{const $=10+m*30;o.append(d("text",{x:0,y:$+9,class:"strip-l"},b.label)),b.hits.forEach((u,l)=>{const f=i+l*a;o.append(d("rect",{x:f+2,y:$,width:8,height:12,rx:1,class:u?`hit ${b.cls}`:"miss"})),e.length===2&&e[0].hits[l]!==e[1].hits[l]&&o.append(d("rect",{x:f+.5,y:$-1.5,width:11,height:15,rx:2,class:"disc"}))})}),o}function z(e,t,n=""){const s=e.hits.length;return K([{hits:e.hits,label:"released",cls:"hit-code"}],`${I[t]} at n_b = 40, trial seed ${e.seed}: rejected on ${v(e.hits)} of ${s} test sets.`,n)}function de(e){const t=e.released.length;return K([{hits:e.released,label:"released",cls:"hit-code"},{hits:e.table6,label:"Table 6",cls:"hit-table"}],`Released sampler setting rejected ${v(e.released)} of ${t} test pairs, Table 6 setting rejected ${v(e.table6)} of ${t}; ringed pairs are where the two settings disagree.`)}function ce(e){const t=se(B,{setting:"repro",method:"mmd_d"});let n=t.setting==="ext"?"ext":"repro",s=t.method==="mmd_o"?"mmd_o":"mmd_d";const a=()=>(n==="repro"?e.reproduction[s]:e.trials[s]).map(r=>r.seed),i=e.reproduction.mmd_d,o=i.reduce((r,c)=>v(c.hits)<v(r.hits)?c:r),b=i.indexOf(o);let m=n==="repro"&&s==="mmd_d"?b:0;g.innerHTML=`
  <header class="hero stack-grid">
    <div class="hero-text">
      <p class="kicker">Reproduction and one paired experiment on the Blob-D benchmark</p>
      <h1>Can a learned deep kernel make a <span class="nw">two-sample</span> test more powerful?</h1>
      <p class="lede">Liu, Xu, Lu, Zhang, Gretton and Sutherland train a deep network inside the kernel of an MMD two-sample test, choosing it to make the test detect a difference between two distributions as often as possible. On Blob-D, their hardest synthetic benchmark, they report that the learned kernel (MMD-D) detects the difference almost every time. I reran that experiment on a CPU with the released code's training loop and sampler.</p>
      <div class="finding">
        <h2 class="h-small">Reproduction at n_b&nbsp;=&nbsp;40, <span class="nw">MMD-D</span>, released sampler, development seeds</h2>
        ${w(e,"C7")}
      </div>
      <p><a class="action" href="#inspector" id="open-example">Open this trial in the inspector</a></p>
    </div>
    <figure class="hero-plate">
      <figcaption>
        <h2 class="h-small">Saved example: reproduction trial, <span class="nw">MMD-D</span>, n_b&nbsp;=&nbsp;40, seed ${o.seed}</h2>
      </figcaption>
      <div class="scroll-region" role="region" aria-label="Test sets for the saved reproduction trial" tabindex="0"><div class="hero-strip-host"></div></div>
      <p class="note">Each mark is one of the ${o.hits.length} test sets in this trial, filled where the test rejected the null: ${v(o.hits)} of ${o.hits.length}. <span class="cid">C7</span></p>
    </figure>
  </header>

  <section aria-labelledby="paper-h">
    <h2 id="paper-h">The paper: learning a kernel for a two-sample test</h2>
    <div class="prose">
      <p>A two-sample test asks whether two sets of samples come from the same distribution. The maximum mean discrepancy (MMD) compares the two sets through a kernel, and how well it detects a difference depends on that kernel. Liu, Xu, Lu, Zhang, Gretton and Sutherland (ICML) train a deep network inside the kernel on one split of the data so that an estimate of test power is as high as possible, then run a permutation test on fresh data with the trained kernel.</p>
      <p>Blob-D is their hardest synthetic case: two mixtures of nine Gaussian blobs on a 3 by 3 grid, where the second distribution differs from the first only in how each blob is tilted. A test needs a kernel that notices local shape, which is what the learned kernel is built for.</p>
    </div>
  </section>

  <section aria-labelledby="repro-h">
    <h2 id="repro-h">What I reproduced: MMD-D at n_b&nbsp;=&nbsp;40, development seeds</h2>
    <div class="prose">
      <p>I rewrote the released training and test loop for a CPU and kept the released sampler bit for bit. The paper's Table 4 power for MMD-D on Blob-D at this sample size was the bar.</p>
      ${w(e,"C7")}
      ${w(e,"C9")}
      <h3>Type-I check under the null, development seeds</h3>
      ${w(e,"C8")}
    </div>
  </section>

  <section aria-labelledby="ext-h">
    <h2 id="ext-h">My extension at n_b&nbsp;=&nbsp;20: the Table 6 setting against the released sampler setting</h2>
    <div class="prose">
      <p>The paper's Table 6 lists a covariance Sigma for each blob of the second distribution. The released sampler draws z and forms z @ L, with L the lower Cholesky factor of Sigma, so its blobs have covariance L^T L. The two settings give each blob the same axis lengths and a different tilt. I asked whether MMD-D power is the same in both settings.</p>
      <p>At n_b = 40 both settings sat at the ceiling, so the sealed experiment ran at n_b = 20, where power is near one half and a difference can show. Each trial trains one kernel per setting on the same seed and tests it on 50 fresh test pairs.</p>
    </div>
    <h3>The corner blob in the two settings</h3>
    <figure class="hero-plate plate-fig">
      <div class="scroll-region plate-region" role="region" aria-label="Corner blob covariance plate" tabindex="0"><div class="plate-host"></div></div>
      <figcaption>
        <dl class="pair-list mats">
          <dt>Table 6 setting</dt><dd><code>[[${M(h(e,"C5",3))}, ${M(h(e,"C5",4))}], [${M(h(e,"C5",4))}, ${M(h(e,"C5",3))}]]</code></dd>
          <dt>Released sampler setting</dt><dd><code>[[${M(h(e,"C5",0))}, ${M(h(e,"C5",1))}], [${M(h(e,"C5",1))}, ${M(h(e,"C5",2))}]]</code></dd>
        </dl>
        <p class="note">Ellipses at 2 standard deviations, drawn from these two matrices. <span class="cid">C5</span></p>
      </figcaption>
    </figure>
    <h3>MMD-D at n_b&nbsp;=&nbsp;20, released sampler setting minus Table 6 setting</h3>
    <div class="prose">
      ${w(e,"C1")}
      <p class="verdict">Verdict under the sealed rule: inconclusive. No difference of the ${M(h(e,"C4",0))} size tested for, but one of up to about ${M(h(e,"C15",6))} either way is not ruled out.</p>
      ${w(e,"C2")}
      ${w(e,"C3")}
      ${w(e,"C4")}
      ${w(e,"C10")}
    </div>
    <figure class="chart-fig">
      <figcaption id="chart-cap">MMD-D power difference for each of the 35 paired trials at n_b = 20, released sampler setting minus Table 6 setting. The shaded band is the 95 percent interval; the ringed dot is the extension trial open in the inspector.</figcaption>
      <div class="scroll-region" role="region" aria-labelledby="chart-cap" tabindex="0"><div class="chart-host"></div></div>
    </figure>
    <h3>Control at n_b&nbsp;=&nbsp;20: <span class="nw">MMD-O</span>, my variant, same seeds</h3>
    <div class="prose">
      ${w(e,"C6")}
      ${w(e,"C13")}
    </div>
  </section>

  <section id="inspector" aria-labelledby="insp-h" class="inspector">
    <h2 id="insp-h">Trial inspector</h2>
    <p class="prose">Pick a setting, a method and a trial. Each mark is one test set: filled where the test rejected the null. In the extension, the two rows are the two settings on the same seed, and ringed marks are where they disagree. Counts come from the raw trial records.</p>
    <div class="controls">
      <div class="seg" role="group" aria-label="Setting">
        <button type="button" data-setting="repro">Reproduction, n_b = 40</button>
        <button type="button" data-setting="ext">Extension, n_b = 20</button>
      </div>
      <div class="seg" role="group" aria-label="Method">
        <button type="button" data-method="mmd_d">MMD-D</button>
        <button type="button" data-method="mmd_o">MMD-O</button>
      </div>
      <label class="field">Trial seed <select id="seed"></select></label>
      <button type="button" id="play">Step through trials</button>
      <p class="playstate">Playback: <span id="playstate">stopped</span></p>
    </div>
    <p id="motion-note" class="note" hidden>Reduced motion is on, so step through is off; pick trials from the list.</p>
    <h3 id="insp-setting" class="h-small"></h3>
    <div class="scroll-region" role="region" aria-label="Test sets for the selected trial" tabindex="0"><div class="strip-host"></div></div>
    <div id="inspect-summary" class="summary" aria-live="polite"></div>
    <p><button type="button" id="export" class="action">Export this trial record</button></p>
    <p class="note">The file carries the package version, the data sha256 and the claim ids. Check it with <code>python3 website/tools/check_export.py &lt;file&gt;</code> from the package folder.</p>
  </section>

  <section aria-labelledby="more-h" class="disclosures">
    <h2 id="more-h">Methods, evidence and sources</h2>
    <details id="methods"><summary>Methods and limits</summary>
      <div class="prose">
        <p>MMD-D follows the released code: a deep kernel trained on J, the ratio of the MMD estimate to its standard deviation, then a permutation test at level 0.05 on held-out test pairs. MMD-O here is my own variant, a Gaussian kernel on the inputs with one bandwidth trained on J, not the authors' baseline code. The released permutation p-value omits the +1 correction, and I kept it that way. The analysis rule, the target and the tie margin were sealed before the run.</p>
        <p>Limits: one sample size per part, one dataset, a CPU reimplementation in float32 on one machine.</p>
      </div>
    </details>
    <details><summary>Evidence: validation and rerun</summary>
      <div class="prose">${w(e,"C11")}${w(e,"C12")}</div>
    </details>
    <details><summary>Not run</summary>
      <div class="prose">${w(e,"C14")}</div>
    </details>
    <details><summary>Sources and licenses</summary>
      <div class="prose">
        <p>Paper: Feng Liu, Wenkai Xu, Jie Lu, Guangquan Zhang, Arthur Gretton, Danica J. Sutherland, <a href="https://arxiv.org/abs/2002.09116">Learning Deep Kernels for Non-Parametric Two-Sample Tests</a>, ICML. Code: <a href="https://github.com/fengliu90/DK-for-TST">DK-for-TST</a>, MIT License. Data: Blob-S and Blob-D, synthetic, generated by that code.</p>
        <p>Design review used the Unslop signs list by Damir Sokolovsky, CC BY 4.0.</p>
      </div>
    </details>
  </section>`,g.querySelector(".hero-strip-host").append(z(o,"mmd_d","hero-strip")),g.querySelector(".plate-host").append(oe(e));const $=g.querySelector(".chart-host"),u=g.querySelector(".strip-host"),l=g.querySelector("#inspect-summary"),f=g.querySelector("#insp-setting"),x=g.querySelector("#seed"),D=g.querySelector("#play"),E=g.querySelector("#playstate"),p=()=>{x.innerHTML=a().map((r,c)=>`<option value="${r}"${c===m?" selected":""}>${r}</option>`).join("")};function y(){g.querySelectorAll("[data-method]").forEach(C=>C.setAttribute("aria-pressed",String(C.dataset.method===s))),g.querySelectorAll("[data-setting]").forEach(C=>C.setAttribute("aria-pressed",String(C.dataset.setting===n))),f.textContent=`${ae[n]}, ${I[s]}`;const r=n==="ext"&&s==="mmd_d"?m:-1;if($.replaceChildren(le(e,r>=0?e.trials.mmd_d[r].seed:-1)),n==="repro"){const C=e.reproduction[s],k=C[m];x.value=String(k.seed),u.replaceChildren(z(k,s));const X=k.hits.length,Y=v(k.hits),Z=v(C.map(R=>v(R.hits))),Q=v(C.map(R=>R.hits.length));l.innerHTML=`<p><strong>Reproduction, ${I[s]}, trial seed ${k.seed}.</strong></p>
        <dl class="pair-list"><dt>This trial</dt><dd>${Y} of ${X} test sets rejected</dd><dt>All ${C.length} development trials</dt><dd>${Z} of ${Q} test sets rejected</dd>${s==="mmd_d"?`<dt>Table ${M(h(e,"C7",4))} reports</dt><dd>${M(h(e,"C7",3))}</dd>`:""}</dl>`;return}const c=e.trials[s][m];x.value=String(c.seed),u.replaceChildren(de(c));const L=c.released.length,O=v(c.released),P=v(c.table6),V=c.released.filter((C,k)=>C!==c.table6[k]).length,W=O===P?"Both settings rejected equally often":O>P?"The released sampler setting rejected more often":"The Table 6 setting rejected more often";l.innerHTML=`<p><strong>Extension, ${I[s]}, trial seed ${c.seed}.</strong> ${W}.</p>
      <dl class="pair-list"><dt>Released sampler setting</dt><dd>${O} of ${L} test pairs rejected</dd><dt>Table 6 setting</dt><dd>${P} of ${L} test pairs rejected</dd><dt>Disagreements</dt><dd>${V} of ${L} test pairs</dd></dl>`}let S;const _=()=>{S?.pause(),S=new te(a().length,700,r=>{m=r,y()},r=>{E.textContent=r,D.textContent=r==="playing"?"Pause":"Step through trials"})},j=()=>{G(B,{setting:n,method:s}),m=0,_(),p(),y()};g.querySelectorAll("[data-method]").forEach(r=>r.addEventListener("click",()=>{s=r.dataset.method,j()})),g.querySelectorAll("[data-setting]").forEach(r=>r.addEventListener("click",()=>{n=r.dataset.setting,j()})),x.addEventListener("change",()=>{m=Math.max(0,a().indexOf(Number(x.value))),y()}),g.querySelector("#open-example").addEventListener("click",()=>{n="repro",s="mmd_d",G(B,{setting:n,method:s}),_(),m=b,p(),y()}),_(),D.addEventListener("click",()=>{E.textContent==="playing"?S.pause():(m>=a().length-1&&S.jump(0),S.play())});const H=()=>{D.hidden=q.matches,g.querySelector("#motion-note").hidden=!q.matches,q.matches&&S?.pause()};q.addEventListener("change",H),H(),g.querySelector("#export").addEventListener("click",()=>{if(n==="repro"){const c=e.reproduction[s][m];U(`blobd-reproduction-${s}-${c.seed}.json`,{setting:"reproduction",method:s,seed:c.seed,n_b:40,test_sets:c.hits.length,released:{hits:c.hits,rejections:v(c.hits)}},e,["C7"]);return}const r=e.trials[s][m];U(`blobd-extension-${s}-${r.seed}.json`,{setting:"extension",method:s,seed:r.seed,n_b:20,test_pairs:r.released.length,released:{hits:r.released,rejections:v(r.released)},table6:{hits:r.table6,rejections:v(r.table6)},discordant_indices:r.released.flatMap((c,L)=>c!==r.table6[L]?[L]:[])},e,ne[s])}),p(),y()}const A=document.querySelector("#retry");async function F(e=!1){e&&A.setAttribute("aria-disabled","true"),T.hidden=!1,T.setAttribute("aria-busy","true"),T.textContent="Loading saved results",e||(N.hidden=!0);try{const t=await ee();if(!t.trials?.mmd_d?.length||!t.analysis?.mmd_d||!t.reproduction?.mmd_d?.length)throw new Error("unexpected data shape");ce(t),g.hidden=!1,g.setAttribute("data-ready",""),T.setAttribute("aria-busy","false"),T.textContent="Saved results loaded",T.hidden=!0;const n=document.activeElement===A;if(N.hidden=!0,n){const s=[...document.querySelectorAll("h1")].find(a=>a.getClientRects().length>0);s.tabIndex=-1,s.focus()}}catch{T.setAttribute("aria-busy","false"),T.textContent="",N.hidden=!1}finally{A.removeAttribute("aria-disabled")}}A.addEventListener("click",()=>{A.getAttribute("aria-disabled")!=="true"&&F(!0)});F();
