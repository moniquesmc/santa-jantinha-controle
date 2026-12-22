import {initializeApp} from 'firebase/app';
import {getFirestore,connectFirestoreEmulator,collection,getDocs,doc,setDoc} from 'firebase/firestore/lite';
import {firebaseConfig} from './config.js';
import {comLoja} from './loja.js';
import {soTel} from './tel.js';
const fs=getFirestore(initializeApp(firebaseConfig));
if(__EMU__)connectFirestoreEmulator(fs,'127.0.0.1',8080);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const slug=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'outros';
const fmtTel=d=>{d=soTel(d);return d.length>=10?`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d};
let all={},info={},cart={};
try{cart=JSON.parse(localStorage.getItem('sj-pedido')||'{}')||{}}catch(e){cart={}}
const save=()=>{try{localStorage.setItem('sj-pedido',JSON.stringify(cart))}catch(e){}};
const ICS={
 espeto:'<path d="M3 21L21 3" stroke-width="1.6"/><rect x="5.5" y="11.5" width="5" height="5" rx="1.4" transform="rotate(-45 8 14)" fill="currentColor" stroke="none"/><rect x="9.5" y="7.5" width="5" height="5" rx="1.4" transform="rotate(-45 12 10)" fill="currentColor" stroke="none" opacity=".75"/><rect x="13.5" y="3.5" width="5" height="5" rx="1.4" transform="rotate(-45 16 6)" fill="currentColor" stroke="none"/>',
 prato:'<circle cx="12" cy="13" r="8"/><circle cx="12" cy="13" r="4.5" opacity=".6"/><path d="M5 4v4M7 4v4M6 8v12M19 4c-1.5 1-2 3-2 5h2v11"/>',
 bebida:'<path d="M7 3h10l-1.5 18h-7z"/><path d="M7.6 9h8.8"/><path d="M14 3l2-2"/>',
 acomp:'<path d="M3 12h18a9 9 0 01-18 0z"/><path d="M8 8c0-2 2-2 2-4M12 8c0-2 2-2 2-4"/>',
 outro:'<path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h8M8 13h8"/>'};
const icone=c=>{c=slug(c);return /espet|carne|churras/.test(c)?'espeto':/jantinh|prato|kit|combo|refei/.test(c)?'prato':/bebid|refri|suco|agua|cerv/.test(c)?'bebida':/acomp|porc|guarn|prepar|arroz|feij|mandioc/.test(c)?'acomp':'outro'};
const svg=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICS[k]}</svg>`;
let cli={};try{cli=JSON.parse(localStorage.getItem('sj-cliente')||'{}')||{}}catch(e){cli={}}
const salvaCli=()=>{try{const {obs,...r}=cli;localStorage.setItem('sj-cliente',JSON.stringify(r))}catch(e){}};
async function carrega(){
  let docs;try{docs=(await getDocs(collection(fs,'cardapio'))).docs}catch(e){if(!hMenu)$('#menu').innerHTML='<p class="vazio">Não deu para carregar o cardápio. Verifique a internet e tente de novo.</p>';return}
  all={};info={};docs.forEach(d=>{if(d.id==='_info')info=d.data();else{const x=d.data();if(x.disp)all[d.id]={...x,id:d.id}}});info=comLoja(info);
  for(const k in cart)if(!all[k])delete cart[k];save();monta();render()}
let io,hTabs='',hMenu='';
const DIAS=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const hTxt=v=>{const [h,m]=v.split(':');return +m?`${+h}h${m}`:`${+h}h`};
const agoraSP=()=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());const g=t=>f.find(x=>x.type===t)?.value;return {d:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(g('weekday')),m:(+g('hour'))*60+(+g('minute'))}};
const mins=v=>{const [h,m]=v.split(':');return +h*60+(+m)};
function status(h){if(!h)return null;const {d,m}=agoraSP();const tur=x=>(h[x]?.on?h[x].t||[]:[]).filter(p=>p.a&&p.f).map(p=>[p.a,p.f]);
  for(const p of tur(d)){const a=mins(p[0]),f=mins(p[1]);if(f>a?m>=a&&m<f:m>=a)return {aberto:true,txt:'Aberto agora · fecha às '+hTxt(p[1])}}
  const ont=(d+6)%7;for(const p of tur(ont)){const a=mins(p[0]),f=mins(p[1]);if(f<=a&&m<f)return {aberto:true,txt:'Aberto agora · fecha às '+hTxt(p[1])}}
  for(const p of tur(d).sort()){if(mins(p[0])>m)return {aberto:false,txt:'Fechado · abre hoje às '+hTxt(p[0])}}
  for(let i=1;i<=7;i++){const x=(d+i)%7,t=tur(x).sort();if(t.length)return {aberto:false,txt:`Fechado · abre ${i===1?'amanhã':DIAS[x]} às ${hTxt(t[0][0])}`}}
  return {aberto:false,txt:'Fechado'}}
