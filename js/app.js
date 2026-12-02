"use strict";
/* Configuração dos simulados. Os bancos de questões estão em js/questions-*.js (window.BANKS). */
const EXAMS=[
  {id:"adm",btn:"Administrator",name:"Salesforce Administrator",minutes:105,pass:65,passCount:43,key:"sfadm",
   short:["Conf","Obj","Data","Sales","Serv","Auto","Prod","Agent"],
   info:[["Questões","70 (65 pontuadas e 5 não pontuadas)"],["Tempo","105 minutos"],["Para passar","65% (43 acertos de 65)"],["Tópicos","8, na proporção aproximada do exame"]],
   note:"Simulado não oficial. As 5 questões não pontuadas vêm misturadas às outras, sem aviso, e só são identificadas no relatório final."},
  {id:"mcpa",btn:"MCPA",name:"MuleSoft Platform Architect (MCPA)",minutes:120,pass:70,passCount:42,key:"sfmcpa",
   short:["Rede","Org","Design","Camadas","Gov","Impl","CH","Qual","Mon"],
   info:[["Questões","65 (60 pontuadas e 5 não pontuadas)"],["Tempo","120 minutos"],["Para passar","70% (42 acertos de 60)"],["Tópicos","9, com os pesos do guia oficial"]],
   note:"Questões de múltipla escolha baseadas em cenários de arquitetura, conforme o guia oficial. Simulado não oficial."}
];

const app=document.getElementById("app"),L="ABCD";
let X=null,S=null,tm=null;

const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
function sh(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function rem(){return Math.max(0,S.end-Date.now())}
function fmt(ms){const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h+":"+String(m).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function isOk(q){return q.a!==null&&q.o[q.a].c}
function topics(){return BANKS[X.id].topics}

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
function mk(u){return r=>({u:u,t:r[0],q:r[1],o:sh(r.slice(2).map((x,i)=>({x:x,c:i===0}))),a:null,f:false,tr:false})}

function start(i){
  X=EXAMS[i];const b=BANKS[X.id],t=Date.now();
  S={qs:sh(b.scored.map(mk(false)).concat(b.unscored.map(mk(true)))),i:0,t0:t,end:t+X.minutes*60000,done:false,conf:false};
  clearInterval(tm);tm=setInterval(tick,1000);render();window.scrollTo(0,0);
}
function tick(){if(!S||S.done)return;const e=document.getElementById("tm");if(e)e.textContent=fmt(rem());if(rem()<=0)finish()}
function finish(){
  S.done=true;S.fin=Math.min(Date.now(),S.end);clearInterval(tm);
  const s=stats();
  hist({d:new Date().toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}),p:Math.round(s.ok/s.sc.length*1000)/10,by:s.by.map(b=>Math.round(b.c/b.n*100))});
  render();window.scrollTo(0,0);
}
function pick(k){S.qs[S.i].a=k;render()}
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
  exam();
}

function home(){
  app.innerHTML=hd()+`<div class="hero"><h1>Escolha o simulado</h1><p>Treino no formato dos exames reais. As questões estão em inglês, como na prova, e cada uma tem um botão para traduzir ao português.</p></div>`+
  EXAMS.map((e,i)=>`<div class="card"><h2 style="margin-top:0">${e.name}</h2><table>${e.info.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join("")}</table><p class="mu">${e.note}</p><div class="row"><button class="pri" onclick="start(${i})">Iniciar ${e.btn}</button></div></div>`).join("");
}

