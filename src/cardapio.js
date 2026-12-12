import {initializeApp} from 'firebase/app';
import {getFirestore,connectFirestoreEmulator,collection,getDocs,doc,setDoc} from 'firebase/firestore/lite';
import {firebaseConfig} from './config.js';
const fs=getFirestore(initializeApp(firebaseConfig));
if(__EMU__)connectFirestoreEmulator(fs,'127.0.0.1',8080);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const slug=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'outros';
const fmtTel=d=>{d=String(d||'').replace(/\D/g,'');return d.length>=10?`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d};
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
  let docs;try{docs=(await getDocs(collection(fs,'cardapio'))).docs}catch(e){$('#menu').innerHTML='<p class="vazio">Não deu para carregar o cardápio. Verifique a internet e tente de novo.</p>';return}
  all={};info={};docs.forEach(d=>{if(d.id==='_info')info=d.data();else{const x=d.data();if(x.disp)all[d.id]={...x,id:d.id}}});
  for(const k in cart)if(!all[k])delete cart[k];save();monta();render()}
let io;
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
function tabelaHoras(h){return [1,2,3,4,5,6,0].map(x=>{const t=h[x]?.on?(h[x].t||[]).filter(p=>p.a&&p.f).map(p=>[p.a,p.f]):[];return `<div class="hl${x===agoraSP().d?' hj':''}"><span>${DIAS[x][0].toUpperCase()+DIAS[x].slice(1)}</span><span>${t.length?t.map(p=>hTxt(p[0])+' às '+hTxt(p[1])).join(' e '):'Fechado'}</span></div>`}).join('')}
function monta(){
  const ordem=info.cats||[];const grupos=new Map;
  Object.values(all).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).forEach(i=>{const c=i.cat||'Outros';if(!grupos.has(c))grupos.set(c,[]);grupos.get(c).push(i)});
  const cats=[...grupos.keys()].sort((a,b)=>{const ia=ordem.indexOf(a),ib=ordem.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b,'pt-BR')});
  const fechado=info.aberto===false,st=status(info.horas),foraHora=st&&!st.aberto;
  const ps=$('#pStatus');ps.classList.toggle('off',fechado||foraHora);ps.querySelector('span').textContent=fechado?'Fechado no momento':st?st.txt:'Aberto para pedidos';
  {const ens=info.ens||[],ent=ens.some(e=>!/retir|balc|busca/i.test(e.nome));$('#pTipo span').textContent=ent?'Retirada e entrega':'Só retirada'}
  const ph=$('#pHor');ph.hidden=!!info.horas||!info.horario;ph.querySelector('span').textContent=info.horario||'';
  const av=$('#aviso');const avt=fechado?'Estamos fechados no momento. Dá para ver o cardápio, e os pedidos voltam em breve.':foraHora?`${st.txt.replace('Fechado · ','Estamos fechados agora. A loja ')}. Você já pode montar e enviar o pedido, e ele é preparado quando abrirmos.`:info.aviso||'';av.hidden=!avt;av.classList.toggle('off',fechado||foraHora);av.firstElementChild.textContent=avt;
  $('#tabs').innerHTML=cats.map((c,i)=>`<a href="#c-${slug(c)}"${i?'':' class="on"'}>${esc(c)}</a>`).join('');
  $('#menu').innerHTML=cats.length?cats.map(c=>`<section id="c-${slug(c)}"><h2>${esc(c)}</h2><div class="list">${grupos.get(c).map(i=>`<article class="item">${i.foto?`<img class="ico foto" src="${i.foto}" alt="${esc(i.nome)}" loading="lazy">`:`<span class="ico">${svg(icone(c))}</span>`}<div class="info"><h3>${esc(i.nome)}</h3>${i.desc||i.porcao?`<p>${esc([i.desc,i.porcao].filter(Boolean).join(' · '))}</p>`:''}<span class="preco">${brl(i.preco)}</span></div>${fechado?'':`<div class="qty" data-id="${esc(i.id)}"><button class="m" type="button" aria-label="Tirar ${esc(i.nome)}">−</button><b>0</b><button class="a" type="button" aria-label="Adicionar ${esc(i.nome)}">+</button></div>`}</article>`).join('')}</div></section>`).join(''):'<p class="vazio">O cardápio está sendo preparado. Volte daqui a pouco!</p>';
  const tel=info.whats?fmtTel(info.whats):'';
  $('#fEnd').textContent=info.end||'Em breve';const fm=$('#fMaps');fm.hidden=!info.maps;if(info.maps)fm.href=info.maps;if(info.horas)$('#fHor').innerHTML=`<div class="hrs">${tabelaHoras(info.horas)}</div>`;else $('#fHor').textContent=info.horario||'Em breve';$('#fWa').innerHTML=tel?`<a href="https://wa.me/55${esc(info.whats)}" target="_blank" rel="noopener">${esc(tel)}</a>`:'Em breve';
  const links=[...document.querySelectorAll('#tabs a')];io?.disconnect();
  io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>{const on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',on);if(on)a.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})})})},{rootMargin:'-30% 0px -60% 0px'});
  document.querySelectorAll('#menu section').forEach(s=>io.observe(s))}
function render(){let q=0,t=0;
  document.querySelectorAll('.qty').forEach(el=>{const n=cart[el.dataset.id]||0;el.querySelector('b').textContent=n;el.classList.toggle('has',n>0)});
  const ids=Object.keys(cart).filter(k=>cart[k]>0&&all[k]);ids.forEach(k=>{q+=cart[k];t+=cart[k]*all[k].preco});
  $('#bq').textContent=q;$('#bt').textContent=brl(t);$('#bar').classList.toggle('show',q>0&&info.aberto!==false);
  if(sheet.classList.contains('show')&&passo===1)passo1();
  if(!ids.length&&sheet.classList.contains('show')&&passo===1)fecha()
  if(!ids.length&&$('#sheet').classList.contains('show'))fecha()}
const ids=()=>Object.keys(cart).filter(k=>cart[k]>0&&all[k]);
const subtotal=()=>ids().reduce((a,k)=>a+cart[k]*all[k].preco,0);
const entSel=()=>(info.ens||[]).find(e=>e.id===cli.ent);
const precisaEnd=()=>{const e=entSel();return !!e&&!/retir|balc|busca/i.test(e.nome)};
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
  ${ens.length?`<label>Como vai receber? *</label>${radios('ent',ens,cli.ent,x=>x.taxa?`<small>+ ${brl(x.taxa)}</small>`:'<small>grátis</small>')}`:''}
  <div id="endBox" ${precisaEnd()?'':'hidden'}><label>Endereço de entrega *<input id="fEndC" autocomplete="street-address" value="${esc(cli.end||'')}" placeholder="Rua, número, bairro, referência"></label><button class="gps" type="button" id="fGps">${cli.loc?'✓ Localização enviada (toque para atualizar)':'📍 Enviar minha localização'}</button></div>
  ${pgs.length?`<label>Forma de pagamento *</label>${radios('pg',pgs,cli.pg)}`:''}
  <label>Quando? *</label><div class="opts"><label class="opt"><input type="radio" name="ret" value="agora" ${cli.ret!=='hora'?'checked':''}>O quanto antes</label><label class="opt"><input type="radio" name="ret" value="hora" ${cli.ret==='hora'?'checked':''}>Escolher horário<input id="fHora" type="time" value="${esc(cli.hora||'')}" style="margin:0 0 0 auto;width:auto;padding:6px 10px" ${cli.ret==='hora'?'':'disabled'}></label></div>
  <label>Observação (opcional)<textarea id="fObs" placeholder="Ex.: sem vinagrete, espeto bem passado">${esc(cli.obs||'')}</textarea></label>
  <div class="acts"><button class="wa" type="button" id="p2go" style="background:var(--vinho);box-shadow:0 8px 20px rgba(90,13,16,.25)">Revisar pedido</button><button class="lk" type="button" id="p2back">← Voltar ao carrinho</button></div>`;
  const c=$('#corpo');
  c.querySelector('#fTel').addEventListener('input',e=>{e.target.value=fmtTel(e.target.value)});
  c.addEventListener('input',e=>e.target.classList.remove('err'));
  c.addEventListener('change',e=>{if(e.target.name==='ent'){cli.ent=e.target.value;$('#endBox').hidden=!precisaEnd()}if(e.target.name==='ret'){$('#fHora').disabled=e.target.value!=='hora';if(e.target.value==='hora')$('#fHora').focus()}});
  c.querySelector('#fGps').onclick=()=>{const b=$('#fGps');if(!navigator.geolocation){b.textContent='Seu celular não permite enviar a localização';return}b.textContent='Pegando sua localização…';navigator.geolocation.getCurrentPosition(p=>{cli.loc=`https://maps.google.com/?q=${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`;b.textContent='✓ Localização enviada (toque para atualizar)'},()=>{b.textContent='Não deu para pegar a localização. Escreva o endereço.'},{enableHighAccuracy:true,timeout:15000})};
  $('#p2back').onclick=passo1;
  $('#p2go').onclick=()=>{const g=id=>c.querySelector(id);c.querySelectorAll('.err').forEach(x=>x.classList.remove('err'));
    cli.nome=g('#fNome').value.trim();cli.tel=g('#fTel').value.replace(/\D/g,'');cli.ent=c.querySelector('[name=ent]:checked')?.value||'';cli.pg=c.querySelector('[name=pg]:checked')?.value||'';cli.ret=c.querySelector('[name=ret]:checked')?.value||'agora';cli.hora=g('#fHora').value;cli.end=g('#fEndC')?.value.trim()||'';cli.obs=g('#fObs').value.trim();salvaCli();
    const falta=[];if(!cli.nome)falta.push(['#fNome','seu nome']);if(cli.tel.length<10)falta.push(['#fTel','um WhatsApp válido com DDD']);if(ens.length&&!cli.ent)falta.push(['.opts','como vai receber']);if(precisaEnd()&&!cli.end)falta.push(['#fEndC','o endereço']);if(pgs.length&&!cli.pg)falta.push([null,'a forma de pagamento']);if(cli.ret==='hora'&&!cli.hora)falta.push(['#fHora','o horário']);
    if(falta.length){falta.forEach(([s])=>s&&s!=='.opts'&&g(s)?.classList.add('err'));msg.style.color='#b3261e';msg.textContent='Falta preencher: '+falta.map(x=>x[1]).join(', ')+'.';const f=falta[0][0];if(f&&f!=='.opts')g(f)?.focus();return}
    msg.style.color='';passo3()}}