const turTxt=x=>x?.on?(x.t||[]).filter(p=>p.a&&p.f).map(p=>hTxt(p.a)+' às '+hTxt(p.f)).join(' e '):'';
function tabelaHoras(h){const t0=turTxt(h[0]);if(t0&&DIAS.every((_,x)=>turTxt(h[x])===t0))return `<div class="hl hj"><span>Todos os dias</span><span>${t0}</span></div>`;return [1,2,3,4,5,6,0].map(x=>{const t=h[x]?.on?(h[x].t||[]).filter(p=>p.a&&p.f).map(p=>[p.a,p.f]):[];return `<div class="hl${x===agoraSP().d?' hj':''}"><span>${DIAS[x][0].toUpperCase()+DIAS[x].slice(1)}</span><span>${t.length?t.map(p=>hTxt(p[0])+' às '+hTxt(p[1])).join(' e '):'Fechado'}</span></div>`}).join('')}
function monta(){
  const ordem=info.cats||[];const grupos=new Map;
  Object.values(all).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).forEach(i=>{const c=i.cat||'Outros';if(!grupos.has(c))grupos.set(c,[]);grupos.get(c).push(i)});
  const cats=[...grupos.keys()].sort((a,b)=>{const ia=ordem.indexOf(a),ib=ordem.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b,'pt-BR')});
  const E=estado(),fechado=E.bloq,st=E.st,foraHora=!E.agora;
  const ps=$('#pStatus');ps.classList.toggle('off',fechado||foraHora);ps.querySelector('span').textContent=info.aberto===false?'Fechado no momento':st?st.txt:'Aberto para pedidos';
  $('#pTipo span').textContent='Só retirada';
  const ph=$('#pHor');ph.hidden=!!info.horas||!info.horario;ph.querySelector('span').textContent=info.horario||'';
  const av=$('#aviso');const abre=st&&!st.aberto?st.txt.replace('Fechado · ','A loja '):'';const avt=info.aberto===false?'Estamos fechados no momento. Dá para ver o cardápio, e os pedidos voltam em breve.':fechado?`Estamos fechados agora. ${abre?abre+'. ':''}Os pedidos ficam disponíveis no horário de funcionamento.`:foraHora?`Estamos fechados agora. ${abre?abre+'. ':''}Você já pode fazer seu pedido agendando a retirada.`:info.aviso||'';av.hidden=!avt;av.classList.toggle('off',fechado||foraHora);av.firstElementChild.textContent=avt;
  const nTabs=cats.map((c,i)=>`<a href="#c-${slug(c)}"${i?'':' class="on"'}>${esc(c)}</a>`).join('');
  const nMenu=cats.length?cats.map(c=>`<section id="c-${slug(c)}"><h2>${esc(c)}</h2><div class="list">${grupos.get(c).map(i=>`<article class="item">${i.foto?`<img class="ico foto" src="${i.foto}" alt="${esc(i.nome)}" loading="lazy">`:`<span class="ico">${svg(icone(c))}</span>`}<div class="info"><h3>${esc(i.nome)}</h3>${i.desc||i.porcao?`<p>${esc([i.desc,i.porcao].filter(Boolean).join(' · '))}</p>`:''}<span class="preco">${brl(i.preco)}</span></div>${fechado?'':`<div class="qty" data-id="${esc(i.id)}"><button class="m" type="button" aria-label="Tirar ${esc(i.nome)}">−</button><b>0</b><button class="a" type="button" aria-label="Adicionar ${esc(i.nome)}">+</button></div>`}</article>`).join('')}</div></section>`).join(''):'<p class="vazio">O cardápio está sendo preparado. Volte daqui a pouco!</p>';
  const tel=info.whats?fmtTel(info.whats):'';
  $('#fEnd').textContent=info.end||'Em breve';const fm=$('#fMaps');fm.hidden=!info.maps;if(info.maps)fm.href=info.maps;if(info.horas)$('#fHor').innerHTML=`<div class="hrs">${tabelaHoras(info.horas)}</div>`;else $('#fHor').textContent=info.horario||'Em breve';$('#fWa').innerHTML=tel?`<a href="https://wa.me/55${esc(info.whats)}" target="_blank" rel="noopener">${esc(tel)}</a>`:'Em breve';
  /* só redesenha se mudou: senão a tela pula enquanto o cliente rola */
  if(nTabs===hTabs&&nMenu===hMenu)return;hTabs=nTabs;hMenu=nMenu;$('#tabs').innerHTML=nTabs;$('#menu').innerHTML=nMenu;
  const tabs=$('#tabs'),links=[...tabs.querySelectorAll('a')];io?.disconnect();
  io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>{const on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',on);/* mexe só na faixa de categorias; scrollIntoView travava a rolagem da página */if(on)tabs.scrollTo({left:a.offsetLeft-tabs.offsetLeft-(tabs.clientWidth-a.offsetWidth)/2,behavior:'smooth'})})})},{rootMargin:'-30% 0px -60% 0px'});
  document.querySelectorAll('#menu section').forEach(s=>io.observe(s))}