function exam(){
  const q=S.qs[S.i],n=S.qs.length,ans=S.qs.filter(x=>x.a!==null).length,k=q.tr?1:0,lg=k?"pt-BR":"en";
  app.innerHTML=
   `<div class="top"><span>Questão ${S.i+1} de ${n} · respondidas: ${ans}</span><b id="tm">${fmt(rem())}</b></div>
   <div class="prog"><span style="width:${Math.round(ans/n*100)}%"></span></div>
   <div class="card"><div class="qh"><p class="q" lang="${lg}">${esc(q.q[k])}</p><button class="trb" onclick="tog()">${k?"Ver em inglês":"Traduzir para português"}</button></div>
   ${q.o.map((o,j)=>`<button class="op${q.a===j?" sel":""}" onclick="pick(${j})"><i>${L[j]}</i><span lang="${lg}">${esc(o.x[k])}</span></button>`).join("")}
   <div class="row"><button onclick="flag()">${q.f?"Desmarcar revisão":"Marcar para revisão"}</button></div></div>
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
  return`<div class="rv"${unscored?` style="border-color:var(--${ok?"ok":"no"})"`:""}><div class="mu">${T[q.t]}${tag}</div><p lang="en">${esc(q.q[0])}</p><div class="${unscored?"":"no"}" lang="en">Sua resposta: ${esc(ansTxt(q,0))}</div><div class="ok" lang="en">Correta: ${esc(corTxt(q,0))}</div><details><summary>Tradução em português</summary><p>${esc(q.q[1])}</p><div>Sua resposta: ${esc(ansTxt(q,1))}</div><div>Correta: ${esc(corTxt(q,1))}</div></details></div>`;
}

function histHtml(){
  const h=hist();if(!h.length)return"";
  return`<h2>Evolução nas tentativas · ${X.name}</h2><div class="card" style="overflow-x:auto"><table><tr><th>Data</th><th>Nota</th>${X.short.map(x=>`<th>${x}</th>`).join("")}</tr>${h.map(r=>`<tr><td>${r.d}</td><td><b>${r.p}%</b></td>${r.by.map(v=>`<td class="${v<X.pass?"no":"ok"}">${v}%</td>`).join("")}</tr>`).join("")}</table><p class="mu">Guardado neste navegador; mostra as últimas 15 tentativas. Verde: ${X.pass}% ou mais no tópico.</p></div>`;
}

function results(){
  const st=stats(),n=st.sc.length,ok=st.ok,pct=ok/n*100,pass=pct>=X.pass,blank=st.sc.filter(q=>q.a===null).length;
  const mins=Math.round((S.fin-S.t0)/60000),un=S.qs.filter(q=>q.u),wrong=st.sc.filter(q=>!isOk(q));
  app.innerHTML=hd()+`<h1>Resultado · ${X.name}</h1>
  <div class="card"><div class="gw"><div class="gauge" style="--p:${pct.toFixed(1)};--c:var(--${pass?"ok":"no"})"><div>${Math.round(pct)}%</div></div>
  <div style="flex:1;min-width:220px"><p><b class="${pass?"ok":"no"}">${pass?"Aprovado":"Não passou"}</b> · mínimo para passar: ${X.passCount} acertos · tempo usado: ${mins} min</p>
  <table><tr><td>Acertos</td><td>${ok} (${pct.toFixed(1).replace(".",",")}%)</td></tr><tr><td>Erros</td><td>${n-ok-blank}</td></tr><tr><td>Em branco</td><td>${blank}</td></tr><tr><td>Total pontuado</td><td>${n}</td></tr></table></div></div></div>
  <h2>Desempenho por tópico</h2><div class="card"><table><tr><th>Tópico</th><th>Acertos</th><th>Erros</th><th>%</th><th></th></tr>
  ${st.by.map(b=>{const p=Math.round(b.c/b.n*100);return`<tr><td>${b.t}</td><td>${b.c} de ${b.n}</td><td>${b.n-b.c}</td><td>${p}%</td><td><div class="bar${p<X.pass?" low":""}"><span style="width:${p}%"></span></div></td></tr>`}).join("")}</table></div>
  <p class="mu">Erros incluem questões em branco.</p>
  <h2>Questões não pontuadas (${un.length})</h2><div class="card"><p class="mu">Estas questões não entraram na sua nota.</p>${un.map(q=>review(q,true)).join("")}</div>
  ${histHtml()}
  <div class="row"><button class="pri" onclick="S=null;X=null;render()">Novo simulado</button></div>
  <h2>Questões para revisar (${wrong.length})</h2>
  ${wrong.length?wrong.map(q=>review(q,false)).join(""):"<p>Nenhuma. Você acertou tudo.</p>"}`;
}

render();
