"use strict";
/* Configuração dos simulados. Os bancos de questões estão em js/questions-*.js (window.BANKS). */
const EXAMS=[
  {id:"adm",btn:"Administrator",name:"Salesforce Administrator",full:70,minutes:105,pass:65,key:"sfadm",
   weights:[20,20,14,12,11,9,7,7],
   short:["Conf","Obj","Data","Sales","Serv","Auto","Prod","Agent"],
   info:[["Prova completa","70 questões (65 pontuadas e 5 não pontuadas)"],["Tempo da prova completa","105 minutos"],["Para passar","65%"],["Tópicos","8, com pesos aproximados do exame"]],
   note:"Simulado não oficial. Parte das questões não é pontuada (cerca de 1 a cada 14), vem misturada às outras sem aviso e só é identificada no relatório final."},
  {id:"mcpa",btn:"MCPA",name:"MuleSoft Platform Architect (MCPA)",full:65,minutes:120,pass:70,key:"sfmcpa",
   weights:[7,10,10,12,17,11,11,10,12],
   short:["Rede","Org","Design","Camadas","Gov","Impl","CH","Qual","Mon"],
   info:[["Prova completa","65 questões (60 pontuadas e 5 não pontuadas)"],["Tempo da prova completa","120 minutos"],["Para passar","70%"],["Tópicos","9, com os pesos do guia oficial"]],
   note:"Questões de múltipla escolha baseadas em cenários de arquitetura. Simulado não oficial."}
];
const MAXQ=70;

const app=document.getElementById("app"),L="ABCD";
let X=null,S=null,tm=null;