function render(){let q=0,t=0;
  document.querySelectorAll('.qty').forEach(el=>{const n=cart[el.dataset.id]||0;el.querySelector('b').textContent=n;el.classList.toggle('has',n>0)});
  const ids=Object.keys(cart).filter(k=>cart[k]>0&&all[k]);ids.forEach(k=>{q+=cart[k];t+=cart[k]*all[k].preco});
  $('#bq').textContent=q;$('#bt').textContent=brl(t);$('#bar').classList.toggle('show',q>0&&!estado().bloq);
  if(sheet.classList.contains('show')&&passo===1)passo1();
  if(!ids.length&&sheet.classList.contains('show')&&passo===1)fecha()
  if(!ids.length&&$('#sheet').classList.contains('show'))fecha()}
const ids=()=>Object.keys(cart).filter(k=>cart[k]>0&&all[k]);
const subtotal=()=>ids().reduce((a,k)=>a+cart[k]*all[k].preco,0);
const entSel=()=>(info.ens||[]).find(e=>e.id===cli.ent);
const precisaEnd=()=>false;
const FPG=[['debito','Cartão de débito',/d[eé]bito/i],['credito','Cartão de crédito',/cr[eé]dito/i],['dinheiro','Dinheiro',/dinheiro/i],['pix','Pix',/pix/i]];
const BAND=['Visa','Mastercard','Elo','Hipercard','American Express','Outra'];
const pgId=k=>{const f=FPG.find(x=>x[0]===k);if(!f)return '';const c=(info.pgs||[]).filter(p=>f[2].test(p.nome)&&!/food|app|parcel/i.test(p.nome));const sc=p=>(p.band&&p.band===cli.band?4:0)+(!p.band?2:0)+(/cart[aã]o|^d[eé]bito|^cr[eé]dito|^dinheiro|^pix/i.test(p.nome)?1:0);return c.sort((a,b)=>sc(b)-sc(a))[0]?.id||''};
const pgNome=()=>{const f=FPG.find(x=>x[0]===cli.pgk);if(!f)return '';return f[1]+(/debito|credito/.test(cli.pgk)&&cli.band?' – '+cli.band:'')};
const entRet=()=>(info.ens||[]).find(e=>/retir|balc|busca/i.test(e.nome));
const hm=x=>x.replace(':','h');
const fmtRet=v=>{const p=v.split(' ');return p.length>1?p[0]+' às '+hm(p[1]):'hoje às '+hm(v)};
const AG=()=>({on:true,int:15,ant:30,fim:15,dias:0,...(info.ag||{})});
const dataSP=k=>{const t=new Date(Date.now()+k*864e5);return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(t)};
const hhmm=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
function slots(){const h=info.horas,g=AG();if(!g.on||info.aberto===false)return [];const {d,m}=agoraSP();const out=[];const pass=Math.max(5,+g.int||15);
  /* começa em ontem: depois da meia-noite ainda vale o turno que abriu na véspera */
  for(let k=-1;k<=(+g.dias||0);k++){const dd=(d+k+7)%7;const t=h?(h[dd]?.on?(h[dd].t||[]).filter(p=>p.a&&p.f):[]):(k!==0?[]:[{a:'00:00',f:'23:59'}]);
    t.forEach(p=>{const a=mins(p.a);let f=mins(p.f);if(f<=a)f+=1440;for(let x=a;x<=f-(+g.fim||0);x+=pass){if(k*1440+x<m+(+g.ant||0))continue;const k2=k+Math.floor(x/1440),xm=x%1440;out.push({k:k2,ord:k*1440+x,dt:dataSP(k2),h:hhmm(xm)})}})}
  const vis=new Set;return out.sort((a,b)=>a.ord-b.ord).filter(o=>{const v=o.dt+' '+o.h;if(vis.has(v))return false;vis.add(v);return true}).map(o=>({...o,v:o.k===0?o.h:o.dt.slice(8,10)+'/'+o.dt.slice(5,7)+' '+o.h,dia:o.k===0?'Hoje':o.k===1?'Amanhã':DIAS[(d+o.k)%7]+', '+o.dt.slice(8,10)+'/'+o.dt.slice(5,7)}))}
