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
async function carrega(){
  let docs;try{docs=(await getDocs(collection(fs,'cardapio'))).docs}catch(e){$('#menu').innerHTML='<div class="band"><div class="wrap"><p class="vazio">Não deu para carregar o cardápio. Verifique a internet e tente de novo.</p></div></div>';return}
  all={};info={};docs.forEach(d=>{if(d.id==='_info')info=d.data();else{const x=d.data();if(x.disp)all[d.id]={...x,id:d.id}}});
  for(const k in cart)if(!all[k])delete cart[k];save();monta();render()}
function monta(){
  const ordem=info.cats||[];const grupos=new Map;
  Object.values(all).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).forEach(i=>{const c=i.cat||'Outros';if(!grupos.has(c))grupos.set(c,[]);grupos.get(c).push(i)});
  const cats=[...grupos.keys()].sort((a,b)=>{const ia=ordem.indexOf(a),ib=ordem.indexOf(b);return (ia<0?999:ia)-(ib<0?999:ib)||a.localeCompare(b,'pt-BR')});
  const fechado=info.aberto===false;
  $('#aviso').innerHTML=fechado?'<div class="wrap"><b>Fechado no momento.</b> Dá para ver o cardápio, mas os pedidos voltam no próximo horário.</div>':info.aviso?`<div class="wrap">${esc(info.aviso)}</div>`:'';
  $('#aviso').hidden=!fechado&&!info.aviso;
  $('#tabs').innerHTML=cats.map((c,i)=>`<a href="#c-${slug(c)}"${i?'':' class="on"'}>${esc(c)}</a>`).join('');
  $('#menu').innerHTML=cats.length?cats.map(c=>`<section id="c-${slug(c)}" class="band"><div class="wrap"><h2>${esc(c)}</h2><div class="grid">${grupos.get(c).map(i=>`<article class="item"><h3>${esc(i.nome)}</h3><span class="p">${brl(i.preco)}</span><p class="d">${esc([i.desc,i.porcao].filter(Boolean).join(' · '))}</p>${fechado?'':`<div class="qty" data-id="${esc(i.id)}"><button class="m" type="button" aria-label="Tirar ${esc(i.nome)}">−</button><b>0</b><button class="a" type="button" aria-label="Adicionar ${esc(i.nome)}">+</button></div>`}</article>`).join('')}</div></div></section>`).join(''):'<div class="band"><div class="wrap"><p class="vazio">O cardápio está sendo preparado. Volte daqui a pouco!</p></div></div>';
  const tel=info.whats?fmtTel(info.whats):'';
  $('#fEnd').textContent=info.end||'Em breve';$('#fHor').textContent=info.horario||'Em breve';$('#fWa').innerHTML=tel?`<a href="https://wa.me/55${esc(info.whats)}" target="_blank" rel="noopener">${esc(tel)}</a>`:'Em breve';
  $('#hint').textContent=info.whats?'Envie o pedido pelo WhatsApp da casa. Pagamento e horário de retirada combinados na conversa.':'Copie o pedido e envie para a casa. Pagamento e horário de retirada combinados na hora.';
  $('#wa').hidden=!info.whats;
  const links=[...document.querySelectorAll('#tabs a')];
  const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>{const on=a.getAttribute('href')==='#'+en.target.id;a.classList.toggle('on',on);if(on)a.scrollIntoView({block:'nearest',inline:'nearest'})})})},{rootMargin:'-40% 0px -55% 0px'});
  document.querySelectorAll('main section').forEach(s=>io.observe(s))}
function render(){let q=0,t=0;
  document.querySelectorAll('.qty').forEach(el=>{const n=cart[el.dataset.id]||0;el.querySelector('b').textContent=n;el.classList.toggle('has',n>0)});
  const ids=Object.keys(cart).filter(k=>cart[k]>0&&all[k]);ids.forEach(k=>{q+=cart[k];t+=cart[k]*all[k].preco});
  $('#bq').textContent=q+(q==1?' item':' itens');$('#bt').textContent=brl(t);$('#bar').classList.toggle('show',q>0&&info.aberto!==false);
  $('#lines').innerHTML=ids.length?ids.map(k=>`<div class="row"><span>${cart[k]}× ${esc(all[k].nome)}</span><span>${brl(cart[k]*all[k].preco)}</span></div>`).join('')+`<div class="row tot"><span>Total</span><span>${brl(t)}</span></div>`:'<p>Nenhum item ainda.</p>'}
const texto=()=>{let t=0;const l=Object.keys(cart).filter(k=>all[k]).map(k=>{t+=cart[k]*all[k].preco;return `${cart[k]}x ${all[k].nome} - ${brl(cart[k]*all[k].preco)}`});return `Pedido Santa Jantinha (retirada)\n${l.join('\n')}\nTotal: ${brl(t)}`};
$('#menu').addEventListener('click',e=>{const b=e.target.closest('.qty button');if(!b)return;const id=b.parentElement.dataset.id;cart[id]=Math.max(0,(cart[id]||0)+(b.classList.contains('a')?1:-1));if(!cart[id])delete cart[id];save();render()});
const sheet=$('#sheet'),msg=$('#msg');
$('#open').onclick=()=>{msg.textContent='';sheet.classList.add('show')};
$('#close').onclick=()=>sheet.classList.remove('show');
sheet.addEventListener('click',e=>{if(e.target===sheet)sheet.classList.remove('show')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')sheet.classList.remove('show')});
$('#clear').onclick=()=>{cart={};save();render();sheet.classList.remove('show')};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(texto());msg.textContent='Pedido copiado! Agora é só colar no WhatsApp.'}catch(e){msg.textContent='Não deu para copiar automaticamente.'}};
$('#wa').onclick=()=>{window.open(`https://wa.me/55${info.whats}?text=${encodeURIComponent(texto())}`,'_blank','noopener')};
carrega();
addEventListener('visibilitychange',()=>{if(!document.hidden)carrega()});