const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function sh(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
/* com o teste pausado, o relógio fica parado em pausedAt */
function rem(){return Math.max(0,S.end-(S.paused?S.pausedAt:Date.now()))}
function fmt(ms){const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h+":"+String(m).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function isOk(q){return q.a!==null&&q.o[q.a].c}
function topics(){return BANKS[X.id].topics}
function pool(b){return b.scored.concat(b.unscored)}

function stats(){
  const sc=S.qs.filter(q=>!q.u);
  return{sc:sc,ok:sc.filter(isOk).length,by:topics().map((t,i)=>{const a=sc.filter(q=>q.t===i);return{t:t,c:a.filter(isOk).length,n:a.length}})};
}

/* histórico de tentativas: fica no navegador, uma chave por simulado */
function hist(add){
  let h=[];try{h=JSON.parse(localStorage.getItem(X.key)||"[]")}catch(e){}
  if(add){h.push(add);h=h.slice(-15);try{localStorage.setItem(X.key,JSON.stringify(h))}catch(e){}}
  return h;
}

/* cada questão: q=[EN,PT], opções x=[EN,PT]; a resposta correta vem primeiro no banco */
function mk(u){return r=>({u:u,t:r[0],q:r[1],o:sh(r.slice(2,6).map((x,i)=>({x:x,c:i===0}))),h:r[6],e:r[7],a:null,f:false,tr:false,hs:false})}

/* Reparte n questões entre os tópicos.
   focus<0: segue os pesos do exame. focus>=0: cerca de 50% no tópico escolhido e o resto pelos pesos.
   Respeita a quantidade disponível em cada tópico e redistribui a sobra. */
function allocate(n,w,av,focus){
  const k=w.length;let want;
  if(focus>=0){const rest=w.reduce((a,b,i)=>i===focus?a:a+b,0);want=w.map(x=>x/rest*50);want[focus]=50}
  else{const s=w.reduce((a,b)=>a+b,0);want=w.map(x=>x/s*100)}
  const out=Array(k).fill(0);let left=n;
  while(left>0){
    const open=[...Array(k).keys()].filter(i=>out[i]<av[i]);
    if(!open.length)break;
    const tw=open.reduce((a,i)=>a+want[i],0)||open.length;
    const t=open.map(i=>({i:i,v:(want[i]||0)/tw*left}));
    let given=0;
    t.forEach(o=>{const g=Math.min(Math.floor(o.v),av[o.i]-out[o.i]);out[o.i]+=g;given+=g});
    left-=given;
    if(left>0){
      t.sort((a,b)=>(b.v%1)-(a.v%1));
      for(const o of t){if(left<=0)break;if(out[o.i]<av[o.i]){out[o.i]++;left--}}
    }
  }
  return out;
}

function setup(i){
  const e=EXAMS[i],b=BANKS[e.id],max=Math.min(MAXQ,pool(b).length),study=document.getElementById("ms"+i).checked;
  if(!study)return{e:e,b:b,max:max,n:Math.min(e.full,max),focus:-1,study:false};
  let n=parseInt(document.getElementById("n"+i).value,10);
  if(!(n>0))n=Math.min(e.full,max);
  return{e:e,b:b,max:max,n:Math.max(1,Math.min(max,n)),focus:parseInt(document.getElementById("f"+i).value,10),study:true};
}
function plan(i){
  const s=setup(i),nu=Math.round(s.n/14);
  return{n:s.n,nu:nu,mins:Math.max(1,Math.round(s.n*s.e.minutes/s.e.full)),need:Math.ceil((s.n-nu)*s.e.pass/100)};
}
function mode(i){document.getElementById("o"+i).style.display=document.getElementById("ms"+i).checked?"block":"none";hint(i)}
function hint(i){
  const p=plan(i);
  document.getElementById("h"+i).textContent=`${p.n} questões · tempo: ${p.mins} min · para passar: ${p.need} acertos nas ${p.n-p.nu} pontuadas.`;
}

function start(i){
  const s=setup(i);X=s.e;
  const all=pool(s.b),byT=s.b.topics.map((_,t)=>sh(all.filter(r=>r[0]===t)));
  const al=allocate(s.n,X.weights,byT.map(a=>a.length),s.focus);
  let rows=[];byT.forEach((a,t)=>{rows=rows.concat(a.slice(0,al[t]))});
  const p=plan(i),uidx=new Set(sh(rows.map((_,j)=>j)).slice(0,p.nu));
  const t=Date.now();
  S={qs:sh(rows.map((r,j)=>mk(uidx.has(j))(r))),i:0,t0:t,end:t+p.mins*60000,mins:p.mins,need:p.need,
     focus:s.focus,study:s.study,done:false,conf:false,paused:false,pausedAt:0,pt:0};
  clearInterval(tm);tm=setInterval(tick,1000);render();window.scrollTo(0,0);
}
function tick(){
  if(!S||S.done||S.paused)return;
  const e=document.getElementById("tm");if(e)e.textContent=fmt(rem());
  if(rem()<=0)finish();
}
function pause(){if(!S||S.done||S.paused)return;S.paused=true;S.pausedAt=Date.now();S.conf=false;render()}
function resume(){
  if(!S||!S.paused)return;
  const d=Date.now()-S.pausedAt;S.end+=d;S.pt+=d;S.paused=false;S.conf=false;render();
}
function finish(){
  if(S.paused){const d=Date.now()-S.pausedAt;S.end+=d;S.pt+=d;S.paused=false}
  S.done=true;S.fin=Math.min(Date.now(),S.end);clearInterval(tm);
  const s=stats();
  hist({d:new Date().toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}),p:Math.round(s.ok/s.sc.length*1000)/10,n:s.sc.length,
        f:S.focus>=0?topics()[S.focus]:"",s:S.study?1:0,by:s.by.map(b=>b.n?Math.round(b.c/b.n*100):null)});
  render();window.scrollTo(0,0);
}
function pick(k){const q=S.qs[S.i];if(S.study&&q.a!==null)return;q.a=k;render()}
function hintShow(){const q=S.qs[S.i];if(q.a===null)q.hs=true;render()}
function go(n){S.i=Math.max(0,Math.min(S.qs.length-1,n));S.conf=false;render();window.scrollTo(0,0)}
function flag(){const q=S.qs[S.i];q.f=!q.f;render()}
function tog(){const q=S.qs[S.i];q.tr=!q.tr;render()}
function conf(v){S.conf=v;render()}