const estado=()=>{const fechado=info.aberto===false,st=status(info.horas),agora=!fechado&&(!st||st.aberto),agenda=!fechado&&slots().length>0;return {fechado,st,agora,agenda,bloq:!agora&&!agenda}};
const taxa=()=>num(entSel()?.taxa);
function num(v){return +v||0}
const sheet=$('#sheet'),msg=$('#msg');let passo=1;
const marca=n=>{passo=n;document.querySelectorAll('#steps span').forEach(x=>{const k=+x.dataset.s;x.classList.toggle('on',k===n);x.classList.toggle('ok',k<n)});$('#steps').hidden=n>3;msg.textContent=''};
function passo1(){marca(1);$('#st').textContent='Seu carrinho';const is=ids(),t=subtotal();
  $('#corpo').innerHTML=is.length?is.map(k=>`<div class="ln"><div><span class="nm">${esc(all[k].nome)}</span><small>${brl(all[k].preco)} cada · ${brl(cart[k]*all[k].preco)}</small></div><div class="qty has" data-id="${esc(k)}"><button class="m" type="button" aria-label="Tirar">−</button><b>${cart[k]}</b><button class="a" type="button" aria-label="Adicionar">+</button></div></div>`).join('')+`<div class="tot"><span>Subtotal</span><span>${brl(t)}</span></div><div class="acts"><button class="wa" type="button" id="p1go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Continuar</button><button class="lk" type="button" id="p1add">+ Adicionar mais itens</button></div>`:'<p class="vazio" style="padding:20px 0">Seu carrinho está vazio.</p>';
  $('#p1go')&&($('#p1go').onclick=passo2);$('#p1add')&&($('#p1add').onclick=fecha)}
