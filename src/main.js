import {initializeApp} from 'firebase/app';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,onSnapshot,setDoc,deleteDoc,query,orderBy,limit,writeBatch} from 'firebase/firestore';
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,onAuthStateChanged,signOut} from 'firebase/auth';
import {firebaseConfig,DONA_HASH} from './config.js';

/* ---------- utilidades ---------- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>{if(typeof s==='number')return s;s=String(s||'').trim().replace(/\s/g,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=parseFloat(s);return isFinite(n)?n:0};
const brl=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const nf=(v,d=2)=>(+v||0).toLocaleString('pt-BR',{maximumFractionDigits:d});
const $=s=>document.querySelector(s);
const UN={kg:{sub:[['kg',1],['g',.001]]},L:{sub:[['L',1],['ml',.001]]},un:{sub:[['un',1]]}};
const fmtQ=(q,u)=>{if(u==='kg'&&Math.abs(q)<1&&q!==0)return nf(q*1000,0)+' g';if(u==='L'&&Math.abs(q)<1&&q!==0)return nf(q*1000,0)+' ml';return nf(q,u==='un'&&Number.isInteger(+q)?0:u==='un'?2:3)+' '+u};
const CAT_I=['Carnes','Mercearia','Hortifrúti','Embalagens','Carvão e gás','Bebidas','Outros'];
const CAT_F=['Pratos','Espetos','Acompanhamentos','Preparos base','Bebidas'];
const today=()=>{const d=new Date();return d.toLocaleDateString('pt-BR')};
let toastT;
function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),3200)}

/* ---------- estado ---------- */
const S={ins:{},fic:{},movs:[],email:'',nome:'',dona:false,acesso:[],cfg:{modo:'cmv',cmv:40,markup:3},ready:{ins:0,fic:0},db:null,ro:false};
let view='inicio',q='';

/* ---------- cálculos ---------- */
function porcao(f,d=0){if(!f||d>6)return 0;const r=num(f.rend)||1;return (f.itens||[]).reduce((s,it)=>s+itemCusto(it,d),0)/r}
function itemCusto(it,d=0){if(it.t==='f'){return num(it.q)*porcao(S.fic[it.r],d+1)}const i=S.ins[it.r];return i?num(it.q)*(num(it.fc)||1)*num(i.preco):0}
function sugerido(c){const v=S.cfg.modo==='markup'?c*(num(S.cfg.markup)||3):c/((num(S.cfg.cmv)||40)/100);return Math.ceil(v*2)/2}
function pct(c,p){return p>0?c/p*100:0}
function pctCls(p){const a=num(S.cfg.cmv)||40;return p<=a?'ok':p<=a+10?'warn':'bad'}
function baixa(fid,porc,acc={},d=0){const f=S.fic[fid];if(!f||d>6)return acc;const k=porc/(num(f.rend)||1);for(const it of f.itens||[]){if(it.t==='f')baixa(it.r,num(it.q)*k,acc,d+1);else if(S.ins[it.r])acc[it.r]=(acc[it.r]||0)+num(it.q)*(num(it.fc)||1)*k}return acc}
const baixo=i=>num(i.min)>0&&num(i.estoque)<=num(i.min);
const insList=()=>Object.values(S.ins).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
const ficList=()=>Object.values(S.fic).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));