function hd(){return`<div class="hd"><div class="brand"><span class="logo">SA</span>Simulado Admin</div><div><span class="mu">${esc(A)}</span> <button class="link" onclick="logout()">Sair</button></div></div>`}

function render(){
  if(A&&!users()[A])A=null;
  if(!A)return auth();
  if(!S)return home();
  if(S.done)return results();
  if(S.paused)return paused();
  exam();
}

function home(){
  app.innerHTML=hd()+`<div class="hero"><h1>Escolha o simulado</h1><p>Escolha entre o simulado, que reproduz a prova real, e o modo estudo, com quantidade, ênfase por tópico, dicas e explicações. As questões estão em inglês, como na prova, e cada uma tem um botão para traduzir ao português.</p></div>`+
  EXAMS.map((e,i)=>{
    const b=BANKS[e.id],all=pool(b),max=Math.min(MAXQ,all.length),def=Math.min(e.full,max);
    return`<div class="card"><h2 style="margin-top:0">${e.name}</h2><table>${e.info.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table><p class="mu">${e.note}</p>
    <div class="modes"><label class="chk"><input type="radio" name="m${i}" id="mp${i}" checked onchange="mode(${i})"><span><b>Simulado</b>: prova completa no formato real (${e.full} questões, tempo oficial), sem dicas nem feedback.</span></label>
    <label class="chk"><input type="radio" name="m${i}" id="ms${i}" onchange="mode(${i})"><span><b>Estudo</b>: você escolhe a quantidade e o tópico de ênfase, e tem dica e explicação a cada resposta.</span></label></div>
    <div id="o${i}" style="display:none"><label for="n${i}">Quantidade de questões (1 a ${max})</label><input id="n${i}" type="number" min="1" max="${max}" value="${def}" inputmode="numeric" oninput="hint(${i})">
    <label for="f${i}">Ênfase em um tópico</label><select id="f${i}" onchange="hint(${i})"><option value="-1">Equilibrado (pesos do exame)</option>${b.topics.map((t,j)=>`<option value="${j}">${esc(t)} (${all.filter(r=>r[0]===j).length} no banco)</option>`).join("")}</select>
    <p class="mu">Com um tópico escolhido, cerca de metade das questões vem dele e o resto segue os pesos do exame. No modo estudo a resposta fica travada depois do feedback.</p></div>
    <p class="mu" id="h${i}"></p><div class="row"><button class="pri" onclick="start(${i})">Iniciar ${e.btn}</button></div></div>`}).join("");
  EXAMS.forEach((e,i)=>hint(i));
}

function paused(){
  const n=S.qs.length,ans=S.qs.filter(x=>x.a!==null).length;
  app.innerHTML=hd()+`<div class="hero"><h1>Teste pausado</h1><p>O cronômetro está parado e as questões ficam ocultas. Você respondeu ${ans} de ${n}.</p></div>
  <div class="card"><div class="gw"><div class="gauge" style="--p:${Math.round(rem()/(S.mins*60000)*100)};--c:var(--ac)"><div style="font-size:1.15rem">${fmt(rem())}</div></div><div><p class="mu" style="margin-top:0">Tempo restante</p><div class="row"><button class="pri" onclick="resume()">Continuar</button><button onclick="conf(true)">Finalizar</button></div></div></div></div>
  ${S.conf?`<div class="card warn"><p>${ans<n?`Ainda há ${n-ans} questões sem resposta. `:""}Finalizar o simulado agora?</p><div class="row"><button class="pri" onclick="finish()">Sim, finalizar</button><button onclick="conf(false)">Cancelar</button></div></div>`:""}`;
}