function radios(nome,arr,sel,extra=()=>''){return `<div class="opts">${arr.map(x=>`<label class="opt"><input type="radio" name="${nome}" value="${esc(x.id)}" ${x.id===sel?'checked':''}>${esc(x.nome)}${extra(x)}</label>`).join('')}</div>`}
function passo2(){marca(2);$('#st').textContent='Seus dados';const ens=info.ens||[],pgs=info.pgs||[];
  if(!cli.ent&&ens.length===1)cli.ent=ens[0].id;
  $('#corpo').innerHTML=`<label>Seu nome *<input id="fNome" autocomplete="name" value="${esc(cli.nome||'')}" placeholder="Como te chamamos na retirada"></label>
  <label>WhatsApp *<input id="fTel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(cli.tel?fmtTel(cli.tel):'')}" placeholder="(62) 99999-9999"></label>
  <label>Forma de pagamento (na retirada) *</label><div class="opts">${FPG.map(([k,n])=>`<label class="opt"><input type="radio" name="pgk" value="${k}" ${cli.pgk===k?'checked':''}>${n}</label>`).join('')}</div>
  <div id="bandBox" ${/debito|credito/.test(cli.pgk||'')?'':'hidden'}><label>Bandeira do cartão *<select id="fBand"><option value="">Selecione a bandeira</option>${BAND.map(b=>`<option ${cli.band===b?'selected':''}>${b}</option>`).join('')}</select></label></div>
  ${(()=>{const E=estado();if(!E.agora)cli.ret='hora';const ag=cli.ret==='hora'&&E.agenda;return `<label>Retirada</label>${E.agora?`<p class="ret" id="retJa" ${ag?'hidden':''}><b>Preparo imediato</b>Começaremos o preparo assim que confirmarmos o pedido e avisaremos você pelo WhatsApp quando estiver pronto para retirada.</p>`:''}${!E.agenda?'':`<div class="opts"><label class="opt"><input type="checkbox" id="fAg" ${cli.ret==='hora'?'checked':''} ${E.agora?'':'disabled'}><span class="tx">Agendar retirada<small>${E.agora?'Escolha o horário em que prefere buscar.':'Estamos fechados agora: escolha o horário da retirada.'}</small></span></label></div>`}`})()}
  <div id="horaBox" ${cli.ret==='hora'&&estado().agenda?'':'hidden'}>${(()=>{const sl=slots();if(!sl.length)return '';const gs=[...new Set(sl.map(x=>x.dia))];return `<label>Horário da retirada *<select id="fHora"><option value="">Selecione o horário</option>${gs.map(gd=>`<optgroup label="${gd}">${sl.filter(x=>x.dia===gd).map(x=>`<option value="${x.v}" ${cli.hora===x.v?'selected':''}>${gd==='Hoje'?'Hoje':gd.split(',')[0]}, ${hm(x.h)}</option>`).join('')}</optgroup>`).join('')}</select></label>`})()}</div>
  <label>Observação (opcional)<textarea id="fObs" placeholder="Ex.: sem vinagrete, espeto bem passado">${esc(cli.obs||'')}</textarea></label>
  <div class="acts"><button class="wa" type="button" id="p2go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Revisar pedido</button><button class="lk" type="button" id="p2back">← Voltar ao carrinho</button></div>`;
  const c=$('#corpo');
  c.querySelector('#fTel').addEventListener('input',e=>{e.target.value=fmtTel(e.target.value)});
  c.addEventListener('input',e=>e.target.classList.remove('err'));
  c.addEventListener('change',e=>{if(e.target.name==='pgk')$('#bandBox').hidden=!/debito|credito/.test(e.target.value);if(e.target.id==='fAg'){$('#horaBox').hidden=!e.target.checked;const r=$('#retJa');if(r)r.hidden=e.target.checked}});
  $('#p2back').onclick=passo1;
  $('#p2go').onclick=()=>{const g=id=>c.querySelector(id);c.querySelectorAll('.err').forEach(x=>x.classList.remove('err'));
    cli.nome=g('#fNome').value.trim();cli.tel=soTel(g('#fTel').value);cli.ent=entRet()?.id||'';cli.pgk=c.querySelector('[name=pgk]:checked')?.value||'';cli.band=/debito|credito/.test(cli.pgk)?(g('#fBand')?.value||''):'';cli.pg=pgId(cli.pgk);cli.ret=g('#fAg')?.checked||!estado().agora?'hora':'agora';cli.hora=cli.ret==='hora'?(g('#fHora')?.value||''):'';cli.end='';cli.loc='';cli.obs=g('#fObs').value.trim();salvaCli();
    if(estado().bloq){msg.style.color='#b3261e';msg.textContent='Estamos fechados agora e não dá para fazer pedidos. Tente no horário de funcionamento.';return}
    const falta=[];if(!cli.nome)falta.push(['#fNome','seu nome']);if(![10,11].includes(cli.tel.length))falta.push(['#fTel','um WhatsApp válido com DDD']);if(!cli.pgk)falta.push([null,'a forma de pagamento']);if(/debito|credito/.test(cli.pgk)&&!cli.band)falta.push(['#fBand','a bandeira do cartão']);if(cli.ret==='hora'&&!cli.hora)falta.push([g('#fHora')?'#fHora':null,'o horário da retirada']);
    if(falta.length){falta.forEach(([s])=>s&&s!=='.opts'&&g(s)?.classList.add('err'));msg.style.color='#b3261e';msg.textContent='Falta preencher: '+falta.map(x=>x[1]).join(', ')+'.';const f=falta[0][0];if(f&&f!=='.opts')g(f)?.focus();return}
    msg.style.color='';passo3()}}