function passo3(){marca(3);$('#st').textContent='Confirme seu pedido';const is=ids(),sb=subtotal(),tx=precisaEnd()?taxa():0,e=entSel(),pg=(info.pgs||[]).find(x=>x.id===cli.pg);
  $('#corpo').innerHTML=`<div class="rv">${is.map(k=>`<div class="r"><span>${cart[k]}× ${esc(all[k].nome)}</span><b>${brl(cart[k]*all[k].preco)}</b></div>`).join('')}${tx?`<div class="r"><span>Taxa de entrega</span><b>${brl(tx)}</b></div>`:''}<div class="r" style="font-size:18px"><span style="color:var(--ink);font-weight:700">Total</span><b>${brl(sb+tx)}</b></div></div>
  <div class="rv"><div class="r"><span>Nome</span><b>${esc(cli.nome)}</b></div><div class="r"><span>WhatsApp</span><b>${esc(fmtTel(cli.tel))}</b></div>${e?`<div class="r"><span>Recebe</span><b>${esc(e.nome)}</b></div>`:''}${precisaEnd()?`<div class="r"><span>Endereço</span><b>${esc(cli.end)}${cli.loc?' · com localização':''}</b></div>`:''}${pg?`<div class="r"><span>Pagamento</span><b>${esc(pg.nome)}</b></div>`:''}<div class="r"><span>Quando</span><b>${cli.ret==='hora'?'Às '+esc(cli.hora):'O quanto antes'}</b></div>${cli.obs?`<div class="r"><span>Obs.</span><b>${esc(cli.obs)}</b></div>`:''}</div>
  <div class="acts"><button class="wa" type="button" id="p3go" style="background:var(--ok)">Fazer pedido · ${brl(sb+tx)}</button><button class="lk" type="button" id="p3back">← Alterar dados</button></div><p class="note">O pagamento é feito na ${e&&precisaEnd()?'entrega':'retirada'}${pg&&/pix/i.test(pg.nome)&&info.pix?' ou por Pix (a chave aparece depois)':''}.</p>`;
  $('#p3back').onclick=passo2;
  $('#p3go').onclick=async()=>{const b=$('#p3go');b.disabled=true;b.textContent='Enviando…';
    const cod=Array.from({length:4},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
    const d={nome:cli.nome.slice(0,80),tel:cli.tel.slice(0,20),itens:is.map(k=>({r:k,nome:all[k].nome,q:cart[k],p:all[k].preco})),sub:sb,taxa:tx,total:sb+tx,entrega:cli.ent||'',entregaNome:e?.nome||'',pagamento:cli.pg||'',pagamentoNome:pg?.nome||'',retirada:cli.ret==='hora'?cli.hora:'agora',end:precisaEnd()?cli.end.slice(0,300):'',loc:precisaEnd()?(cli.loc||'').slice(0,200):'',obs:(cli.obs||'').slice(0,500),status:'novo',t:Date.now(),cod};
    try{await setDoc(doc(collection(fs,'encomendas')),d);sucesso(d,pg)}catch(err){console.error(err);b.disabled=false;b.textContent='Tentar de novo';msg.style.color='#b3261e';msg.textContent='Não deu para enviar. Verifique a internet e tente de novo.'}}}
const textoWa=d=>`*Pedido online #${d.cod} – Santa Jantinha*\nNome: ${d.nome}\n\n${d.itens.map(i=>`• ${i.q}x ${i.nome} – ${brl(i.q*i.p)}`).join('\n')}${d.taxa?`\nTaxa de entrega: ${brl(d.taxa)}`:''}\n*Total: ${brl(d.total)}*\n${d.entregaNome?'Recebe: '+d.entregaNome+'\n':''}${d.end?'Endereço: '+d.end+'\n':''}${d.loc?'Localização: '+d.loc+'\n':''}${d.pagamentoNome?'Pagamento: '+d.pagamentoNome+'\n':''}Quando: ${d.retirada==='agora'?'o quanto antes':'às '+d.retirada}${d.obs?'\nObs.: '+d.obs:''}`;
function sucesso(d,pg){marca(4);$('#st').textContent='Pedido enviado!';cart={};save();render();
  $('#corpo').innerHTML=`<div class="ok-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div><p class="cen" style="margin:0">Número do seu pedido</p><div class="cod">#${esc(d.cod)}</div><p class="cen">Recebemos seu pedido de <b>${brl(d.total)}</b>. A loja já foi avisada e confirma pelo WhatsApp.</p>
  ${pg&&/pix/i.test(pg.nome)&&info.pix?`<div class="pix"><div><small style="color:var(--soft)">Chave Pix</small><br><b id="pixK">${esc(info.pix)}</b></div><button type="button" id="cpPix">Copiar</button></div>`:''}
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