function exam(){
  const q=S.qs[S.i],n=S.qs.length,ans=S.qs.filter(x=>x.a!==null).length,k=q.tr?1:0,lg=k?"pt-BR":"en",study=S.study,done=q.a!==null;
  app.innerHTML=
   `<div class="top"><span>Questão ${S.i+1} de ${n} · respondidas: ${ans}</span><span class="tb"><b id="tm">${fmt(rem())}</b><button onclick="pause()">Pausar</button></span></div>
   <div class="prog"><span style="width:${Math.round(ans/n*100)}%"></span></div>
   <div class="card"><div class="qh"><p class="q" lang="${lg}">${esc(q.q[k])}</p><button class="trb" onclick="tog()">${k?"Ver em inglês":"Traduzir para português"}</button></div>
   ${q.o.map((o,j)=>`<button class="op${study&&done?(o.c?" good":q.a===j?" bad":""):q.a===j?" sel":""}" onclick="pick(${j})"><i>${L[j]}</i><span lang="${lg}">${esc(o.x[k])}</span></button>`).join("")}
   ${study&&q.hs&&!done?`<div class="hint"><b>Dica:</b> <span lang="${lg}">${esc(q.h[k])}</span></div>`:""}
   ${study&&done?`<div class="fb ${isOk(q)?"okb":"nob"}"><b>${isOk(q)?"Correto!":"Incorreto."}</b>${isOk(q)?"":` A resposta correta é ${L[q.o.findIndex(o=>o.c)]}.`}<p lang="${lg}">${esc(q.e[k])}</p></div>`:""}
   <div class="row">${study&&!done&&!q.hs?`<button onclick="hintShow()">Mostrar dica</button>`:""}<button onclick="flag()">${q.f?"Desmarcar revisão":"Marcar para revisão"}</button></div></div>
   <div class="row"><button onclick="go(S.i-1)"${S.i?"":" disabled"}>Anterior</button><button onclick="go(S.i+1)"${S.i<n-1?"":" disabled"}>Próxima</button><button class="pri" onclick="conf(true)">Finalizar</button></div>
   ${S.conf?`<div class="card warn"><p>${ans<n?`Ainda há ${n-ans} questões sem resposta. `:""}Finalizar o simulado agora?</p><div class="row"><button class="pri" onclick="finish()">Sim, finalizar</button><button onclick="conf(false)">Continuar</button></div></div>`:""}
   <div class="nav">${S.qs.map((x,j)=>`<button class="n${x.a!==null?" ans":""}${x.f?" flg":""}${j===S.i?" cur":""}" onclick="go(${j})">${j+1}</button>`).join("")}</div>
   <p class="mu">Azul: respondida. Borda laranja: marcada para revisão.</p>`;
}

const ansTxt=(q,k)=>q.a===null?"em branco":q.o[q.a].x[k];
const corTxt=(q,k)=>q.o.find(o=>o.c).x[k];

/* item de revisão: inglês em destaque, português dentro de um bloco recolhível */
function review(q,unscored){
  const ok=isOk(q),T=topics();
  const tag=unscored?` · <b class="${ok?"ok":"no"}">${ok?"Acertou":q.a===null?"Em branco":"Errou"}</b>`:"";
  return`<div class="rv"${unscored?` style="border-color:var(--${ok?"ok":"no"})"`:""}><div class="mu">${T[q.t]}${tag}</div><p lang="en">${esc(q.q[0])}</p><div class="${unscored?"":"no"}" lang="en">Sua resposta: ${esc(ansTxt(q,0))}</div><div class="ok" lang="en">Correta: ${esc(corTxt(q,0))}</div><p class="ex" lang="en"><b>Why:</b> ${esc(q.e[0])}</p><details><summary>Tradução em português</summary><p>${esc(q.q[1])}</p><div>Sua resposta: ${esc(ansTxt(q,1))}</div><div>Correta: ${esc(corTxt(q,1))}</div><p><b>Por quê:</b> ${esc(q.e[1])}</p></details></div>`;
}