/* ---------- navegação ---------- */
const ICON={inicio:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',insumos:'<path d="M4 7h16l-1.5 13h-13zM8 7a4 4 0 018 0"/>',fichas:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>',estoque:'<path d="M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9"/>',ajustes:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'};
const TABS=[['inicio','Início'],['insumos','Insumos'],['fichas','Fichas'],['estoque','Estoque'],['ajustes','Ajustes']];
function renderTabs(){$('#tabs').innerHTML=TABS.map(([k,n])=>`<a href="#${k}" class="${view===k?'on':''}" ${view===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ICON[k]}</svg>${n}</a>`).join('')}
function route(){const h=location.hash.slice(1);view=TABS.some(t=>t[0]===h)?h:'inicio';q='';render();scrollTo(0,0)}
addEventListener('hashchange',route);

/* ---------- telas ---------- */
function hero(t,p){return `<div class="hero"><div class="wrap"><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div></div>`}
function render(){
  renderTabs();
  const v=$('#v');
  if(!S.db){return}
  if(!S.ready.ins||!S.ready.fic){v.innerHTML=hero('Carregando seus dados…','Só um instante.');return}
  v.innerHTML=({inicio:vInicio,insumos:vInsumos,fichas:vFichas,estoque:vEstoque,ajustes:vAjustes})[view]();
  if(view==='insumos'||view==='fichas'){const s=$('#q');if(s){s.addEventListener('input',()=>{q=s.value;const l=$('#lst');l.innerHTML=view==='insumos'?listaInsumos():listaFichas()})}}
}
function vInicio(){
  const ins=insList(),low=ins.filter(baixo),fic=ficList().filter(f=>num(f.preco)>0);
  const valor=ins.reduce((s,i)=>s+Math.max(0,num(i.estoque))*num(i.preco),0);
  const caros=fic.filter(f=>pctCls(pct(porcao(f),num(f.preco)))==='bad');
  return hero('Resumo','Veja o que está acabando, registre compras e vendas e confira se os preços cobrem o custo.')+`<div class="wrap">${!ins.length&&!ficList().length?`<div class="empty" style="margin-top:14px">O controle está vazio. ${S.dona?'<br><br><button class="btn p" id="seed">Carregar exemplos (valores estimados)</button>':''}</div>`:''}
  <div class="figs">
    <div class="fig"><b class="${low.length?'bad':'ok'}">${low.length}</b><span>itens com estoque baixo</span></div>
    <div class="fig"><b>${brl(valor)}</b><span>valor parado no estoque</span></div>
    <div class="fig"><b>${fic.length}</b><span>pratos com preço</span></div>
    <div class="fig"><b class="${caros.length?'bad':'ok'}">${caros.length}</b><span>pratos com custo alto</span></div>
  </div>
  <h2>Ações rápidas</h2>
  <div class="row"><button class="btn p" data-mov="venda">Registrar venda</button><button class="btn a" data-mov="compra">Registrar compra</button><button class="btn" data-newf>Nova ficha técnica</button></div>
  <h2>Estoque baixo</h2>
  ${low.length?`<div class="list">${low.map(i=>`<div class="card"><div class="t"><strong>${esc(i.nome)}</strong><span class="bad">${fmtQ(num(i.estoque),i.un)} <small class="muted">(mínimo ${fmtQ(num(i.min),i.un)})</small></span></div><div class="row"><button class="btn s a" data-mov="compra" data-i="${esc(i.id)}">Registrar compra</button></div></div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><button class="btn" id="copyList">Copiar lista de compras</button></div>`:`<div class="empty">Nada acabando. Tudo acima do estoque mínimo.</div>`}
  ${caros.length?`<h2>Pratos com custo alto</h2><p class="muted">O custo passou da meta de ${nf(S.cfg.cmv,0)}% do preço. Vale revisar o preço ou a receita.</p><div class="list">${caros.map(cardFicha).join('')}</div>`:''}
  </div>`}
function listaInsumos(){
  const t=q.trim().toLowerCase(),ins=insList().filter(i=>!t||i.nome.toLowerCase().includes(t));
  if(!ins.length)return `<div class="empty">${t?'Nada encontrado.':'Nenhum insumo ainda. Toque em “Novo insumo”.'}</div>`;
  const g={};ins.forEach(i=>(g[i.cat||'Outros']??=[]).push(i));
  return Object.keys(g).sort((a,b)=>CAT_I.indexOf(a)-CAT_I.indexOf(b)).map(c=>`<div class="grp">${esc(c)}</div><div class="list">${g[c].map(i=>{const m=num(i.min),e=num(i.estoque),w=m>0?Math.min(100,e/(m*2)*100):100;return `<button class="card" data-ins="${esc(i.id)}"><div class="t"><strong>${esc(i.nome)} ${i.est?'<span class="est">estimativa</span>':''}</strong><span>${brl(i.preco)} / ${esc(i.un)}</span></div><div class="t"><span class="${baixo(i)?'bad':''}">Estoque: ${fmtQ(e,i.un)}</span><small class="muted">mínimo ${fmtQ(m,i.un)}</small></div><div class="bar"><i class="${baixo(i)?'low':''}" style="width:${w}%"></i></div></button>`}).join('')}</div>`).join('')}
function vInsumos(){return hero('Insumos','Tudo que você compra: carnes, arroz, embalagens, carvão. Com preço e quanto tem guardado.')+`<div class="wrap"><div class="row" style="margin-top:12px"><button class="btn a" data-newi>+ Novo insumo</button></div><input id="q" class="search" type="search" placeholder="Buscar insumo" aria-label="Buscar insumo" value="${esc(q)}"><div id="lst">${listaInsumos()}</div></div>`}
function cardFicha(f){const c=porcao(f),p=num(f.preco),pc=pct(c,p);return `<button class="card" data-fic="${esc(f.id)}"><div class="t"><strong>${esc(f.nome)} ${f.est?'<span class="est">estimativa</span>':''}</strong>${p?`<span>${brl(p)}</span>`:'<small class="muted">sem preço de venda</small>'}</div><div class="t"><span>Custo por porção: <b>${brl(c)}</b></span>${p?`<span class="${pctCls(pc)}">custo = ${nf(pc,0)}% do preço</span>`:''}</div></button>`}
function listaFichas(){
  const t=q.trim().toLowerCase(),fs=ficList().filter(f=>!t||f.nome.toLowerCase().includes(t));
  if(!fs.length)return `<div class="empty">${t?'Nada encontrado.':'Nenhuma ficha ainda. Toque em “Nova ficha”.'}</div>`;
  const g={};fs.forEach(f=>(g[f.cat||'Pratos']??=[]).push(f));
  return Object.keys(g).sort((a,b)=>CAT_F.indexOf(a)-CAT_F.indexOf(b)).map(c=>`<div class="grp">${esc(c)}</div><div class="list">${g[c].map(cardFicha).join('')}</div>`).join('')}
function vFichas(){return hero('Fichas técnicas','A receita de cada prato: o que vai, quanto vai, quanto rende e quanto custa cada porção.')+`<div class="wrap"><div class="row" style="margin-top:12px"><button class="btn a" data-newf>+ Nova ficha</button></div><input id="q" class="search" type="search" placeholder="Buscar ficha" aria-label="Buscar ficha" value="${esc(q)}"><div id="lst">${listaFichas()}</div></div>`}
const TIPO={compra:'Compra',venda:'Venda',perda:'Perda',contagem:'Contagem'};
function vEstoque(){
  return hero('Entradas e saídas','Registre o que chegou, o que vendeu e o que estragou. O estoque se atualiza sozinho.')+`<div class="wrap">
  <div class="seg"><button data-mov="compra">Compra (entrada)</button><button data-mov="venda">Venda de prato</button><button data-mov="perda">Perda ou estrago</button><button data-mov="contagem">Contagem do estoque</button></div>
  <h2>Últimos registros</h2>
  ${S.movs.length?`<div>${S.movs.map(m=>`<div class="mov"><div><b>${TIPO[m.tipo]||''}</b> · ${esc(m.desc)}<br><small>${esc(m.dia)}${m.porNome?' · por '+esc(m.porNome):''}${m.obs?' · '+esc(m.obs):''}</small></div><button class="btn s x" data-undo="${esc(m.id)}">Desfazer</button></div>`).join('')}</div>`:'<div class="empty">Nenhum registro ainda.</div>'}
  </div>`}
function vAjustes(){const c=S.cfg;return hero('Ajustes','Como o app sugere o preço de venda.')+`<div class="wrap">
  <h2>Preço sugerido</h2>
  <div class="seg"><button data-modo="cmv" class="${c.modo!=='markup'?'on':''}">Meta de custo (%)</button><button data-modo="markup" class="${c.modo==='markup'?'on':''}">Multiplicar o custo</button></div>
  <div class="f2" style="margin-top:12px">
  <label>Meta de custo da comida (%)<input id="cfgCmv" inputmode="decimal" value="${nf(c.cmv,1)}"><small>O custo dos ingredientes deve ser no máximo esta parte do preço. Restaurantes costumam usar entre 30% e 40% (referência geral, ajuste à sua realidade).</small></label>
  <label>Multiplicador<input id="cfgMk" inputmode="decimal" value="${nf(c.markup,2)}"><small>Preço = custo × este número. Ex.: custo R$ 5 × 3 = R$ 15.</small></label>
  </div>
  <div class="row" style="margin-top:12px"><button class="btn p" id="saveCfg">Salvar ajustes</button></div>
  <h2>Como funciona</h2>
  <details open><summary>1. Cadastre os insumos</summary><p>Insumo é tudo que você compra: carne, arroz, espeto de bambu, marmitex, carvão. Informe quanto pagou e por quanto (ex.: R$ 48 por 1 kg). Coloque o estoque atual e o mínimo que não pode faltar.</p></details>
  <details><summary>2. Monte as fichas técnicas</summary><p>Para cada prato, diga o que vai e quanto. Uma ficha pode usar outra: a jantinha usa a ficha do arroz pronto, do tropeiro e do espeto. O app calcula sozinho o custo de cada porção.</p></details>
  <details><summary>3. Fator de correção (perdas)</summary><p>Algumas coisas perdem peso ao limpar: casca da mandioca, gordura da carne. Se para ter 1 kg limpo você compra 1,35 kg, o fator é 1,35. Se não tem perda, deixe 1.</p></details>
  <details><summary>4. Registre compras, vendas e perdas</summary><p>Ao registrar uma venda de jantinha, o app tira do estoque o arroz, o feijão, a carne e a embalagem que ela usa. Quando algo fica abaixo do mínimo, aparece no Início.</p></details>
  <details><summary>Valores marcados como estimativa</summary><p>Os itens com a etiqueta amarela foram preenchidos como exemplo, com preços e quantidades estimados. Troque pelos seus valores reais e desmarque “valor estimado”.</p></details>
  <h2>Equipe</h2><p>Os dados ficam online. Todas as pessoas liberadas aqui veem os mesmos insumos, fichas e estoque, sempre atualizados. Cada uma entra com a própria conta Google.</p>
  ${S.dona?`<div class="list">${S.acesso.map(e=>`<div class="card"><div class="t"><span>${esc(e)}</span><button class="btn s x" data-rmail="${esc(e)}">Tirar acesso</button></div></div>`).join('')||'<div class="empty">Ninguém liberado ainda além de você.</div>'}</div>
  <div class="row" style="margin-top:10px"><input id="novoEmail" type="email" placeholder="email@gmail.com" style="flex:1 1 220px" aria-label="E-mail para liberar"><button class="btn p" id="addMail">Liberar acesso</button></div>`:'<p class="muted">Só a dona do restaurante pode liberar ou tirar acessos.</p>'}
  <p class="muted" style="margin-top:14px">Conectada como ${esc(S.email)}. <button class="btn s" id="sair">Sair</button></p></div>`}

/* ---------- diálogos ---------- */
const dlg=$('#dlg');
function openDlg(title,body,onMount){dlg.innerHTML=`<div class="dh"><h3>${title}</h3><button type="button" data-close>Fechar</button></div><form class="db" novalidate>${body}</form>`;dlg.showModal();onMount&&onMount(dlg.querySelector('form'))}
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});
function unitOpts(base,sel){return (UN[base]||UN.un).sub.map(([u])=>`<option ${u===sel?'selected':''}>${u}</option>`).join('')}
const fac=u=>({g:.001,ml:.001})[u]||1;
function confirmBtn(btn,fn){if(btn.dataset.armed){fn();return}btn.dataset.armed=1;const o=btn.textContent;btn.textContent='Toque de novo para confirmar';setTimeout(()=>{if(btn.isConnected){delete btn.dataset.armed;btn.textContent=o}},4000)}
async function save(path,data){if(S.ro){toast('Você só pode ver, não editar.');return false}try{await S.db.doc(path).set(data);return true}catch(e){if(e&&e.code==='permission-denied'){toast('Sem permissão para salvar. Peça para a dona liberar seu e-mail.')}else if(e&&e.code==='resource-exhausted')toast('Limite diário grátis atingido. Tente amanhã.');else toast('Não foi possível salvar. Tente de novo.');return false}}
async function del(path){try{await S.db.doc(path).delete();return true}catch(e){toast('Não foi possível apagar.');return false}}
const newId=c=>S.db.collection(c).doc().id;

/* insumo */
function editIns(id){
  const i=id?{...S.ins[id]}:{nome:'',un:'kg',pago:'',qtdc:1,estoque:0,min:0,cat:'Carnes',est:false};
  openDlg(id?'Editar insumo':'Novo insumo',`
  <label>Nome<input name="nome" value="${esc(i.nome)}" required placeholder="Ex.: Alcatra"></label>
  <div class="f2"><label>Categoria<select name="cat">${CAT_I.map(c=>`<option ${c===i.cat?'selected':''}>${c}</option>`).join('')}</select></label>
  <label>Unidade de controle<select name="un">${['kg','L','un'].map(u=>`<option value="${u}" ${u===i.un?'selected':''}>${({kg:'Quilo (kg)',L:'Litro (L)',un:'Unidade (un)'})[u]}</option>`).join('')}</select></label></div>
  <div class="f2"><label>Paguei (R$)<input name="pago" inputmode="decimal" value="${i.pago!==''?nf(num(i.pago??i.preco)):''}" placeholder="48,00"></label>
  <label>Por quantos <span class="uu">${esc(i.un)}</span><input name="qtdc" inputmode="decimal" value="${nf(num(i.qtdc)||1,3)}"></label></div>
  <p class="help" id="pp"></p>
  <div class="f2"><label>Estoque atual (<span class="uu">${esc(i.un)}</span>)<input name="estoque" inputmode="decimal" value="${nf(i.estoque,3)}"></label>
  <label>Estoque mínimo (<span class="uu">${esc(i.un)}</span>)<input name="min" inputmode="decimal" value="${nf(i.min,3)}"><small>Abaixo disso, avisa no Início.</small></label></div>
  <label class="chk"><input type="checkbox" name="est" ${i.est?'checked':''}> Valor estimado (ainda não é o real)</label>
  <div class="row"><button class="btn p" type="submit">Salvar</button>${id?'<button class="btn x" type="button" id="delI">Excluir insumo</button>':''}</div>`,f=>{
    const upd=()=>{const u=f.un.value;f.querySelectorAll('.uu').forEach(s=>s.textContent=u);const p=num(f.pago.value)/(num(f.qtdc.value)||1);$('#pp').textContent=`Preço por ${u}: ${brl(p)}`};
    f.addEventListener('input',upd);upd();
    f.addEventListener('submit',async e=>{e.preventDefault();const nome=f.nome.value.trim();if(!nome){f.nome.focus();toast('Dê um nome ao insumo.');return}
      const k=id||newId('insumos'),pago=num(f.pago.value),qtdc=num(f.qtdc.value)||1;
      const d={id:k,nome,cat:f.cat.value,un:f.un.value,pago,qtdc,preco:pago/qtdc,estoque:num(f.estoque.value),min:num(f.min.value),est:f.est.checked};
      if(await save('insumos/'+k,d)){dlg.close();toast('Insumo salvo.')}});
    const b=f.querySelector('#delI');if(b)b.addEventListener('click',()=>{const usado=ficList().filter(x=>(x.itens||[]).some(it=>it.t!=='f'&&it.r===id));if(usado.length){toast('Usado em: '+usado.map(x=>x.nome).join(', ')+'. Tire das fichas antes.');return}confirmBtn(b,async()=>{if(await del('insumos/'+id)){dlg.close();toast('Insumo excluído.')}})});
  })}

/* ficha */
let F=null;
function itemOpts(sel,self){const ins=insList(),fs=ficList().filter(f=>f.id!==self);return `<option value="">Escolha…</option><optgroup label="Insumos">${ins.map(i=>`<option value="i:${esc(i.id)}" ${sel==='i:'+i.id?'selected':''}>${esc(i.nome)}</option>`).join('')}</optgroup>${fs.length?`<optgroup label="Outras fichas (preparos)">${fs.map(f=>`<option value="f:${esc(f.id)}" ${sel==='f:'+f.id?'selected':''}>${esc(f.nome)}</option>`).join('')}</optgroup>`:''}`}
function baseUn(it){return it.t==='f'?'porção':(S.ins[it.r]?.un||'un')}
function ingRow(it,n){
  const sel=it.r?(it.t||'i')+':'+it.r:'',bu=baseUn(it),isF=it.t==='f';
  const showU=it.u||(bu==='kg'&&num(it.q)<1?'g':bu==='L'&&num(it.q)<1?'ml':bu);
  const shown=num(it.q)/fac(showU);
  return `<div class="ing" data-n="${n}"><label>Ingrediente<select data-k="r">${itemOpts(sel,F.id)}</select></label>
  <div class="f3"><label>Quantidade<input data-k="q" inputmode="decimal" value="${it.r||num(it.q)?nf(shown,3):''}"></label>
  <label>Medida<select data-k="u">${isF?'<option>porção</option>':unitOpts(bu,showU)}</select></label>
  <label>Fator de correção<input data-k="fc" inputmode="decimal" value="${nf(num(it.fc)||1,2)}" ${isF?'disabled':''}></label>
  <button type="button" class="btn s x del" data-rm="${n}">Remover</button></div>
  ${isF?'':`<details class="pesos" ${it.pesos?'open':''}><summary>Pesei várias unidades (usar o peso médio)</summary><label>Pesos de cada unidade, separados por vírgula e espaço ou ponto e vírgula<input data-k="pesos" value="${esc(it.pesos||'')}" placeholder="Ex.: 173, 158, 186, 195"></label><p class="help" data-pm>${pesoInfo(it.pesos)}</p><button type="button" class="btn s" data-usepeso="${n}">Usar a média na quantidade</button></details>`}
  <small class="muted" data-c>Custo: ${brl(itemCusto(it))}</small></div>`}
function pesosList(t){return String(t||'').replace(/,\s+/g,' ').split(/[\s;]+/).map(num).filter(x=>x>0)}
function pesoInfo(t){const p=pesosList(t);if(!p.length)return 'Digite os pesos para ver a média.';const m=p.reduce((a,b)=>a+b,0)/p.length,mn=Math.min(...p),mx=Math.max(...p);return `${p.length} unidades · média ${nf(m,1)} · menor ${nf(mn,1)} · maior ${nf(mx,1)} · diferença de ${nf((mx-mn)/m*100,0)}% entre a menor e a maior`}
function readIng(f){F.itens=[...f.querySelectorAll('.ing')].map(el=>{const v=el.querySelector('[data-k=r]').value,[t,r]=v?v.split(':'):['i',''];const u=el.querySelector('[data-k=u]').value;const q=num(el.querySelector('[data-k=q]').value)*(t==='f'?1:fac(u));return {t,r,q,u:t==='f'?'':u,fc:t==='f'?1:(num(el.querySelector('[data-k=fc]').value)||1),pesos:el.querySelector('[data-k=pesos]')?.value||''}})}
function sumBox(){const tot=(F.itens||[]).reduce((s,it)=>s+itemCusto(it),0),r=num(F.rend)||1,c=tot/r,p=num(F.preco),pc=pct(c,p),sg=sugerido(c);
  return `<div class="l"><span>Custo total da receita</span><b>${brl(tot)}</b></div>
  <div class="l"><span>Rende</span><b>${nf(r,2)} ${r==1?'porção':'porções'}</b></div>
  <div class="l big"><span>Custo por porção</span><span>${brl(c)}</span></div>
  ${p?`<div class="l"><span>Seu preço de venda</span><b>${brl(p)}</b></div><div class="l"><span>Custo representa</span><b class="${pctCls(pc)}">${nf(pc,1)}% do preço</b></div><div class="l"><span>Sobra por porção (antes de outras despesas)</span><b>${brl(p-c)}</b></div>`:''}
  ${c>0?`<div class="l"><span>Preço sugerido ${S.cfg.modo==='markup'?`(custo × ${nf(S.cfg.markup,2)})`:`(meta de ${nf(S.cfg.cmv,0)}%)`}</span><b>${brl(sg)}</b></div><div class="row"><button type="button" class="btn s a" id="useSg">Usar preço sugerido</button></div>`:''}`}
function editFic(id,copia){
  F=copia||(id?JSON.parse(JSON.stringify(S.fic[id])):{id:'',nome:'',cat:'Pratos',rend:1,porcao:'',preco:0,est:false,modo:'',itens:[{t:'i',r:'',q:0,fc:1}]});
  openDlg(id?'Ficha técnica':'Nova ficha técnica',`
  <label>Nome do prato ou preparo<input name="nome" value="${esc(F.nome)}" placeholder="Ex.: Jantinha simples"></label>
  <div class="f2"><label>Categoria<select name="cat">${CAT_F.map(c=>`<option ${c===F.cat?'selected':''}>${c}</option>`).join('')}</select></label>
  <label>Rendimento (porções)<input name="rend" inputmode="decimal" value="${nf(num(F.rend)||1,2)}"><small>Quantas porções a receita faz.</small></label></div>
  <div class="f2"><label>Tamanho da porção<input name="porcao" value="${esc(F.porcao)}" placeholder="Ex.: 150 g"></label>
  <label>Preço de venda (R$)<input name="preco" inputmode="decimal" value="${num(F.preco)?nf(F.preco):''}" placeholder="Deixe vazio se não vende sozinho"></label></div>
  <div><div class="grp" style="margin-top:0">Ingredientes</div><p class="help">Quantidade limpa, já pronta para usar. O fator de correção cobre perdas (casca, osso, gordura): 1 = sem perda.</p></div>
  <div id="ings" class="list">${F.itens.map(ingRow).join('')}</div>
  <div class="row"><button type="button" class="btn" id="addIng">+ Ingrediente</button></div>
  <div class="sum" id="sum">${sumBox()}</div>
  <label>Modo de preparo (opcional)<textarea name="modo" placeholder="Passo a passo">${esc(F.modo)}</textarea></label>
  <label class="chk"><input type="checkbox" name="est" ${F.est?'checked':''}> Valores estimados (ainda não são os reais)</label>
  <div class="row"><button class="btn p" type="submit">Salvar ficha</button>${id?'<button type="button" class="btn" id="dupF">Duplicar</button><button class="btn x" type="button" id="delF">Excluir</button>':''}</div>`,f=>{
    const head=()=>{F.nome=f.nome.value;F.cat=f.cat.value;F.rend=num(f.rend.value)||1;F.porcao=f.porcao.value;F.preco=num(f.preco.value);F.modo=f.modo.value;F.est=f.est.checked};
    const refresh=()=>{head();readIng(f);f.querySelectorAll('.ing').forEach((el,n)=>{el.querySelector('[data-c]').textContent='Custo: '+brl(itemCusto(F.itens[n]));const pm=el.querySelector('[data-pm]');if(pm)pm.textContent=pesoInfo(F.itens[n].pesos)});$('#sum').innerHTML=sumBox()};
    f.addEventListener('input',e=>{if(e.target.dataset.k==='r')return;refresh()});
    f.addEventListener('change',e=>{if(e.target.dataset.k==='r'){refresh();const n=+e.target.closest('.ing').dataset.n;const it=F.itens[n];it.u='';it.q=0;e.target.closest('.ing').outerHTML=ingRow(it,n);refresh()}});
    f.addEventListener('click',e=>{const rm=e.target.closest('[data-rm]');if(rm){refresh();F.itens.splice(+rm.dataset.rm,1);$('#ings').innerHTML=F.itens.map(ingRow).join('');refresh()}
      if(e.target.id==='addIng'){refresh();F.itens.push({t:'i',r:'',q:0,fc:1});$('#ings').insertAdjacentHTML('beforeend',ingRow(F.itens.at(-1),F.itens.length-1));$('#ings .ing:last-child select').focus()}
      const up=e.target.closest('[data-usepeso]');if(up){const el=up.closest('.ing'),p=pesosList(el.querySelector('[data-k=pesos]').value);if(!p.length){toast('Digite os pesos primeiro.');return}el.querySelector('[data-k=q]').value=nf(p.reduce((a,b)=>a+b,0)/p.length,1);refresh();toast('Média colocada na quantidade.')}
      if(e.target.id==='useSg'){refresh();const c=porcao(F);f.preco.value=nf(sugerido(c));refresh()}});
    f.addEventListener('submit',async e=>{e.preventDefault();refresh();if(!F.nome.trim()){f.nome.focus();toast('Dê um nome à ficha.');return}
      F.nome=F.nome.trim();F.itens=F.itens.filter(it=>it.r);F.id=F.id||newId('fichas');
      if(await save('fichas/'+F.id,F)){dlg.close();toast('Ficha salva.')}});
    const d=f.querySelector('#dupF');if(d)d.addEventListener('click',()=>{refresh();const c=JSON.parse(JSON.stringify(F));c.id='';c.nome=F.nome+' (cópia)';dlg.close();editFic('',c)});
    const b=f.querySelector('#delF');if(b)b.addEventListener('click',()=>{const usado=ficList().filter(x=>(x.itens||[]).some(it=>it.t==='f'&&it.r===id));if(usado.length){toast('Usada em: '+usado.map(x=>x.nome).join(', ')+'. Tire de lá antes.');return}confirmBtn(b,async()=>{if(await del('fichas/'+id)){dlg.close();toast('Ficha excluída.')}})});
  })}

/* movimentações */
function openMov(tipo,pre){
  const ins=insList(),fs=ficList().filter(f=>num(f.preco)>0||f.cat!=='Preparos base');
  const titles={compra:'Registrar compra',venda:'Registrar venda',perda:'Registrar perda',contagem:'Contagem do estoque'};
  const isV=tipo==='venda';
  openDlg(titles[tipo],`
  ${isV?`<label>Prato vendido<select name="r">${fs.map(f=>`<option value="${esc(f.id)}">${esc(f.nome)}</option>`).join('')}</select></label>
  <label>Quantas porções<input name="q" inputmode="decimal" value="1"></label><p class="help" id="prev"></p>`
  :`<label>Insumo<select name="r">${ins.map(i=>`<option value="${esc(i.id)}" ${i.id===pre?'selected':''}>${esc(i.nome)}</option>`).join('')}</select></label>
  <div class="f2"><label>${tipo==='contagem'?'Quanto tem agora':'Quantidade'}<input name="q" inputmode="decimal" placeholder="0"></label><label>Medida<select name="u"></select></label></div>
  ${tipo==='compra'?`<label>Valor total pago (R$)<input name="v" inputmode="decimal" placeholder="Opcional"></label><label class="chk"><input type="checkbox" name="up" checked> Atualizar o preço do insumo com esta compra</label>`:''}
  <p class="help" id="prev"></p>`}
  <label>Observação (opcional)<input name="obs" placeholder="${tipo==='perda'?'Ex.: carne passou do ponto':'Ex.: fornecedor, dia'}"></label>
  <div class="row"><button class="btn p" type="submit">Confirmar</button></div>`,f=>{
    const upU=()=>{if(isV)return;const i=S.ins[f.r.value];if(!i)return;const cur=f.u.value;f.u.innerHTML=unitOpts(i.un,cur)};
    const prev=()=>{const p=$('#prev');if(isV){const b=baixa(f.r.value,num(f.q.value));p.textContent='Vai tirar do estoque: '+Object.entries(b).map(([k,v])=>S.ins[k].nome+' '+fmtQ(v,S.ins[k].un)).join(', ');return}
      const i=S.ins[f.r.value];if(!i)return;const qv=num(f.q.value)*fac(f.u.value);
      p.textContent=tipo==='contagem'?`Hoje no sistema: ${fmtQ(num(i.estoque),i.un)}`:tipo==='compra'&&num(f.v?.value)&&qv?`Estoque passa para ${fmtQ(num(i.estoque)+qv,i.un)}. Preço por ${i.un}: ${brl(num(f.v.value)/qv)} (antes ${brl(i.preco)})`:`Estoque passa para ${fmtQ(num(i.estoque)+(tipo==='compra'?qv:-qv),i.un)}`};
    upU();prev();f.addEventListener('input',prev);f.r.addEventListener('change',()=>{upU();prev()});
    f.addEventListener('submit',async e=>{e.preventDefault();const qv=num(f.q.value)*(isV?1:fac(f.u.value));if(!(qv>0)&&!(tipo==='contagem'&&f.q.value.trim()!=='')){f.q.focus();toast('Informe a quantidade.');return}
      const m={tipo,por:S.email||'',porNome:S.nome||S.email||'',t:Date.now(),dia:new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}),obs:f.obs.value.trim(),ch:{}};
      const btn=f.querySelector('[type=submit]');btn.disabled=true;
      if(isV){const fi=S.fic[f.r.value];if(!fi){btn.disabled=false;toast('Escolha um prato.');return}const b=baixa(fi.id,qv);for(const[k,v]of Object.entries(b))m.ch[k]={d:-v};m.desc=`${nf(qv,2)} × ${fi.nome}`;m.f=fi.id;m.valor=qv*num(fi.preco)}
      else{const i=S.ins[f.r.value];
        if(tipo==='compra'){m.ch[i.id]={d:qv};const v=num(f.v.value);m.valor=v;if(v&&f.up.checked){m.ch[i.id].p0=i.preco;m.ch[i.id].p1=v/qv}m.desc=`${i.nome} +${fmtQ(qv,i.un)}${v?' por '+brl(v):''}`}
        else if(tipo==='perda'){m.ch[i.id]={d:-qv};m.desc=`${i.nome} −${fmtQ(qv,i.un)}`}
        else{m.ch[i.id]={d:qv-num(i.estoque)};m.desc=`${i.nome}: era ${fmtQ(num(i.estoque),i.un)}, contado ${fmtQ(qv,i.un)}`}}
      if(await aplicar(m.ch,1)){const k=newId('movs');m.id=k;await save('movs/'+k,m);dlg.close();toast('Registrado.')}else btn.disabled=false});
  })}
async function aplicar(ch,sg){
  for(const[k,c]of Object.entries(ch)){const i=S.ins[k];if(!i)continue;const d={...i,estoque:Math.round((num(i.estoque)+sg*c.d)*1e6)/1e6};
    if(c.p1!=null){d.preco=sg>0?c.p1:c.p0;d.pago=d.preco;d.qtdc=1}
    if(!await save('insumos/'+k,d))return false}
  return true}
async function desfazer(id,btn){const m=S.movs.find(x=>x.id===id);if(!m)return;confirmBtn(btn,async()=>{btn.disabled=true;if(await aplicar(m.ch||{},-1)&&await del('movs/'+id))toast('Registro desfeito.')})}

/* ---------- cliques gerais ---------- */
document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t||dlg.contains(t))return;
  if(t.dataset.mov){if(!S.ready.ins)return;openMov(t.dataset.mov,t.dataset.i)}
  else if(t.dataset.ins)editIns(t.dataset.ins);
  else if('newi' in t.dataset)editIns();
  else if(t.dataset.fic)editFic(t.dataset.fic);
  else if('newf' in t.dataset)editFic();
  else if(t.dataset.undo)desfazer(t.dataset.undo,t);
  else if(t.dataset.modo){S.cfg={...S.cfg,modo:t.dataset.modo};document.querySelectorAll('[data-modo]').forEach(b=>b.classList.toggle('on',b===t))}
  else if(t.id==='saveCfg'){const c={modo:S.cfg.modo,cmv:num($('#cfgCmv').value)||40,markup:num($('#cfgMk').value)||3};if(await save('cfg/geral',c))toast('Ajustes salvos.')}
  else if(t.id==='addMail'){const e=$('#novoEmail').value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)){toast('Digite um e-mail válido.');return}if(S.acesso.includes(e)){toast('Esse e-mail já tem acesso.');return}if(await save('cfg/acesso',{emails:[...S.acesso,e]}))toast('Acesso liberado para '+e)}
  else if(t.dataset.rmail){const e=t.dataset.rmail;confirmBtn(t,async()=>{if(await save('cfg/acesso',{emails:S.acesso.filter(x=>x!==e)}))toast('Acesso removido.')})}
  else if(t.id==='sair'){sair()}
  else if(t.id==='seed'){t.disabled=true;await carregarExemplos();t.disabled=false}
  else if(t.id==='copyList'){const txt='Lista de compras – Santa Jantinha ('+today()+')\n'+insList().filter(baixo).map(i=>`- ${i.nome}: ${fmtQ(Math.max(num(i.min)*2-num(i.estoque),0),i.un)}`).join('\n');try{await navigator.clipboard.writeText(txt);toast('Lista copiada. Cole no WhatsApp.')}catch(_){toast('Não deu para copiar neste aparelho.')}}
});


/* ---------- dados (Firebase) ---------- */
const SEED={"ins": {"alcatra": {"id": "alcatra", "nome": "Alcatra", "cat": "Carnes", "un": "kg", "pago": 48, "qtdc": 1, "preco": 48, "estoque": 5, "min": 3, "est": true}, "sobrecoxa": {"id": "sobrecoxa", "nome": "Sobrecoxa de frango sem osso", "cat": "Carnes", "un": "kg", "pago": 22, "qtdc": 1, "preco": 22, "estoque": 6, "min": 3, "est": true}, "linguica": {"id": "linguica", "nome": "Linguiça toscana", "cat": "Carnes", "un": "kg", "pago": 24, "qtdc": 1, "preco": 24, "estoque": 4, "min": 2, "est": true}, "coracao": {"id": "coracao", "nome": "Coração de frango", "cat": "Carnes", "un": "kg", "pago": 30, "qtdc": 1, "preco": 30, "estoque": 3, "min": 1.5, "est": true}, "picanha": {"id": "picanha", "nome": "Picanha", "cat": "Carnes", "un": "kg", "pago": 85, "qtdc": 1, "preco": 85, "estoque": 1.2, "min": 1.5, "est": true}, "cupim": {"id": "cupim", "nome": "Cupim", "cat": "Carnes", "un": "kg", "pago": 40, "qtdc": 1, "preco": 40, "estoque": 3, "min": 1.5, "est": true}, "bacon": {"id": "bacon", "nome": "Bacon", "cat": "Carnes", "un": "kg", "pago": 40, "qtdc": 1, "preco": 40, "estoque": 1, "min": 0.5, "est": true}, "queijo": {"id": "queijo", "nome": "Queijo coalho", "cat": "Carnes", "un": "kg", "pago": 50, "qtdc": 1, "preco": 50, "estoque": 2, "min": 1, "est": true}, "arroz": {"id": "arroz", "nome": "Arroz branco", "cat": "Mercearia", "un": "kg", "pago": 6, "qtdc": 1, "preco": 6, "estoque": 10, "min": 5, "est": true}, "feijao": {"id": "feijao", "nome": "Feijão carioca", "cat": "Mercearia", "un": "kg", "pago": 9, "qtdc": 1, "preco": 9, "estoque": 3, "min": 4, "est": true}, "farinha": {"id": "farinha", "nome": "Farinha de mandioca", "cat": "Mercearia", "un": "kg", "pago": 8, "qtdc": 1, "preco": 8, "estoque": 2, "min": 1, "est": true}, "oleo": {"id": "oleo", "nome": "Óleo de soja", "cat": "Mercearia", "un": "L", "pago": 9, "qtdc": 1, "preco": 9, "estoque": 4, "min": 2, "est": true}, "salgrosso": {"id": "salgrosso", "nome": "Sal grosso", "cat": "Mercearia", "un": "kg", "pago": 4, "qtdc": 1, "preco": 4, "estoque": 2, "min": 1, "est": true}, "sal": {"id": "sal", "nome": "Sal refinado", "cat": "Mercearia", "un": "kg", "pago": 3, "qtdc": 1, "preco": 3, "estoque": 2, "min": 1, "est": true}, "ovo": {"id": "ovo", "nome": "Ovo", "cat": "Mercearia", "un": "un", "pago": 0.8, "qtdc": 1, "preco": 0.8, "estoque": 30, "min": 12, "est": true}, "alho": {"id": "alho", "nome": "Alho", "cat": "Hortifrúti", "un": "kg", "pago": 30, "qtdc": 1, "preco": 30, "estoque": 0.5, "min": 0.3, "est": true}, "cebola": {"id": "cebola", "nome": "Cebola", "cat": "Hortifrúti", "un": "kg", "pago": 6, "qtdc": 1, "preco": 6, "estoque": 3, "min": 2, "est": true}, "tomate": {"id": "tomate", "nome": "Tomate", "cat": "Hortifrúti", "un": "kg", "pago": 8, "qtdc": 1, "preco": 8, "estoque": 3, "min": 2, "est": true}, "couve": {"id": "couve", "nome": "Couve (maço)", "cat": "Hortifrúti", "un": "un", "pago": 4, "qtdc": 1, "preco": 4, "estoque": 5, "min": 3, "est": true}, "cheiro": {"id": "cheiro", "nome": "Cheiro-verde (maço)", "cat": "Hortifrúti", "un": "un", "pago": 3, "qtdc": 1, "preco": 3, "estoque": 4, "min": 2, "est": true}, "mandioca": {"id": "mandioca", "nome": "Mandioca com casca", "cat": "Hortifrúti", "un": "kg", "pago": 6, "qtdc": 1, "preco": 6, "estoque": 8, "min": 5, "est": true}, "espeto": {"id": "espeto", "nome": "Espeto de bambu", "cat": "Embalagens", "un": "un", "pago": 0.08, "qtdc": 1, "preco": 0.08, "estoque": 500, "min": 200, "est": true}, "saquinho": {"id": "saquinho", "nome": "Saquinho para espeto", "cat": "Embalagens", "un": "un", "pago": 0.15, "qtdc": 1, "preco": 0.15, "estoque": 300, "min": 100, "est": true}, "marmitex": {"id": "marmitex", "nome": "Marmitex com tampa", "cat": "Embalagens", "un": "un", "pago": 0.9, "qtdc": 1, "preco": 0.9, "estoque": 40, "min": 50, "est": true}, "carvao": {"id": "carvao", "nome": "Carvão", "cat": "Carvão e gás", "un": "kg", "pago": 7, "qtdc": 1, "preco": 7, "estoque": 20, "min": 10, "est": true}}, "fic": {"arroz-pronto": {"id": "arroz-pronto", "nome": "Arroz branco pronto", "cat": "Preparos base", "rend": 10, "porcao": "150 g", "preco": 7, "est": true, "modo": "Refogar alho e cebola no óleo, juntar o arroz e a água (2 partes de água para 1 de arroz), sal, cozinhar tampado.", "itens": [{"t": "i", "r": "arroz", "q": 1, "fc": 1, "u": "kg"}, {"t": "i", "r": "oleo", "q": 0.04, "fc": 1, "u": "ml"}, {"t": "i", "r": "alho", "q": 0.02, "fc": 1, "u": "g"}, {"t": "i", "r": "cebola", "q": 0.1, "fc": 1.1, "u": "g"}, {"t": "i", "r": "sal", "q": 0.015, "fc": 1, "u": "g"}]}, "tropeiro": {"id": "tropeiro", "nome": "Feijão tropeiro", "cat": "Preparos base", "rend": 10, "porcao": "150 g", "preco": 10, "est": true, "modo": "", "itens": [{"t": "i", "r": "feijao", "q": 0.8, "fc": 1, "u": "g"}, {"t": "i", "r": "farinha", "q": 0.3, "fc": 1, "u": "g"}, {"t": "i", "r": "bacon", "q": 0.25, "fc": 1, "u": "g"}, {"t": "i", "r": "linguica", "q": 0.2, "fc": 1, "u": "g"}, {"t": "i", "r": "ovo", "q": 4, "fc": 1, "u": "un"}, {"t": "i", "r": "couve", "q": 1, "fc": 1.3, "u": "un"}, {"t": "i", "r": "cebola", "q": 0.1, "fc": 1.1, "u": "g"}, {"t": "i", "r": "alho", "q": 0.02, "fc": 1, "u": "g"}, {"t": "i", "r": "oleo", "q": 0.03, "fc": 1, "u": "ml"}, {"t": "i", "r": "sal", "q": 0.01, "fc": 1, "u": "g"}]}, "mandioca-cozida": {"id": "mandioca-cozida", "nome": "Mandioca cozida", "cat": "Preparos base", "rend": 8, "porcao": "200 g", "preco": 9, "est": true, "modo": "Descascar, cortar, cozinhar em água com sal até ficar macia.", "itens": [{"t": "i", "r": "mandioca", "q": 1.6, "fc": 1.35, "u": "kg"}, {"t": "i", "r": "sal", "q": 0.01, "fc": 1, "u": "g"}]}, "vinagrete": {"id": "vinagrete", "nome": "Vinagrete", "cat": "Preparos base", "rend": 12, "porcao": "40 g", "preco": 5, "est": true, "modo": "", "itens": [{"t": "i", "r": "tomate", "q": 0.5, "fc": 1.1, "u": "g"}, {"t": "i", "r": "cebola", "q": 0.25, "fc": 1.1, "u": "g"}, {"t": "i", "r": "cheiro", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "oleo", "q": 0.03, "fc": 1, "u": "ml"}, {"t": "i", "r": "sal", "q": 0.005, "fc": 1, "u": "g"}]}, "esp-carne": {"id": "esp-carne", "nome": "Espeto de carne (alcatra)", "cat": "Espetos", "rend": 1, "porcao": "110 g", "preco": 10, "est": true, "modo": "", "itens": [{"t": "i", "r": "alcatra", "q": 0.11, "fc": 1.1, "u": "g"}, {"t": "i", "r": "salgrosso", "q": 0.003, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "esp-frango": {"id": "esp-frango", "nome": "Espeto de frango", "cat": "Espetos", "rend": 1, "porcao": "110 g", "preco": 8, "est": true, "modo": "", "itens": [{"t": "i", "r": "sobrecoxa", "q": 0.11, "fc": 1.05, "u": "g"}, {"t": "i", "r": "salgrosso", "q": 0.003, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "esp-linguica": {"id": "esp-linguica", "nome": "Espeto de linguiça toscana", "cat": "Espetos", "rend": 1, "porcao": "100 g", "preco": 8, "est": true, "modo": "", "itens": [{"t": "i", "r": "linguica", "q": 0.1, "fc": 1, "u": "g"}, {"t": "i", "r": "salgrosso", "q": 0.003, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "esp-coracao": {"id": "esp-coracao", "nome": "Espeto de coração", "cat": "Espetos", "rend": 1, "porcao": "100 g", "preco": 9, "est": true, "modo": "", "itens": [{"t": "i", "r": "coracao", "q": 0.1, "fc": 1.05, "u": "g"}, {"t": "i", "r": "salgrosso", "q": 0.003, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "esp-cupim": {"id": "esp-cupim", "nome": "Espeto de cupim", "cat": "Espetos", "rend": 1, "porcao": "110 g", "preco": 13, "est": true, "modo": "", "itens": [{"t": "i", "r": "cupim", "q": 0.11, "fc": 1.25, "u": "g"}, {"t": "i", "r": "salgrosso", "q": 0.003, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "esp-picanha": {"id": "esp-picanha", "nome": "Espeto de picanha", "cat": "Espetos", "rend": 1, "porcao": "120 g", "preco": 17, "est": true, "modo": "", "itens": [{"t": "i", "r": "picanha", "q": 0.12, "fc": 1.15, "u": "g"}, {"t": "i", "r": "salgrosso", "q": 0.003, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "esp-queijo": {"id": "esp-queijo", "nome": "Espeto de queijo coalho", "cat": "Espetos", "rend": 1, "porcao": "80 g", "preco": 9, "est": true, "modo": "", "itens": [{"t": "i", "r": "queijo", "q": 0.08, "fc": 1, "u": "g"}, {"t": "i", "r": "espeto", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "saquinho", "q": 1, "fc": 1, "u": "un"}, {"t": "i", "r": "carvao", "q": 0.05, "fc": 1, "u": "g"}]}, "jantinha": {"id": "jantinha", "nome": "Jantinha simples", "cat": "Pratos", "rend": 1, "porcao": "1 marmitex", "preco": 24, "est": true, "modo": "", "itens": [{"t": "f", "r": "esp-carne", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "arroz-pronto", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "tropeiro", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "mandioca-cozida", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "vinagrete", "q": 1, "fc": 1, "u": ""}, {"t": "i", "r": "marmitex", "q": 1, "fc": 1, "u": "un"}]}, "jantinha-picanha": {"id": "jantinha-picanha", "nome": "Jantinha picanha", "cat": "Pratos", "rend": 1, "porcao": "1 marmitex", "preco": 36, "est": true, "modo": "", "itens": [{"t": "f", "r": "esp-picanha", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "arroz-pronto", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "tropeiro", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "mandioca-cozida", "q": 1, "fc": 1, "u": ""}, {"t": "f", "r": "vinagrete", "q": 1, "fc": 1, "u": ""}, {"t": "i", "r": "marmitex", "q": 1, "fc": 1, "u": "un"}]}}, "cfg": {"modo": "cmv", "cmv": 40, "markup": 3}};
async function carregarExemplos(){const b=writeBatch(fs);for(const[k,v]of Object.entries(SEED.ins))b.set(doc(fs,'insumos/'+k),v);for(const[k,v]of Object.entries(SEED.fic))b.set(doc(fs,'fichas/'+k),v);b.set(doc(fs,'cfg/geral'),SEED.cfg);try{await b.commit();toast('Exemplos carregados.')}catch(e){toast('Não foi possível carregar.')}}
const fapp=initializeApp(firebaseConfig);
const fs=initializeFirestore(fapp,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
const auth=getAuth(fapp);
const wrapD=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:s.metadata});
const wrapQ=s=>({docs:s.docs.map(wrapD),metadata:s.metadata});
const mkQ=(c,ord,lim)=>({orderBy:(f,d)=>mkQ(c,[f,d],lim),limit:n=>mkQ(c,ord,n),doc:()=>({id:doc(collection(fs,c)).id}),
  onSnapshot(next,err){const parts=[collection(fs,c)];if(ord)parts.push(orderBy(ord[0],ord[1]||'asc'));if(lim)parts.push(limit(lim));return onSnapshot(query(...parts),{includeMetadataChanges:true},s=>next(wrapQ(s)),err)}});
const DB={collection:c=>mkQ(c),doc:p=>({set:d=>setDoc(doc(fs,p),JSON.parse(JSON.stringify(d))),delete:()=>deleteDoc(doc(fs,p)),onSnapshot:(next,err)=>onSnapshot(doc(fs,p),{includeMetadataChanges:true},s=>next(wrapD(s)),err)})};
let unsubs=[];
function sair(){unsubs.forEach(u=>u());unsubs=[];signOut(auth)}
function telaLogin(msg){S.db=null;$('#tabs').style.display='none';$('#v').innerHTML=hero('Controle Santa Jantinha','Entre com a sua conta Google para usar.')+`<div class="wrap"><div class="row" style="margin-top:16px"><button class="btn p" id="login">Entrar com Google</button></div>${msg?`<p class="note">${msg}</p>`:''}</div>`;
  $('#login').onclick=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){if(e.code==='auth/popup-blocked')toast('O navegador bloqueou a janela de login. Permita janelas pop-up para este site e tente de novo.');else if(e.code==='auth/operation-not-supported-in-this-environment')signInWithRedirect(auth,new GoogleAuthProvider());else if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')toast('Não foi possível entrar. Tente de novo.')}};$('#sync').textContent='Desconectada'}
renderTabs();
let timer;
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
onAuthStateChanged(auth,async u=>{
  unsubs.forEach(x=>x());unsubs=[];S.ready={ins:0,fic:0};
  if(!u){telaLogin();return}
  S.email=(u.email||'').toLowerCase();S.nome=u.displayName||'';S.dona=(await sha(S.email))===DONA_HASH;
  $('#tabs').style.display='';$('#sync').textContent='Conectando…';
  clearTimeout(timer);timer=setTimeout(()=>{$('#sync').textContent='Sem conexão'},10000);
  const negado=()=>{clearTimeout(timer);telaLogin(`O e-mail ${esc(S.email)} ainda não tem acesso. Peça para a dona do restaurante liberar em Ajustes › Equipe e depois entre de novo.`)};
  const fail=e=>{if(e&&e.code==='permission-denied')negado();else $('#sync').textContent='Sem conexão'};
  S.db=DB;route();
  const done=(k,s)=>{S.ready[k]=1;if(!s.metadata.fromCache){clearTimeout(timer);$('#sync').textContent=s.metadata.hasPendingWrites?'Salvando…':'Salvo na nuvem'}};
  const rerender=()=>{if(!S.db)return;if(dlg.open&&view==='ajustes')return;if(view==='insumos'||view==='fichas'){const l=$('#lst');if(l&&document.activeElement&&document.activeElement.id==='q'){l.innerHTML=view==='insumos'?listaInsumos():listaFichas();return}}if(document.activeElement&&document.activeElement.id==='novoEmail')return;render()};
  unsubs.push(DB.collection('insumos').onSnapshot(s=>{S.ins={};s.docs.forEach(d=>{S.ins[d.id]={...d.data(),id:d.id}});done('ins',s);rerender()},fail));
  unsubs.push(DB.collection('fichas').onSnapshot(s=>{S.fic={};s.docs.forEach(d=>{S.fic[d.id]={...d.data(),id:d.id}});done('fic',s);rerender()},fail));
  unsubs.push(DB.collection('movs').orderBy('t','desc').limit(60).onSnapshot(s=>{S.movs=s.docs.map(d=>({...d.data(),id:d.id}));if(view==='estoque'||view==='inicio')rerender()},fail));
  unsubs.push(DB.doc('cfg/geral').onSnapshot(s=>{if(s.exists)S.cfg={...S.cfg,...s.data()};if(view!=='ajustes')rerender()},fail));
  unsubs.push(DB.doc('cfg/acesso').onSnapshot(s=>{S.acesso=s.exists?(s.data().emails||[]):[];if(view==='ajustes')rerender()},fail));
});
/* instalar como programa */
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('#inst').classList.add('show')});
$('#inst').onclick=async()=>{if(!instEv)return;instEv.prompt();await instEv.userChoice;instEv=null;$('#inst').classList.remove('show')};
addEventListener('appinstalled',()=>{$('#inst').classList.remove('show');toast('Instalado! Procure o ícone “Santa Jantinha” no computador.')});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
