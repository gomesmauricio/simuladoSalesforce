"use strict";
/*
  Acesso restrito a usuários cadastrados.
  ATENÇÃO: isto roda no navegador, então é uma barreira de uso, não segurança real.
  Quem abrir o código vê estes hashes. Se o repositório for público, use uma senha
  forte e longa (ou proteja o deploy pelo próprio provedor, como Vercel Password
  Protection) e mantenha o repositório privado.

  Para cadastrar outro usuário, gere os dois hashes (veja o README) e adicione em SEED.
    h = PBKDF2-SHA256("email|senha")
    r = PBKDF2-SHA256("rec|email|CODIGO-DE-RECUPERACAO")
*/
const SEED={
  "josemauricio.gomes@gmail.com":{
    h:"53105f01e59ad9ed6fd01eea9e64c54776a14fa26e8a20db9870d90b0472a675",
    r:"e36776a29c5d6635aaab45945eccf20507a519e9c404ab2d2fcec44e39fb3129"
  },
  "mule2026@":{
    h:"e7a48976b82a13eb2e31a43a09591b3e02f65f87cdbb77e97ef0a592fec5e428",
    r:"7e44f559df288dab685f1da02eca4b421c3c07d193cd32cc23e43558f302dfcc"
  }
};

let A=null,V="login",F=0,LK=0;
try{A=sessionStorage.getItem("sfsess")}catch(e){}

const KDF_SALT=new TextEncoder().encode("sfadm-v2"),KDF_ITER=300000;
async function H(s){
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(s),"PBKDF2",false,["deriveBits"]);
  const b=await crypto.subtle.deriveBits({name:"PBKDF2",salt:KDF_SALT,iterations:KDF_ITER,hash:"SHA-256"},k,256);
  return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("");
}

/* senhas redefinidas ficam só neste navegador */
function stored(){try{return JSON.parse(localStorage.getItem("sfusers2")||"{}")}catch(e){return{}}}
function users(){return Object.assign({},SEED,stored())}
function saveUser(e,o){const u=stored();u[e]=o;try{localStorage.setItem("sfusers2",JSON.stringify(u))}catch(x){}}

function val(id){return document.getElementById(id).value}
function msg(t,ok){const m=document.getElementById("ms");m.textContent=t;m.className=ok?"okm":"err"}
function sw(v){V=v;auth()}
function logout(){clearInterval(tm);S=null;X=null;A=null;V="login";try{sessionStorage.removeItem("sfsess")}catch(e){}render()}

async function doLogin(){
  if(Date.now()<LK){msg("Muitas tentativas. Aguarde alguns segundos.");return}
  const e=val("em").trim().toLowerCase(),u=users()[e];
  if(u&&await H(e+"|"+val("pw"))===u.h){A=e;F=0;try{sessionStorage.setItem("sfsess",e)}catch(x){}render();return}
  if(++F>=5){LK=Date.now()+30000;F=0}
  msg("E-mail ou senha incorretos, ou usuário não cadastrado.");
}

async function doReset(){
  const e=val("em").trim().toLowerCase(),c=val("rc").trim().toUpperCase(),p=val("np"),u=users()[e];
  if(!u||await H("rec|"+e+"|"+c)!==u.r){msg("E-mail ou código de recuperação inválido.");return}
  if(p.length<8){msg("A nova senha deve ter pelo menos 8 caracteres.");return}
  if(p!==val("np2")){msg("As senhas não coincidem.");return}
  saveUser(e,{h:await H(e+"|"+p),r:u.r});
  V="login";auth();msg("Senha redefinida. Entre com a nova senha.",true);
}

function auth(){
  const f=V==="forgot";
  app.innerHTML=`<div class="login"><div class="hero"><div class="brand"><span class="logo">SA</span>Simulado Admin</div><h1>${f?"Redefinir senha":"Entre para treinar"}</h1><p>${f?"Informe o e-mail ou usuário cadastrado, o código de recuperação e a nova senha.":"Simulados para as certificações Salesforce Administrator e MuleSoft Platform Architect. Acesso apenas para usuários cadastrados."}</p></div><div class="card"><label for="em">E-mail ou usuário</label><input id="em" type="text" autocomplete="username" autocapitalize="none" spellcheck="false">${f?`<label for="rc">Código de recuperação</label><input id="rc" autocomplete="off"><label for="np">Nova senha (mínimo de 8 caracteres)</label><input id="np" type="password" autocomplete="new-password"><label for="np2">Repita a nova senha</label><input id="np2" type="password" autocomplete="new-password">`:`<label for="pw">Senha</label><input id="pw" type="password" autocomplete="current-password">`}<p id="ms" class="err" role="alert"></p><div class="row"><button class="pri" onclick="${f?"doReset()":"doLogin()"}">${f?"Redefinir senha":"Entrar"}</button></div><button class="link" onclick="sw('${f?"login":"forgot"}')">${f?"Voltar ao login":"Esqueci a senha"}</button></div></div>`;
  app.querySelectorAll("input").forEach(i=>i.onkeydown=ev=>{if(ev.key==="Enter")(f?doReset:doLogin)()});
}