function histHtml(){
  const h=hist();if(!h.length)return"";
  return`<h2>Evolução nas tentativas · ${X.name}</h2><div class="card" style="overflow-x:auto"><table><tr><th>Data</th><th>Questões</th><th>Nota</th>${X.short.map(x=>`<th>${x}</th>`).join("")}</tr>${h.map(r=>`<tr><td>${r.d}</td><td${r.f?` title="Ênfase: ${esc(r.f)}"`:""}>${r.n||"–"}${r.f?" *":""}${r.s?" (E)":""}</td><td><b>${r.p}%</b></td>${r.by.map(v=>v==null?`<td class="mu">–</td>`:`<td class="${v<X.pass?"no":"ok"}">${v}%</td>`).join("")}</tr>`).join("")}</table><p class="mu">Guardado neste navegador; mostra as últimas 15 tentativas. Verde: ${X.pass}% ou mais no tópico. * indica ênfase em um tópico. (E) indica modo estudo, com dicas e explicações, que costuma dar notas mais altas que a prova real. Provas curtas variam mais, então compare tentativas de tamanho parecido.</p></div>`;
}

function results(){
  const st=stats(),n=st.sc.length,ok=st.ok,pct=ok/n*100,pass=pct>=X.pass,blank=st.sc.filter(q=>q.a===null).length;
  const mins=Math.max(0,Math.round((S.fin-S.t0-S.pt)/60000)),un=S.qs.filter(q=>q.u),wrong=st.sc.filter(q=>!isOk(q));
  app.innerHTML=hd()+`<h1>Resultado · ${X.name}</h1>
  <p class="mu">${S.qs.length} questões · ${S.focus>=0?"ênfase em "+esc(topics()[S.focus]):"equilibrado pelos pesos do exame"}${S.study?` · modo estudo`:` · modo prova`}${S.pt?` · pausas não contam no tempo`:""}${S.study?` · dicas usadas: ${st.sc.filter(q=>q.hs).length}`:""}</p>
  <div class="card"><div class="gw"><div class="gauge" style="--p:${pct.toFixed(1)};--c:var(--${pass?"ok":"no"})"><div>${Math.round(pct)}%</div></div>
  <div style="flex:1;min-width:220px"><p><b class="${pass?"ok":"no"}">${pass?"Aprovado":"Não passou"}</b> · mínimo para passar: ${S.need} acertos de ${n} · tempo usado: ${mins} min</p>
  <table><tr><td>Acertos</td><td>${ok} (${pct.toFixed(1).replace(".",",")}%)</td></tr><tr><td>Erros</td><td>${n-ok-blank}</td></tr><tr><td>Em branco</td><td>${blank}</td></tr><tr><td>Total pontuado</td><td>${n}</td></tr></table></div></div></div>
  <h2>Desempenho por tópico</h2><div class="card"><table><tr><th>Tópico</th><th>Acertos</th><th>Erros</th><th>%</th><th></th></tr>
  ${st.by.filter(b=>b.n>0).map(b=>{const p=Math.round(b.c/b.n*100);return`<tr><td>${b.t}</td><td>${b.c} de ${b.n}</td><td>${b.n-b.c}</td><td>${p}%</td><td><div class="bar${p<X.pass?" low":""}"><span style="width:${p}%"></span></div></td></tr>`}).join("")}</table></div>
  <p class="mu">Erros incluem questões em branco. Tópicos sem questões nesta tentativa não aparecem.</p>
  ${un.length?`<h2>Questões não pontuadas (${un.length})</h2><div class="card"><p class="mu">Estas questões não entraram na sua nota.</p>${un.map(q=>review(q,true)).join("")}</div>`:""}
  ${histHtml()}
  <div class="row"><button class="pri" onclick="S=null;X=null;render()">Novo simulado</button></div>
  <h2>Questões para revisar (${wrong.length})</h2>
  ${wrong.length?wrong.map(q=>review(q,false)).join(""):"<p>Nenhuma. Você acertou tudo.</p>"}`;
}

render();