function passo3(){marca(3);$('#st').textContent='Confirme seu pedido';const is=ids(),sb=subtotal(),tx=0,e=null,pg={nome:pgNome()};
  $('#corpo').innerHTML=`<div class="rv">${is.map(k=>`<div class="r"><span>${cart[k]}× ${esc(all[k].nome)}</span><b>${brl(cart[k]*all[k].preco)}</b></div>`).join('')}${tx?`<div class="r"><span>Taxa de entrega</span><b>${brl(tx)}</b></div>`:''}<div class="r" style="font-size:18px"><span style="color:var(--ink);font-weight:700">Total</span><b>${brl(sb+tx)}</b></div></div>
  <div class="rv"><div class="r"><span>Nome</span><b>${esc(cli.nome)}</b></div><div class="r"><span>WhatsApp</span><b>${esc(fmtTel(cli.tel))}</b></div>${precisaEnd()?`<div class="r"><span>Endereço</span><b>${esc(cli.end)}${cli.loc?' · com localização':''}</b></div>`:''}<div class="r"><span>Pagamento</span><b>${esc(pg.nome)}</b></div><div class="r"><span>Retirada</span><b>${cli.ret==='hora'?'Agendada: '+esc(fmtRet(cli.hora)):'Assim que ficar pronto'}</b></div>${cli.obs?`<div class="r"><span>Obs.</span><b>${esc(cli.obs)}</b></div>`:''}</div>
  <div class="acts"><button class="wa" type="button" id="p3go" style="background:var(--ok)">Fazer pedido · ${brl(sb+tx)}</button><button class="lk" type="button" id="p3back">← Alterar dados</button></div><p class="note">O pagamento é feito na retirada${cli.pgk==='pix'&&info.pix?' (ou adiantado pelo Pix: a chave aparece depois)':''}.</p>`;
  $('#p3back').onclick=passo2;
  $('#p3go').onclick=async()=>{const dh=dataSP(0);cli.hora=(cli.hora||'').replace(dh.slice(8,10)+'/'+dh.slice(5,7)+' ','');/* virou o dia: o "amanhã" agora é hoje */const E=estado();if(E.bloq||(cli.ret!=='hora'&&!E.agora)||(cli.ret==='hora'&&!slots().some(x=>x.v===cli.hora))){if(!E.bloq)passo2();/* antes do aviso: passo2 limpa a mensagem */msg.style.color='#b3261e';msg.textContent=E.bloq?'Estamos fechados agora e não dá para fazer pedidos.':'Esse horário não está mais disponível. Escolha outro.';return}const b=$('#p3go');b.disabled=true;b.textContent='Enviando…';
    const cod=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
    const d={nome:cli.nome.slice(0,80),tel:cli.tel.slice(0,20),itens:is.map(k=>({r:k,nome:all[k].nome,q:cart[k],p:all[k].preco})),sub:sb,taxa:tx,total:sb+tx,entrega:cli.ent||'',entregaNome:entRet()?.nome||'Retirada',pagamento:cli.pg||'',pagamentoNome:pg.nome,retirada:cli.ret==='hora'?cli.hora:'agora',end:precisaEnd()?cli.end.slice(0,300):'',loc:precisaEnd()?(cli.loc||'').slice(0,200):'',obs:(cli.obs||'').slice(0,500),status:'novo',t:Date.now(),cod};
    try{await setDoc(doc(collection(fs,'encomendas')),d);sucesso(d,pg)}catch(err){console.error(err);b.disabled=false;b.textContent='Tentar de novo';msg.style.color='#b3261e';msg.textContent='Não deu para enviar. Verifique a internet e tente de novo.'}}}
