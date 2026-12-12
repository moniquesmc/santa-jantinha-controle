import {initializeApp} from 'firebase/app';
import {getFirestore,connectFirestoreEmulator,collection,getDocs} from 'firebase/firestore/lite';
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
try{const c=JSON.parse(localStorage.getItem('sj-cliente')||'{}');$('#cNome').value=c.nome||''}catch(e){}
async function carrega(){
  let docs;try{docs=(await getDocs(collection(fs,'cardapio'))).docs}catch(e){$('#menu').innerHTML='<p class="vazio">Não deu para carregar o cardápio. Verifique a internet e tente de novo.</p>';return}
  all={};info={};docs.forEach(d=>{if(d.id==='_info')info=d.data();else{const x=d.data();if(x.disp)all[d.id]={...x,id:d.id}}});
  for(const k in cart)if(!all[k])delete cart[k];save();monta();render()}
let io;
function monta(){
  const ordem=info.cats||[];const grupos=new Map;
  Object.values(all).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).forEach(i=>{const c=i.cat||'Outros';if(!grupos.has(c))grupos.set(c,[]);grupos.get(c).push(i)});
  const cats=[...grupos.keys()].sort((a,b)=>{const ia=ordem.indexOf(a),ib=ordem.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b,'pt-BR')});
  const fechado=info.aberto===false;
  const ps=$('#pStatus');ps.classList.toggle('off',fechado);ps.querySelector('span').textContent=fechado?'Fechado no momento':'Aberto para pedidos';
  const ph=$('#pHor');ph.hidden=!info.horario;ph.querySelector('span').textContent=info.horario||'';
  const av=$('#aviso');av.hidden=!fechado&&!info.aviso;av.classList.toggle('off',fechado);av.firstElementChild.textContent=fechado?'Estamos fechados agora. Dá para ver o cardápio, e os pedidos voltam no próximo horário.':info.aviso||'';
  $('#tabs').innerHTML=cats.map((c,i)=>`<a href="#c-${slug(c)}"${i?'':' class="on"'}>${esc(c)}</a>`).join('');
  $('#menu').innerHTML=cats.length?cats.map(c=>`<section id="c-${slug(c)}"><h2>${esc(c)}</h2><div class="list">${grupos.get(c).map(i=>`<article class="item"><span class="ico">${svg(icone(c))}</span><div class="info"><h3>${esc(i.nome)}</h3>${i.desc||i.porcao?`<p>${esc([i.desc,i.porcao].filter(Boolean).join(' · '))}</p>`:''}<span class="preco">${brl(i.preco)}</span></div>${fechado?'':`<div class="qty" data-id="${esc(i.id)}"><button class="m" type="button" aria-label="Tirar ${esc(i.nome)}">−</button><b>0</b><button class="a" type="button" aria-label="Adicionar ${esc(i.nome)}">+</button></div>`}</article>`).join('')}</div></section>`).join(''):'<p class="vazio">O cardápio está sendo preparado. Volte daqui a pouco!</p>';
  const tel=info.whats?fmtTel(info.whats):'';
  $('#fEnd').textContent=info.end||'Em breve';$('#fHor').textContent=info.horario||'Em breve';$('#fWa').innerHTML=tel?`<a href="https://wa.me/55${esc(info.whats)}" target="_blank" rel="noopener">${esc(tel)}</a>`:'Em breve';
  $('#hint').textContent=info.whats?'O WhatsApp abre com o pedido pronto, é só enviar. Pagamento na retirada ou combinado na conversa.':'Copie o pedido e envie para a casa.';
  $('#wa').hidden=!info.whats;
  const links=[...document.querySelectorAll('#tabs a')];io?.disconnect();
  io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>{const on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',on);if(on)a.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})})})},{rootMargin:'-30% 0px -60% 0px'});
  document.querySelectorAll('#menu section').forEach(s=>io.observe(s))}
function render(){let q=0,t=0;
  document.querySelectorAll('.qty').forEach(el=>{const n=cart[el.dataset.id]||0;el.querySelector('b').textContent=n;el.classList.toggle('has',n>0)});
  const ids=Object.keys(cart).filter(k=>cart[k]>0&&all[k]);ids.forEach(k=>{q+=cart[k];t+=cart[k]*all[k].preco});
  $('#bq').textContent=q;$('#bt').textContent=brl(t);$('#bar').classList.toggle('show',q>0&&info.aberto!==false);
  $('#lines').innerHTML=ids.length?ids.map(k=>`<div class="ln"><div><span class="nm">${esc(all[k].nome)}</span><small>${brl(all[k].preco)} cada · ${brl(cart[k]*all[k].preco)}</small></div><div class="qty has" data-id="${esc(k)}"><button class="m" type="button" aria-label="Tirar">−</button><b>${cart[k]}</b><button class="a" type="button" aria-label="Adicionar">+</button></div></div>`).join('')+`<div class="tot"><span>Total</span><span>${brl(t)}</span></div>`:'<p class="vazio" style="padding:20px 0">Nenhum item ainda.</p>';
  if(!ids.length&&$('#sheet').classList.contains('show'))fecha()}
const texto=()=>{let t=0;const nome=$('#cNome').value.trim(),obs=$('#cObs').value.trim();const l=Object.keys(cart).filter(k=>all[k]).map(k=>{t+=cart[k]*all[k].preco;return `• ${cart[k]}x ${all[k].nome} – ${brl(cart[k]*all[k].preco)}`});return `*Pedido Santa Jantinha* (retirada)\n${nome?'Nome: '+nome+'\n':''}\n${l.join('\n')}\n\n*Total: ${brl(t)}*${obs?'\nObs.: '+obs:''}`};
const muda=(id,d)=>{cart[id]=Math.max(0,(cart[id]||0)+d);if(!cart[id])delete cart[id];save();render();try{navigator.vibrate?.(8)}catch(e){}};
document.addEventListener('click',e=>{const b=e.target.closest('.qty button');if(!b)return;muda(b.parentElement.dataset.id,b.classList.contains('a')?1:-1)});
const sheet=$('#sheet'),msg=$('#msg');
const fecha=()=>{sheet.classList.remove('show');document.body.style.overflow=''};
$('#open').onclick=()=>{msg.textContent='';sheet.classList.add('show');document.body.style.overflow='hidden'};
$('#close').onclick=fecha;
sheet.addEventListener('click',e=>{if(e.target===sheet)fecha()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')fecha()});
$('#cNome').addEventListener('input',e=>{try{localStorage.setItem('sj-cliente',JSON.stringify({nome:e.target.value}))}catch(_){}});
$('#clear').onclick=()=>{cart={};save();render();fecha()};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(texto());msg.textContent='Pedido copiado! Agora é só colar no WhatsApp.'}catch(e){msg.textContent='Não deu para copiar automaticamente.'}};
$('#wa').onclick=()=>{if(!$('#cNome').value.trim()){$('#cNome').focus();msg.style.color='#b3261e';msg.textContent='Coloque seu nome para chamarmos na retirada.';setTimeout(()=>{msg.style.color=''},2500);return}location.href=`https://wa.me/55${info.whats}?text=${encodeURIComponent(texto())}`};
carrega();
addEventListener('visibilitychange',()=>{if(!document.hidden)carrega()});