const textoWa=d=>`*Pedido online #${d.cod} – Santa Jantinha*\nNome: ${d.nome}\n\n${d.itens.map(i=>`• ${i.q}x ${i.nome} – ${brl(i.q*i.p)}`).join('\n')}${d.taxa?`\nTaxa de entrega: ${brl(d.taxa)}`:''}\n*Total: ${brl(d.total)}*\n${d.entregaNome?'Recebe: '+d.entregaNome+'\n':''}${d.end?'Endereço: '+d.end+'\n':''}${d.loc?'Localização: '+d.loc+'\n':''}${d.pagamentoNome?'Pagamento: '+d.pagamentoNome+'\n':''}Retirada: ${d.retirada==='agora'?'assim que ficar pronto':'agendada para '+fmtRet(d.retirada)}${d.obs?'\nObs.: '+d.obs:''}`;
function sucesso(d,pg){marca(4);$('#st').textContent='Pedido enviado!';cart={};save();render();
  $('#corpo').innerHTML=`<div class="ok-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div><p class="cen" style="margin:0">Número do seu pedido</p><div class="cod">#${esc(d.cod)}</div><p class="cen">Recebemos seu pedido de <b>${brl(d.total)}</b>. A loja já foi avisada e confirma pelo WhatsApp.</p>
  ${cli.pgk==='pix'&&info.pix?`<div class="pix"><div><small style="color:var(--soft)">Chave Pix</small><br><b id="pixK">${esc(info.pix)}</b></div><button type="button" id="cpPix">Copiar</button></div>`:''}
  <div class="acts">${info.whats?`<button class="wa" type="button" id="sWa"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2z"/></svg>Avisar a loja no WhatsApp</button>`:''}<button class="cp" type="button" id="sFim">Voltar ao cardápio</button></div>`;
  $('#sFim').onclick=fecha;$('#sWa')&&($('#sWa').onclick=()=>{location.href=`https://wa.me/55${info.whats}?text=${encodeURIComponent(textoWa(d))}`});
  $('#cpPix')&&($('#cpPix').onclick=async()=>{try{await navigator.clipboard.writeText(info.pix);$('#cpPix').textContent='Copiada!'}catch(e){}})}
const muda=(id,d)=>{cart[id]=Math.max(0,(cart[id]||0)+d);if(!cart[id])delete cart[id];save();render();try{navigator.vibrate?.(8)}catch(e){}};
document.addEventListener('click',e=>{const b=e.target.closest('.qty button');if(!b)return;muda(b.parentElement.dataset.id,b.classList.contains('a')?1:-1)});
const fecha=()=>{sheet.classList.remove('show');document.body.style.overflow=''};
$('#open').onclick=()=>{passo1();sheet.classList.add('show');document.body.style.overflow='hidden'};
$('#close').onclick=fecha;
sheet.addEventListener('click',e=>{if(e.target===sheet)fecha()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')fecha()});
carrega();
addEventListener('visibilitychange',()=>{if(!document.hidden)carrega()});

setInterval(()=>{if(info.horas)monta(),render()},60000);
