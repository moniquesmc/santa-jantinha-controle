import {initializeApp} from 'firebase/app';
import {connectFirestoreEmulator,initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,onSnapshot,query,orderBy,limit,writeBatch,increment,getDocs,where,runTransaction} from 'firebase/firestore';
import {connectAuthEmulator,signInWithCredential,getAuth,GoogleAuthProvider,signInWithPopup,signInWithRedirect,onAuthStateChanged,signOut} from 'firebase/auth';
import {firebaseConfig,DONA_HASH} from './config.js';
import {temSerial,portaImp,escolheImp,imprimeSerial,escpos} from './impressora.js';
import {LOGO_PNG} from './logo-imp.js';
import {preparaSom,somLiberado,somTocando,tocaBuzina,paraBuzina} from './buzina.js';
import {comLoja,LINK_CARDAPIO} from './loja.js';
import {soTel} from './tel.js';

/* ================= utilidades ================= */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>{if(typeof s==='number')return isFinite(s)?s:0;s=String(s||'').trim().replace(/\s/g,'').replace(/^R\$/,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=parseFloat(s);return isFinite(n)?n:0};
const brl=v=>(+v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const nf=(v,d=2)=>(+v||0).toLocaleString('pt-BR',{maximumFractionDigits:d});
const r2=v=>Math.round(v*100)/100;
const $=s=>document.querySelector(s);
const UN={kg:[['kg',1],['g',.001]],L:[['L',1],['ml',.001]],un:[['un',1]]};
const fac=u=>({g:.001,ml:.001})[u]||1;
const fmtQ=(q,u)=>{q=+q||0;if(u==='kg'&&Math.abs(q)<1&&q!==0)return nf(q*1000,0)+' g';if(u==='L'&&Math.abs(q)<1&&q!==0)return nf(q*1000,0)+' ml';return nf(q,u==='un'&&Number.isInteger(q)?0:u==='un'?2:3)+' '+u};
const pad=n=>String(n).padStart(2,'0');
const isoDia=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hoje=()=>isoDia(new Date());
const brDia=s=>{if(!s)return '';const[a,m,d]=s.split('-');return `${d}/${m}/${a}`};
const addMes=(s,n)=>{const[a,m,d]=s.split('-').map(Number);const x=new Date(a,m-1+n,1);const ult=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(d,ult));return isoDia(x)};
/* selo de situação: ok = certo/pago/pronto, warn = atenção, bad = atrasado/problema, inf = em andamento, neu = só informação */
const SELO={ok:'<path d="M20 6L9 17l-5-5"/>',warn:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bad:'<path d="M12 4v10M12 19v.5"/>',inf:'<circle cx="12" cy="12" r="4"/>',neu:'<path d="M6 12h12"/>'};
const selo=(c,t)=>`<span class="selo ${c}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SELO[c]}</svg>${t}</span>`;
const agora=()=>new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
const CAT={insumo:['Carnes','Temperos','Mercearia','Hortifrúti','Embalagens','Carvão e gás','Bebidas','Outros'],acabado:['Espetos','Acompanhamentos','Temperos e molhos','Bebidas','Sobremesas','Outros'],kit:['Pratos','Combos','Outros']};
const TIPOP={insumo:'Insumo',acabado:'Produto acabado',kit:'Kit'};
let toastT;
function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),3600)}
function confirmBtn(btn,fn){if(btn.dataset.armed){delete btn.dataset.armed;fn();return}btn.dataset.armed=1;const o=btn.textContent;btn.textContent='Toque de novo para confirmar';setTimeout(()=>{if(btn.isConnected&&btn.dataset.armed){delete btn.dataset.armed;btn.textContent=o}},4000)}

/* ================= estado ================= */
const CADS={
  clientes:{t:'Clientes',s:'cliente',f:[['nome','Nome'],['tel','Telefone / WhatsApp','tel'],['cep','CEP','cep','s'],['rua','Rua / avenida','','l'],['num','Número','','s'],['comp','Complemento','','m'],['bairro','Bairro','','m'],['cidade','Cidade','','m'],['uf','Estado (UF)','uf','s']]},
  fornecedores:{t:'Fornecedores',s:'fornecedor',f:[['nome','Nome (Fantasia)'],['razao','Razão social'],['tel','Telefone / WhatsApp','tel'],['doc','CNPJ ou CPF','doc'],['obs','Observação']]},
  pagamentos:{t:'Formas de pagamento',s:'forma de pagamento',f:[['nome','Forma de pagamento','sel','','FORMAS'],['band','Bandeira do cartão (opcional)','band'],['taxa','Taxa da maquininha (%)','n'],['dias','Prazo para receber (dias; 0 = recebe na hora)','n'],['conta','Onde o dinheiro cai','contafin']]},
  entregas:{t:'Formas de entrega',s:'forma de entrega',f:[['nome','Nome'],['taxa','Taxa cobrada do cliente (R$)','n']]},
  tiposvenda:{t:'Tipos de venda',s:'tipo de venda',f:[['nome','Nome'],['efeito','Como entra no financeiro','efeito'],['tabela','Tabela de preço usada','tabela']]},
  tabelas:{t:'Tabelas de preço (canais de venda)',s:'tabela de preço',f:[['nome','Nome do canal (ex.: iFood)'],['acr','Acréscimo sobre o preço de retirada (%)','n'],['taxa','Comissão do canal (%)','n']]},
  categorias:{t:'Categorias de produto',s:'categoria',f:[['nome','Nome'],['tipo','Usada em','tipoprod'],['estacao','Estação da cozinha','estacao']]},
  estacoes:{t:'Estações da cozinha',s:'estação',f:[['nome','Nome (ex.: Churrasqueira)'],['papel','Papel','papel']]},
  tiposdespesa:{t:'Tipos de despesa',s:'tipo de despesa',f:[['nome','Nome'],['grupo','Grupo na DRE','dre']]},
  contasfin:{t:'Contas (caixa, tesouraria, banco e maquininhas)',s:'conta',f:[['nome','Nome'],['tipo','Tipo de conta','tipofin']]}
};
const precoT=(p,tab)=>tab&&num(p?.precos?.[tab])>0?num(p.precos[tab]):num(p?.venda);
/* preço do canal: retirada + acréscimo, arredondado para cima e terminando em ,90 (mesma conta da planilha da Monique) */
const comAcr=(v,a)=>v>0?r2(Math.ceil(r2(v*(1+a/100)))-.1):0;
const sugCanal=(v,tab)=>{const a=num(S.cad.tabelas?.[tab]?.acr);if(a>0)return comAcr(v,a);const tx=num(S.cad.tabelas?.[tab]?.taxa);return tx>0&&tx<90?Math.ceil(v/(1-tx/100)*2)/2:v};
/* tipo de venda que já vem marcado: o primeiro que usa o preço normal, para não vender no balcão com preço de aplicativo */
const tvPadrao=()=>{const t=lista(S.cad.tiposvenda);return (t.find(x=>!S.cad.tabelas?.[x.tabela])||t[0])?.id||''};
const TIPOFIN={caixa:'Caixa do dia (gaveta)',tesouraria:'Tesouraria / cofre',banco:'Banco',cartao:'Maquininha / instituição de cartão',outro:'Outra'};
const BANDS=['Visa','Mastercard','Elo','Hipercard','American Express','Outra'];
const contaTipo=t=>lista(S.cad.contasfin).find(x=>x.tipo===t);
const fpDe=c=>S.cad.pagamentos[c.pagamento]||lista(S.cad.pagamentos).find(x=>x.nome===c.forma);
const destFp=fp=>{if(fp?.conta&&S.cad.contasfin[fp.conta])return fp.conta;const d=fp&&/dinheiro/i.test(fp.nome);return (d?contaTipo('tesouraria'):ehCartao(fp)?soMaq()||contaTipo('banco'):contaTipo('banco'))?.id||contaTipo('banco')?.id||''};
const ehCartao=fp=>/cart[aã]o|d[eé]bito|cr[eé]dito|vale-/i.test(fp?.nome||'');
/* cartão sem conta escolhida: se só existe uma maquininha cadastrada, é ela */
const soMaq=()=>{const m=lista(S.cad.contasfin).filter(x=>x.tipo==='cartao');return m.length===1?m[0]:null};
const destCerto=fp=>!!(fp?.conta&&S.cad.contasfin[fp.conta])||!ehCartao(fp)||!!soMaq();
const linhaBL=(b,t,l)=>`Bruto ${brl(b)} · ${num(t)?`tarifa − ${brl(t)} (${nf(num(b)?num(t)/num(b)*100:0,2)}%)`:'sem tarifa'} · <b>líquido ${brl(l)}</b>`;
const saldoFin=id=>(S.ext||[]).filter(x=>x.conta===id).reduce((a,x)=>a+(x.tipo==='sai'?-1:1)*num(x.valor),0);
const adm=()=>S.dona||S.nivel==='total';
const NIVEIS={total:['Total','Vê e mexe em tudo, inclusive custos, financeiro, relatórios e equipe.'],func:['Funcionário','Faz pedidos, produção, perdas, contagem e cadastra clientes. Não vê custos, financeiro, compras, relatórios nem equipe.']};
const S={del:[],nuvem:new Set(),fotos:{},lotes:[],caixas:{},card:{},prod:{},rec:{},movs:[],compras:[],contas:{},pedidos:[],cad:{},niveis:{},nivel:'',email:'',nome:'',dona:false,acesso:[],cfg:{modo:'cmv',cmv:40,markup:3},ready:false,on:false};
Object.keys(CADS).forEach(k=>S.cad[k]={});
let view='inicio',filtro={q:'',tipo:'',dia:hoje(),contas:'aberto',ctipo:'pagar'};

/* ================= cálculos ================= */
const P=id=>S.prod[id];
const lista=(o)=>Object.values(o).sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
const temRec=p=>p&&p.tipo!=='insumo'&&S.rec[p.id]&&(S.rec[p.id].itens||[]).length>0;
/* parte de outro produto (ex.: arroz 135 g da jantinha): sem preço de venda e usada em alguma ficha. Fica no estoque e na ficha, mas não nas telas de preço e de cardápio */
const ehParte=p=>p.tipo!=='insumo'&&!num(p.venda)&&Object.entries(S.rec).some(([k,x])=>k!==p.id&&S.prod[k]&&(x.itens||[]).some(i=>i.r===p.id));
function custo(p,d=0){if(!p||d>6)return 0;if(temRec(p)){const r=S.rec[p.id];return (r.itens||[]).reduce((s,it)=>s+itemCusto(it,d),0)/(num(r.rend)||1)}return num(p.custo)}
function itemCusto(it,d=0){const p=P(it.r);return p?num(it.q)*(num(it.fc)||1)*custo(p,d+1):0}
function sugerido(c){const v=S.cfg.modo==='markup'?c*(num(S.cfg.markup)||3):c/((num(S.cfg.cmv)||40)/100);return Math.ceil(v*2)/2}
const pct=(c,p)=>p>0?c/p*100:0;
function pctCls(p){const a=num(S.cfg.cmv)||40;return p<=a?'ok':p<=a+10?'warn':'bad'}
const baixo=p=>p.tipo!=='kit'&&num(p.min)>0&&num(p.estoque)<=num(p.min);
const add=(ch,id,d)=>{if(!id||!d)return;(ch[id]??={d:0}).d+=d};
/* baixa de uma venda: kit desmonta nos componentes; acabado/insumo sai dele mesmo */
function baixaVenda(id,q,ch={},d=0){const p=P(id);if(!p||d>6)return ch;if(p.tipo==='kit'){const r=S.rec[id];for(const it of r?.itens||[])baixaVenda(it.r,num(it.q)*(num(it.fc)||1)*q/(num(r.rend)||1),ch,d+1)}else add(ch,id,-q);return ch}
/* ordem de produção: consome a receita e soma no acabado */
function baixaOP(id,q){const ch={},r=S.rec[id];if(!r)return ch;const k=q/(num(r.rend)||1);for(const it of r.itens||[])add(ch,it.r,-num(it.q)*(num(it.fc)||1)*k);add(ch,id,q);return ch}
const chTxt=ch=>Object.entries(ch).filter(([k])=>P(k)).map(([k,c])=>`${P(k).nome} ${c.d>0?'+':'−'}${fmtQ(Math.abs(c.d),P(k).un)}`).join(', ');
const cadNome=(c,id)=>S.cad[c][id]?.nome||'';
const cliP=p=>cadNome('clientes',p.cliente)||p.cliNome||'';
const tipoC=c=>c.tipo==='receber'?'receber':'pagar';

/* ================= banco ================= */
const fapp=initializeApp(firebaseConfig);
const fs=initializeFirestore(fapp,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
const auth=getAuth(fapp);
if(__EMU__){connectFirestoreEmulator(fs,'127.0.0.1',8080);connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});window.__login=em=>signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:em,email:em,email_verified:true})))}
const ref=p=>doc(fs,p);
const newId=c=>doc(collection(fs,c)).id;
const clean=o=>JSON.parse(JSON.stringify(o));
function commit(b,ok){if(ok&&S.email){try{const k=newId('hist');const tt=dlg.open?(dlg.querySelector('.dh h3')?.textContent||''):'';b.set(ref('hist/'+k),{id:k,t:Date.now(),por:S.email,porNome:S.nome||S.email,acao:(tt&&!ok.startsWith(tt)?tt+' · ':'')+ok,tela:view})}catch(_){}}b.commit().then(()=>{}).catch(e=>{console.error(e);toast(e?.code==='permission-denied'?'Sem permissão para salvar. Peça para a dona liberar seu e-mail.':e?.code==='resource-exhausted'?'Limite grátis do dia atingido. Tente amanhã.':'Não foi possível salvar. Confira a internet.')});if(ok)toast(ok);return true}
function batch(){return writeBatch(fs)}
function bSet(b,p,d){b.set(ref(p),clean(d))}
function bStock(b,ch,sg=1,precos){for(const[k,c]of Object.entries(ch)){if(!P(k))continue;const u={estoque:increment(r6(sg*c.d))};if(precos&&c.p1!=null)u.custo=sg>0?c.p1:c.p0;b.update(ref('produtos/'+k),u)}}
const r6=v=>Math.round(v*1e6)/1e6;
const addDias=(d,n)=>isoDia(new Date(new Date(d+'T12:00:00').getTime()+n*864e5));
const diasAte=v=>Math.round((new Date(v+'T12:00:00')-new Date(hoje()+'T12:00:00'))/864e5);
const valTxt=v=>{const d=diasAte(v);return d<0?`venceu há ${-d} ${-d==1?'dia':'dias'}`:d===0?'vence hoje':d===1?'vence amanhã':`vence em ${d} dias`};
const valCls=v=>{const d=diasAte(v);return d<=0?'bad':d<=3?'warn':'muted'};
function saldoLotes(pid){const p=P(pid);let rest=Math.max(0,num(p?.estoque));return (S.lotes||[]).filter(l=>l.prod===pid).sort((a,b)=>(b.t||0)-(a.t||0)).map(l=>{const q=Math.min(num(l.q),rest);rest-=q;return {...l,s:r6(q)}}).filter(l=>l.s>0)}
function proxVal(pid){return saldoLotes(pid).filter(l=>l.val).map(l=>l.val).sort()[0]||''}
function lotesAlerta(){const lim=addDias(hoje(),3),o=[];lista(S.prod).forEach(p=>{if(p.tipo==='kit')return;saldoLotes(p.id).forEach(l=>{if(l.val&&l.val<=lim)o.push({...l,p})})});return o.sort((a,b)=>a.val.localeCompare(b.val))}
function loteDoc(prod,q,lote,val,orig,refId){const k=newId('lotes');return [k,{id:k,prod,q:r6(q),lote:lote||'',val:val||'',orig,ref:refId||'',t:Date.now(),dia:hoje(),por:S.email}]}
const ehDinheiro=id=>/dinheiro/i.test(cadNome('pagamentos',id)||'');
function vendasDia(dia){return S.pedidos.filter(p=>p.data===dia&&p.status!=='cancelado'&&!delCanc(p))}
function resumoDia(dia){const ps=vendasDia(dia);const tot=ps.reduce((a,p)=>a+num(p.total),0),tx=ps.reduce((a,p)=>a+num(p.taxaPagamento),0),c=ps.reduce((a,p)=>a+num(p.custo),0),te=ps.reduce((a,p)=>a+num(p.taxaEntrega),0);const nr=ps.filter(p=>efeitoP(p)==='normal'),tn=nr.reduce((a,p)=>a+num(p.total),0);return {n:nr.length,tot,tx,c,te,liq:tot-tx,lucro:tot-tx-c,ticket:nr.length?tn/nr.length:0}}
const cxF=d=>S.caixas[d]?.t?S.caixas[d]:null;
function movDoc(tipo,desc,ch,extra={}){return {tipo,t:Date.now(),dia:agora(),desc,ch,por:S.email,porNome:S.nome||S.email,...extra}}

/* ---- notinhas (vias da churrasqueira, da cozinha e do cliente) ---- */
/* endereço e WhatsApp: os da aba Cardápio ou, se vazios lá, os de src/loja.js */
const NOTA={frase:['Feito com fé, servido com amor.','Deus abençoe a sua mesa!']};
const telBr=v=>{const n=String(v||'').replace(/\D/g,'').replace(/^55(?=\d{10,11}$)/,'');return n.length>=10?`(${n.slice(0,2)}) ${n.slice(2,-4)}-${n.slice(-4)}`:v};
const autoPrint=()=>localStorage.getItem('sj-autoprint')==='1';
const impDireta=()=>localStorage.getItem('sj-imp')==='1';/* este aparelho já ligou a impressora USB */
const retTxt=p=>p.retirada?(p.retirada.includes(' ')?p.retirada.replace(' ',' às '):'hoje às '+p.retirada):'';
const nomeIt=i=>P(i.r)?.nome||i.nome||'?';
/* estações que fazem só uma parte (churrasqueira): só os itens dela, já somados, com os espetos de dentro dos kits */
const estPartes=()=>ESTS().filter(e=>e.papel!=='final');
function viaEstacao(p,est){const m=new Map(),obs=[];(p.itens||[]).forEach(i=>{const l=partes({itens:[i]})[est.id]||[];l.forEach(x=>{const n=nomeIt(x);m.set(n,(m.get(n)||0)+num(x.q))});if(l.length&&i.obs)obs.push(`${nomeIt(i)}: ${i.obs}`)});if(!m.size)return null;
  const o=[{t:est.nome.toUpperCase(),c:1,b:1,w:2,h:2},{t:'#'+p.num,c:1,b:1,w:3,h:3}];if(p.canal)o.push({t:`${CANAL[p.canal]||p.canal} ${p.canalNum||''}`,c:1,b:1});if(p.teste)o.push({t:'PEDIDO DE TESTE',c:1,b:1});
  o.push({t:`${brDia(p.data)} · ${p.hora||''}`,c:1});if(p.retirada)o.push({t:'Retirar: '+retTxt(p),b:1,h:2});o.push({hr:1});
  m.forEach((q,n)=>o.push({t:`${nf(q,2)}x ${n}`,b:1,h:2}));obs.forEach(t=>o.push({t:'>> '+t,b:1}));if(p.obs)o.push({hr:1},{t:'OBS: '+p.obs,b:1,h:2});return o}
function viaCozinha(p){const cli=cliP(p),tb=S.cad.tabelas?.[p.tabela]?.nome,o=[{t:'COZINHA',c:1,b:1,w:2,h:2},{t:'#'+p.num,c:1,b:1,w:3,h:3}];
  if(p.canal)o.push({t:`${CANAL[p.canal]||p.canal} ${p.canalNum||''}`,c:1,b:1,w:2,h:2});
  if(p.teste)o.push({t:'PEDIDO DE TESTE',c:1,b:1});
  o.push({t:`${brDia(p.data)} · ${p.hora||''}`,c:1},{hr:1});
  if(cli)o.push({t:'Cliente: '+cli,b:1});if(!p.canal&&tb)o.push({t:'Canal: '+tb});if(p.codColeta)o.push({t:'Código de coleta: '+p.codColeta,b:1});
  if(p.retirada)o.push({t:'Retirar: '+retTxt(p),b:1,h:2});
  o.push({t:'Entrega: '+(cadNome('entregas',p.entrega)||'-')},{hr:1});
  (p.itens||[]).forEach(i=>{o.push({t:`${nf(i.q,2)}x ${nomeIt(i)}`,b:1,h:2});if(i.obs)o.push({t:'>> '+i.obs,b:1})});
  if(p.obs)o.push({hr:1},{t:'OBS: '+p.obs,b:1,h:2});return o}
function viaCliente(p){const cli=cliP(p),k=comLoja(S.cfg.card),o=[{logo:1}];
  o.push({t:k.end,c:1},{t:'WhatsApp: '+telBr(k.whats),c:1});
  o.push({hr:1},{t:'Pedido #'+p.num,c:1,b:1,w:2,h:2});if(p.canal)o.push({t:`${CANAL[p.canal]||p.canal} ${p.canalNum||''}`,c:1,b:1});
  o.push({t:`${brDia(p.data)} · ${p.hora||''}`,c:1});if(cli)o.push({t:'Cliente: '+cli});if(p.retirada)o.push({t:'Retirar: '+retTxt(p),b:1});o.push({hr:1});
  (p.itens||[]).forEach(i=>{o.push({e:`${nf(i.q,2)}x ${nomeIt(i)}`,d:brl(num(i.q)*num(i.p))});if(i.obs)o.push({t:'  '+i.obs})});o.push({hr:1});
  if(p.desconto||p.taxaEntrega)o.push({e:'Subtotal',d:brl(p.subtotal)});if(p.desconto)o.push({e:'Desconto',d:'-'+brl(p.desconto)});if(p.taxaEntrega)o.push({e:'Taxa de entrega',d:brl(p.taxaEntrega)});
  if(efeitoP(p)==='brinde')o.push({t:'Cortesia',b:1});
  o.push({e:'TOTAL',d:brl(p.total),b:1,h:2},{e:'Pagamento',d:cadNome('pagamentos',p.pagamento)||'-'},{hr:1},{t:'Obrigada pela preferência!',c:1},...NOTA.frase.map(t=>({t,c:1,b:1})),{hr:1},{t:p.canal==='ifood'?'Avalie a gente no iFood!':'Gostou? Avalie a gente!',c:1,b:1},{estrelas:1},{hr:1},{t:'Não é documento fiscal',c:1});return o}
/* papelzinho avulso para pôr junto do pedido cuja via saiu pelo Gestor do iFood */
const viaAvalia=()=>[{logo:1},{t:'Obrigada pela preferência!',c:1},...NOTA.frase.map(t=>({t,c:1,b:1})),{hr:1},{t:'Avalie a gente',c:1,b:1,w:2,h:2},{t:'no iFood!',c:1,b:1,w:2,h:2},{t:' '},{estrelas:1},{t:' '}];
async function imprimeAvalia(){if(!impDireta()){imprimeJanela([viaAvalia()],'Avaliação');return}
  try{await imprimeSerial(escpos([viaAvalia()]));toast('Papel de avaliação impresso.')}catch(e){console.warn('impressora',e);toast('O papel de avaliação não imprimiu. '+e.message)}}
/* sem impressora USB ligada neste aparelho: usa a janela de impressão do navegador, uma via por página */
function imprimeJanela(vias,tit){const fr=document.createElement('iframe');fr.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(fr);
  const li=l=>{if(l.logo)return `<img src="${LOGO_PNG}" alt="Santa Jantinha" style="display:block;width:42mm;margin:0 auto 4px">`;if(l.estrelas)return '<div style="text-align:center;font-size:30px;line-height:1.1;letter-spacing:4px">★★★★★</div>';if(l.hr)return '<hr>';const st=`${l.c?'text-align:center;':''}${l.b?'font-weight:700;':''}font-size:${[14,14,19,30][Math.max(l.w||1,l.h||1)]}px`;return l.e!=null?`<div class="t" style="${st}"><span>${esc(l.e)}</span><span>${esc(l.d)}</span></div>`:`<div style="${st}">${esc(l.t)}</div>`};
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${esc(tit)}</title><style>@page{size:80mm auto;margin:3mm}body{font:14px/1.35 Arial,sans-serif;width:72mm;margin:0;color:#000}hr{border:0;border-top:1px dashed #000;margin:6px 0}.t{display:flex;justify-content:space-between;gap:8px}.t span:last-child{white-space:nowrap}section+section{break-before:page}</style></head><body>${vias.map(v=>`<section>${v.map(li).join('')}</section>`).join('')}</body></html>`;
  fr.contentDocument.open();fr.contentDocument.write(html);fr.contentDocument.close();setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){}setTimeout(()=>fr.remove(),60000)},300)}
/* qual: 'est' (churrasqueira), 'coz', 'cli' ou nada (todas). Falha fica à vista até imprimir de novo. */
const impFalha=new Map();
async function imprimeVias(p,qual){if(!p)return false;const tem=q=>!qual||qual===q,vias=[...(tem('est')?estPartes().map(e=>viaEstacao(p,e)).filter(Boolean):[]),...(tem('coz')?[viaCozinha(p)]:[]),...(tem('cli')?[viaCliente(p)]:[])];
  if(!vias.length){toast('Este pedido não tem itens da churrasqueira.');return false}
  if(!impDireta()){imprimeJanela(vias,'Pedido '+p.num);return true}
  try{await imprimeSerial(escpos(vias));if(impFalha.delete(p.id))rerender();return true}
  catch(e){console.warn('impressora',e);impFalha.set(p.id,{num:p.num,msg:e.message,qual});toast(`Pedido ${p.num} não imprimiu. ${e.message}`);rerender();return false}}
const avisoImp=()=>impFalha.size?`<div class="note" style="margin-top:12px"><b class="bad">Não imprimiu:</b> ${[...impFalha].map(([id,f])=>`pedido ${esc(f.num)} (${esc(f.msg)}) <button class="btn s" data-reimp="${esc(id)}">Imprimir de novo</button>`).join(' ')}</div>`:'';
/* imprimir sozinho: vale para todo pedido novo, lançado em qualquer aparelho. Só pega pedidos das últimas 2 horas,
   feitos depois que a opção foi ligada, e lembra os que já saíram para nunca repetir. */
const lsj=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch(_){return v}};
let autoT=0;function agendaAuto(){if(!autoPrint())return;clearTimeout(autoT);autoT=setTimeout(autoImprime,700)}
async function autoImprime(){if(!autoPrint())return;if(!S.ready||!['clientes','entregas','pagamentos'].every(c=>S.cad[c])){agendaAuto();return}
  const novos=await navigator.locks.request('sj-auto',async()=>{let desde=+localStorage.getItem('sj-imp-desde');if(!desde){desde=Date.now();localStorage.setItem('sj-imp-desde',desde)}
    const ja=lsj('sj-impressos',[]),lim=Math.max(desde,Date.now()-72e5);
    const n=S.pedidos.filter(p=>num(p.t)>lim&&!ja.includes(p.id)&&p.status!=='cancelado'&&!delCanc(p)&&efeitoP(p)!=='devolucao').sort((a,b)=>a.t-b.t);
    if(n.length)localStorage.setItem('sj-impressos',JSON.stringify([...ja,...n.map(p=>p.id)].slice(-500)));return n});
  for(const p of novos)await imprimeVias(p)}
function ligaAuto(on){localStorage.setItem('sj-autoprint',on?'1':'0');if(on)localStorage.setItem('sj-imp-desde',Date.now());toast(on?'Este aparelho vai imprimir sozinho cada pedido novo.':'Impressão automática desligada neste aparelho.')}
let impOk=null;async function checaImp(){const ok=!!(await portaImp().catch(()=>null));if(ok!==impOk){impOk=ok;if(view==='ajustes')rerender()}}
if(temSerial()){navigator.serial.addEventListener('connect',checaImp);navigator.serial.addEventListener('disconnect',checaImp);checaImp()}
function vImpressora(){const lig=impDireta();return `<div class="panel">
  ${!temSerial()?'<p style="margin-top:0">Para imprimir direto, abra o app no <b>Chrome</b> ou no <b>Edge</b> do computador em que a impressora está ligada. Neste aparelho, o botão Imprimir abre a janela de impressão comum.</p>':`<div class="st"><span class="ti">${ic(SUBS.impressora[2],22)}</span><div><b>${!lig?'Nenhuma impressora ligada ao app neste computador':impOk?'Impressora ligada ao app':'A impressora está desligada ou fora do cabo USB'}</b><small>${!lig?'Ligue a impressora no cabo USB e na tomada, depois toque em "Conectar impressora".':impOk?'As notinhas saem direto, sem abrir janela.':'Ligue a impressora e confira o cabo. O app reconhece sozinho.'}</small></div></div>
  <div class="row" style="margin-top:16px"><button class="btn ${lig?'':'p'}" id="impCon">${lig?'Trocar de impressora':'Conectar impressora'}</button>${lig?'<button class="btn p" id="impTeste">Imprimir teste</button><button class="btn x" id="impSai">Desconectar</button>':''}</div>
  <p class="help" style="margin-top:12px">Na janela que abrir, escolha <b>MP-4200 TH Miniprinter</b> e toque em Conectar. É só uma vez por computador.</p>`}</div>
  ${avisoImp()}<div class="panel"><h3>Imprimir sozinho</h3><label class="chk"><input type="checkbox" id="autoPr" ${autoPrint()?'checked':''}> Imprimir cada pedido novo sem precisar tocar em nada (neste aparelho)</label>
  <p class="help">Saem três notinhas: a da churrasqueira (só os espetos), a da cozinha (pedido inteiro) e a do cliente. Pedido sem espeto não gera a da churrasqueira. Vale para pedidos lançados em qualquer aparelho, inclusive os do iFood, com o app aberto aqui. Ligue em um computador só, para não sair repetido.</p></div>
  <div class="panel"><h3>Avaliação do cliente</h3><div class="row"><button type="button" class="btn" data-avalia>Imprimir avaliação</button></div>
  <p class="help" style="margin-top:12px">Papelzinho avulso com o pedido de avaliação e as estrelas, para juntar ao pedido que saiu pelo Gestor do iFood. Também está em Vendas. A notinha do cliente impressa pelo app já sai com ele.</p></div>`}

/* ---- folha de medidas para colar na cozinha ---- */
/* jantinhas: medidas ditadas pela Monique em 22/12/2026. Porções: o peso que está no cadastro do produto (tamanho da porção ou nome). Espetos ficam de fora, a pedido dela: a folha é só do que sai da cozinha */
const MEDIDAS=[['Jantinha pequena',[['Arroz',150],['Feijão',100],['Mandioca',60],['Vinagrete',50],['Farofa',50]]],['Jantinha grande',[['Arroz',250],['Feijão',150],['Mandioca',80],['Vinagrete',50],['Farofa',50]]]];
const RE_PESO=/(\d+(?:[.,]\d+)?)\s*(kg|grs?|g|ml)(?![a-zà-ú])\.?/i;
const pesoTxt=v=>{const s=String(v??'').trim(),m=s.match(RE_PESO);return m?`${m[1]} ${/^g/i.test(m[2])?'g':m[2].toLowerCase()}`:/^\d+([.,]\d+)?$/.test(s)?s+' g':''};
function medidasCat(re){return lista(S.prod).filter(p=>p.tipo!=='insumo'&&num(p.venda)>0&&p.cardapio!==false&&re.test(p.cat||'')).map(p=>({nome:p.nome.replace(RE_PESO,'').trim(),peso:pesoTxt(S.rec[p.id]?.porcao)||pesoTxt(p.nome)}))}
function folhaMedidas(){const por=medidasCat(/^por[cç]/i),g=[...MEDIDAS.map(([n,it])=>({n,it:it.map(([nome,q])=>({nome,peso:q+' g'})),tot:it.reduce((a,x)=>a+x[1],0)})),{n:'Porções',it:por.filter(x=>x.peso)}].filter(x=>x.it.length);
  return {g,falta:por.filter(x=>!x.peso).map(x=>x.nome)}}
function viaMedidas(){const o=[{t:'MEDIDAS DA COZINHA',c:1,b:1,w:2,h:2}];
  folhaMedidas().g.forEach(x=>{o.push({hr:1},{t:x.n.toUpperCase(),c:1,b:1,w:2,h:2},{t:' '});x.it.forEach(i=>o.push({e:i.nome,d:i.peso,b:1,w:2,h:2}));if(x.tot)o.push({t:' '},{e:'Total sem o espeto',d:x.tot+' g',h:2})});
  o.push({hr:1},{t:'Impresso em '+brDia(hoje()),c:1});return o}
async function imprimeMedidas(){const v=[viaMedidas()];if(!impDireta()){imprimeJanela(v,'Medidas da cozinha');return}
  try{await imprimeSerial(escpos(v));toast('Folha de medidas impressa.')}catch(e){console.warn('impressora',e);toast('A folha não imprimiu. '+e.message)}}
function vMedidas(){const {g,falta}=folhaMedidas();return `<div class="panel"><div class="row"><button type="button" class="btn p" id="medImp">Imprimir medidas</button></div>
  <p class="help" style="margin-top:12px">${impDireta()?'Sai uma folha na impressora, com letra grande, para colar na cozinha.':'Este aparelho não está ligado à impressora: vai abrir a janela de impressão comum. Para sair direto na Bematech, use o computador dela.'}</p></div>
  ${g.map(x=>`<div class="panel"><h3>${esc(x.n)}</h3><table class="med"><tbody>${x.it.map(i=>`<tr><td>${esc(i.nome)}</td><td>${esc(i.peso)}</td></tr>`).join('')}${x.tot?`<tr><th scope="row">Total sem o espeto</th><th>${x.tot} g</th></tr>`:''}</tbody></table></div>`).join('')}
  ${falta.length?`<div class="note"><b>Sem peso no cadastro, por isso fora da folha:</b> ${falta.map(esc).join(', ')}. Para incluir, preencha "Tamanho da porção" no produto (ex.: 150 g).</div>`:''}`}

/* ---- busca geral (com histórico e período) ---- */
const BS={per:'rec',de:'',ate:'',tipo:'',cache:{}};
const BPER=[['rec','Recentes'],['hoje','Hoje'],['sem','7 dias'],['mes','Este mês'],['ant','Mês passado'],['datas','Escolher datas']];
const BTIPO=()=>[['','Tudo'],['ped','Pedidos'],['prod','Produtos'],['cli','Clientes'],['estq','Estoque'],...(adm()?[['comp','Compras'],['conta','Contas'],['equipe','Equipe']]:[])];
function bsFaixa(){const h=hoje();if(BS.per==='hoje')return [h,h];if(BS.per==='sem')return [addDias(h,-6),h];if(BS.per==='mes')return [h.slice(0,8)+'01',h];if(BS.per==='ant'){const i=addMes(h.slice(0,8)+'01',-1);return [i,isoDia(new Date(+i.slice(0,4),+i.slice(5,7),0))]}if(BS.per==='datas'&&BS.de&&BS.ate)return [BS.de<=BS.ate?BS.de:BS.ate,BS.de<=BS.ate?BS.ate:BS.de];return null}
async function bsDados(){const fx=bsFaixa();if(!fx)return {ped:S.pedidos,comp:S.compras,movs:S.movs,hist:null};const k=fx.join('|');if(BS.cache[k])return BS.cache[k];
  const t0=new Date(fx[0]+'T00:00:00').getTime(),t1=new Date(fx[1]+'T23:59:59').getTime();
  const gd=async q=>{try{return (await getDocs(q)).docs.map(d=>({...d.data(),id:d.id}))}catch(e){console.error(e);return []}};
  const [ped,comp,movs,hist]=await Promise.all([gd(query(collection(fs,'pedidos'),where('data','>=',fx[0]),where('data','<=',fx[1]))),adm()?gd(query(collection(fs,'compras'),where('data','>=',fx[0]),where('data','<=',fx[1]))):[],gd(query(collection(fs,'movs'),where('t','>=',t0),where('t','<=',t1))),adm()?gd(query(collection(fs,'hist'),where('t','>=',t0),where('t','<=',t1))):[]]);
  return BS.cache[k]={ped:ped.sort((a,b)=>(b.t||0)-(a.t||0)),comp,movs:movs.sort((a,b)=>(b.t||0)-(a.t||0)),hist:hist.sort((a,b)=>(b.t||0)-(a.t||0))}}
function openBusca(){BS.cache={};openDlg('Buscar',`<input id="bq" type="search" placeholder="Produto, pedido, cliente, valor, fornecedor, pessoa…" autocomplete="off">
  <div class="chips" id="bper" style="margin-top:8px">${BPER.map(([k,n])=>`<button type="button" class="chip ${BS.per===k?'on':''}" data-bper="${k}">${n}</button>`).join('')}</div>
  <div class="row" id="bdatas" style="margin-top:6px;${BS.per==='datas'?'':'display:none'}"><label>De <input type="date" id="bde" value="${BS.de}"></label><label>Até <input type="date" id="bate" value="${BS.ate}"></label></div>
  <div class="chips" id="btipo" style="margin-top:6px">${BTIPO().map(([k,n])=>`<button type="button" class="chip ${BS.tipo===k?'on':''}" data-btipo="${k}">${n}</button>`).join('')}</div>
  <div id="bres" class="list" style="margin-top:10px"></div>`,f=>{const q=f.querySelector('#bq');q.focus();
  const norm=x=>String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  let seq=0;
  const roda=async()=>{const my=++seq;const t=norm(q.value.trim()),fx=bsFaixa(),T=BS.tipo;const box=f.querySelector('#bres');
    if(!fx&&t.length<2&&!/^\d+$/.test(t)){box.innerHTML='<p class="muted">Digite o que procura, ou escolha um período (Hoje, 7 dias, Este mês…) para ver tudo o que aconteceu nele.</p>';return}
    if(BS.per==='datas'&&!fx){box.innerHTML='<p class="muted">Escolha as duas datas.</p>';return}
    if(fx&&!BS.cache[fx.join('|')])box.innerHTML='<p class="muted">Buscando no histórico…</p>';
    const D=await bsDados();if(my!==seq)return;
    const vq=t.replace(/r\$\s*/,'').replace(/\./g,'').replace(',','.');const vn=/^\d+(\.\d+)?$/.test(vq)?+vq:null;
    const val=x=>vn!=null&&Math.abs(num(x)-vn)<0.005;const has=(...xs)=>!t||xs.some(x=>norm(x).includes(t));
    const out=[];const it=(tag,tit,sub,attr)=>out.push(`<button type="button" class="card" ${attr||''}><div class="t"><strong>${esc(tit)}</strong><span class="tag">${tag}</span></div>${sub?`<small class="muted">${esc(sub)}</small>`:''}</button>`);
    const on=k=>!T||T===k;const L=fx?200:12;
    if(on('ped'))D.ped.filter(p=>!t||String(p.num)===t||val(p.total)||has(cliP(p),p.obs,(p.itens||[]).map(i=>P(i.r)?.nome).join(' '),cadNome('pagamentos',p.pagamento))).slice(0,L).forEach(p=>it('Pedido',`Pedido ${p.num} · ${brDia(p.data)} ${p.hora||''}`,[cliP(p)||'Sem cliente',brl(p.total),(p.itens||[]).map(i=>nf(i.q,0)+' '+(P(i.r)?.nome||i.nome||'?')).join(', '),p.status==='cancelado'?'CANCELADO':''].filter(Boolean).join(' · '),`data-bgo="ped" data-bid="${esc(p.id)}"`));
    if(on('prod')&&t)lista(S.prod).filter(p=>has(p.nome,p.cat)).slice(0,10).forEach(p=>it('Produto',p.nome,[TIPOP[p.tipo],p.cat,num(p.venda)?brl(p.venda):'',p.tipo!=='kit'?'estoque '+fmtQ(p.estoque,p.un):''].filter(Boolean).join(' · '),`data-bgo="prod" data-bid="${esc(p.id)}"`));
    if(on('cli')&&t)lista(S.cad.clientes).filter(c=>has(c.nome)||(t.replace(/\D/g,'').length>=4&&dig(c.tel).includes(t.replace(/\D/g,'')))).slice(0,8).forEach(c=>it('Cliente',c.nome,[c.tel,endCli(c)].filter(Boolean).join(' · '),`data-bgo="cad" data-bc="clientes" data-bid="${esc(c.id)}"`));
    if(on('estq'))D.movs.filter(m=>m.tipo!=='venda'||T==='estq').filter(m=>has(m.desc,m.obs,m.porNome,TIPOM[m.tipo])).slice(0,L).forEach(m=>it(TIPOM[m.tipo]||'Estoque',m.desc,[m.dia,m.porNome?'por '+m.porNome:'',m.obs].filter(Boolean).join(' · ')));
    if(adm()){
      if(on('comp'))D.comp.filter(c=>!t||val(c.total)||has(cadNome('fornecedores',c.fornecedor),c.nota,(c.itens||[]).map(i=>P(i.r)?.nome).join(' '))).slice(0,L).forEach(c=>it('Compra',(cadNome('fornecedores',c.fornecedor)||'Compra')+' · '+brDia(c.data),[brl(c.total),c.nota?'nota '+c.nota:''].filter(Boolean).join(' · '),`data-bgo="comp" data-bid="${esc(c.id)}"`));
      if(on('conta'))Object.values(S.contas).filter(c=>(!fx||(c.venc>=fx[0]&&c.venc<=fx[1])||(c.pagoEm&&c.pagoEm>=fx[0]&&c.pagoEm<=fx[1]))&&(!t||val(c.valor)||has(c.desc))).sort((a,b)=>String(b.venc).localeCompare(a.venc)).slice(0,L).forEach(c=>it(tipoC(c)==='receber'?'A receber':'A pagar',c.desc,[brl(c.valor),'vence '+brDia(c.venc),c.pago?'paga':'em aberto'].join(' · '),`data-bgo="conta" data-bid="${esc(c.id)}"`));
      if(on('cli')&&t&&!T)lista(S.cad.fornecedores).filter(c=>has(c.nome,c.razao)).slice(0,5).forEach(c=>it('Fornecedor',c.nome,[c.razao,c.tel].filter(Boolean).join(' · '),`data-bgo="cad" data-bc="fornecedores" data-bid="${esc(c.id)}"`));
      if(on('equipe')){let h=D.hist;if(!h&&T==='equipe'){try{h=(await getDocs(query(collection(fs,'hist'),orderBy('t','desc'),limit(300)))).docs.map(d=>d.data())}catch(e){h=[]}if(my!==seq)return}
        (h||[]).filter(x=>has(x.acao,x.porNome,x.por)).slice(0,L).forEach(x=>it('Equipe',x.acao,[new Date(x.t).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}),x.porNome||x.por].join(' · ')))}}
    const tot=out.length;box.innerHTML=tot?(fx?`<p class="muted" style="margin:0 0 6px">${tot>=L?'Mostrando os primeiros resultados':''+tot+' resultado'+(tot>1?'s':'')} de ${brDia(fx[0])}${fx[0]!==fx[1]?' a '+brDia(fx[1]):''}</p>`:'')+out.join(''):'<p class="muted">Nada encontrado.</p>'};
  q.addEventListener('input',roda);
  f.addEventListener('change',e=>{if(e.target.id==='bde')BS.de=e.target.value;if(e.target.id==='bate')BS.ate=e.target.value;if(e.target.type==='date')roda()});
  f.addEventListener('click',e=>{const pb=e.target.closest('[data-bper]'),tb=e.target.closest('[data-btipo]');
    if(pb){BS.per=pb.dataset.bper;f.querySelectorAll('[data-bper]').forEach(x=>x.classList.toggle('on',x===pb));f.querySelector('#bdatas').style.display=BS.per==='datas'?'':'none';roda();return}
    if(tb){BS.tipo=tb.dataset.btipo;f.querySelectorAll('[data-btipo]').forEach(x=>x.classList.toggle('on',x===tb));roda();return}
    const b=e.target.closest('[data-bgo]');if(!b)return;const g=b.dataset.bgo,id=b.dataset.bid;dlg.close();
    if(g==='prod'){if(adm())editProd(id);else location.hash='produtos'}else if(g==='ped'){if(S.pedidos.some(x=>x.id===id))verPedido(id);else{const x=Object.values(BS.cache).flatMap(c=>c.ped).find(p=>p.id===id);if(x){S.pedidos.push(x);verPedido(id)}}}else if(g==='cad')editCad(b.dataset.bc,id);else if(g==='conta'){const c=S.contas[id];filtro.ctipo=tipoC(c);filtro.contas=c.pago?'pago':'aberto';location.hash='financeiro';setTimeout(()=>baixaConta(id),300)}else if(g==='comp'){if(!S.compras.some(x=>x.id===id)){const x=Object.values(BS.cache).flatMap(c=>c.comp).find(p=>p.id===id);if(x)S.compras.push(x)}verCompra(id)}});
  roda()})}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&S.on){e.preventDefault();openBusca()}});

/* ---- tela de balcão (venda rápida) ---- */
const BAL={cart:{},pg:'',tv:'',cli:'',cat:'',q:'',obs:''};
function vBalcao(){const vend=lista(S.prod).filter(p=>(p.tipo==='kit'||p.tipo==='acabado')&&num(p.venda)>0);
  const lim=addDias(hoje(),-30),cont={};S.pedidos.filter(p=>p.data>=lim&&p.status!=='cancelado').forEach(p=>(p.itens||[]).forEach(i=>cont[i.r]=(cont[i.r]||0)+num(i.q)));
  const tvs=lista(S.cad.tiposvenda),pgs=lista(S.cad.pagamentos);if(!BAL.tv||!S.cad.tiposvenda[BAL.tv])BAL.tv=tvPadrao();const tab=S.cad.tiposvenda[BAL.tv]?.tabela||'';
  const cats=[...new Set(vend.map(p=>p.cat||'Outros'))].sort();
  const lst=vend.filter(p=>(!BAL.cat||(p.cat||'Outros')===BAL.cat)&&(!BAL.q||p.nome.toLowerCase().includes(BAL.q.toLowerCase()))).sort((a,b)=>(cont[b.id]||0)-(cont[a.id]||0)||a.nome.localeCompare(b.nome));
  const its=Object.entries(BAL.cart).filter(([k,q])=>q>0&&P(k));const tot=its.reduce((a,[k,q])=>a+q*precoT(P(k),tab),0),nIt=its.reduce((a,[,q])=>a+q,0);
  return hero('Balcão','Venda rápida: toque nos produtos, escolha o pagamento e finalize.')+`<div class="wrap bal">
  <div class="balp"><div class="row" style="gap:8px;margin:12px 0"><input id="balQ" placeholder="Buscar produto" value="${esc(BAL.q)}" style="flex:1 1 200px"></div>
  <div class="chips"><button class="chip ${!BAL.cat?'on':''}" data-bcat="">Mais vendidos</button>${cats.map(c=>`<button class="chip ${BAL.cat===c?'on':''}" data-bcat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <div class="bgrid">${lst.map(p=>`<button class="bprod ${BAL.cart[p.id]?'on':''}" data-badd="${esc(p.id)}">${S.fotos[p.id]?`<img src="${S.fotos[p.id].img}" alt="">`:''}<b>${esc(p.nome)}</b><span>${brl(precoT(p,tab))}</span>${BAL.cart[p.id]?`<i>${BAL.cart[p.id]}</i>`:''}</button>`).join('')||'<p class="muted">Nenhum produto com preço de venda.</p>'}</div></div>
  <div class="balc panel"><h3 style="margin-top:0">Pedido ${nIt?`<span class="bdg z">${nIt}</span>`:''}</h3>
  ${its.length?its.map(([k,q])=>`<div class="bl"><span>${esc(P(k).nome)}<small>${brl(precoT(P(k),tab))}</small></span><span class="qtyb"><button data-bq="${esc(k)}" data-d="-1">−</button><b>${q}</b><button data-bq="${esc(k)}" data-d="1">+</button></span></div>`).join(''):'<p class="muted">Toque nos produtos para adicionar.</p>'}
  <div class="bl big"><span>Total</span><b>${brl(tot)}</b></div>
  <div class="grp" style="margin:10px 0 6px">Tipo de venda</div><div class="chips">${tvs.map(t=>`<button class="chip ${BAL.tv===t.id?'on':''}" data-btv="${esc(t.id)}">${esc(t.nome)}</button>`).join('')}</div>
  <div class="grp" style="margin:10px 0 6px">Pagamento</div><div class="chips">${pgs.map(t=>`<button class="chip ${BAL.pg===t.id?'on':''}" data-bpg="${esc(t.id)}">${esc(t.nome)}</button>`).join('')}</div>
  <label style="margin-top:10px">Cliente (opcional)<select id="balCli">${opts(lista(S.cad.clientes),BAL.cli,'Sem cliente')}</select></label>
  <label>Observação<input id="balObs" value="${esc(BAL.obs)}" placeholder="Ex.: sem cebola"></label>
  <div class="row" style="margin-top:12px"><button class="btn p big" id="balOk" ${its.length?'':'disabled'} style="flex:1">Finalizar pedido · ${brl(tot)}</button>${its.length?'<button class="btn" id="balLimpa">Limpar</button>':''}</div></div></div>`}
function balFinaliza(){const tab=S.cad.tiposvenda[BAL.tv]?.tabela||'';const its=Object.entries(BAL.cart).filter(([k,q])=>q>0&&P(k)).map(([r,q])=>({r,q,p:precoT(P(r),tab)}));if(!its.length)return;
  if(!BAL.pg){toast('Escolha a forma de pagamento.');return}
  const ens=lista(S.cad.entregas),en=ens.find(e=>/retir|balc|busca/i.test(e.nome))||[...ens].sort((x,y)=>num(x.taxa)-num(y.taxa))[0];openPedido({itens:its,keepP:true,tv:BAL.tv,pg:BAL.pg,cli:BAL.cli,obs:BAL.obs,ent:en?.id,taxa0:true,auto:true});
  setTimeout(()=>{if(!dlg.open){BAL.cart={};BAL.obs='';BAL.cli='';render()}},400)}

/* ---- monitor de cozinha (KDS) ---- */
const PREP=[['novo','A preparar'],['preparo','Preparando'],['pronto','Pronto para retirar']];
const prepDe=p=>p.prep||(p.data===hoje()?'novo':'entregue');
const ESTS=()=>lista(S.cad.estacoes);const estFinal=()=>ESTS().find(e=>e.papel==='final');
const estHeur=n=>{const e=/espet|churras|grelh/i.test(n||'')?'churrasqueira':/acomp|guarn|prato|preparo|base|jantinha|marmit|por[cç]|cozinha/i.test(n||'')?'cozinha':'';return S.cad.estacoes?.[e]?e:''};
const estCat=c=>c?(c.estacao!=null?c.estacao:estHeur(c.nome)):'';
const estDe=p=>{if(!p)return '';const cs=lista(S.cad.categorias);const c=cs.find(c=>c.nome===p.cat&&c.tipo===p.tipo)||cs.find(c=>c.nome===p.cat);return c?estCat(c):estHeur(p.cat)};
function partes(p){const o={};const ex=(r,q,de,d=0)=>{const x=P(r);if(!x||d>5)return;if(x.tipo==='kit'){const rc=S.rec[r];for(const it of rc?.itens||[])ex(it.r,num(it.q)*q/(num(rc.rend)||1),x.nome,d+1);return}const e=estDe(x);(o[e]=o[e]||[]).push({r,q,de})};(p.itens||[]).forEach(i=>{if(P(i.r))ex(i.r,num(i.q),'');else if(i.nome){const e=estHeur(i.nome);(o[e]=o[e]||[]).push({r:'',nome:i.nome,q:num(i.q),de:''})}});return o}
const nmX=x=>P(x.r)?.nome||x.nome||'?',unX=x=>P(x.r)?.un||'un';
const stE=(p,e)=>p.prepE?.[e]||'novo';
let kdsEst=localStorage.getItem('sj-estacao')||'';
function pedCozinha(){const ont=addDias(hoje(),-2);return S.pedidos.filter(p=>p.status!=='cancelado'&&!delCanc(p)&&efeitoP(p)!=='devolucao'&&p.data>=ont&&p.data<=hoje())}
let kdsVistos=null,kdsVer=false;
function avisaKds(){const ids=new Set(pedCozinha().filter(p=>prepDe(p)==='novo').map(p=>p.id));if(kdsVistos&&view==='cozinha'&&[...ids].some(x=>!kdsVistos.has(x))){try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=660;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.25,a.currentTime);o.start();o.stop(a.currentTime+.35)}catch(e){}}kdsVistos=ids}
function vCozinha(){if(kdsEst&&!S.cad.estacoes?.[kdsEst])kdsEst='';const est=kdsEst?S.cad.estacoes[kdsEst]:null;if(est&&est.papel!=='final')return vEstacao(est);const ps=pedCozinha(),agora=Date.now();
  const parteTag=p=>{const pt=partes(p);return ESTS().filter(e=>e.papel!=='final'&&pt[e.id]).map(e=>{const v=stE(p,e.id);return `<span class="tag ${v==='pronto'?'okt':v==='preparo'?'inft':''}">${esc(e.nome)}: ${v==='pronto'?'pronto ✓':v==='preparo'?'preparando':'aguardando'}</span>`}).join('')};
  const itensTxt=p=>{const pt=partes(p),fe=estFinal();if(!ESTS().length)return (p.itens||[]).map(it=>`<li><b>${nf(it.q,0)}×</b> ${esc(P(it.r)?.nome||it.nome||'?')}${it.obs?`<small class="iobs">${esc(it.obs)}</small>`:''}</li>`).join('');
    return (p.itens||[]).map(it=>`<li><b>${nf(it.q,0)}×</b> ${esc(P(it.r)?.nome||it.nome||'?')}${it.obs?`<small class="iobs">${esc(it.obs)}</small>`:''}</li>`).join('')+(fe&&pt[fe.id]?`<li class="kmeu">Montar aqui: ${pt[fe.id].map(x=>`${fmtQ(x.q,unX(x))} ${esc(nmX(x))}`).join(' · ')}</li>`:'')};
  const min=p=>Math.max(0,Math.round((agora-(p.t||agora))/6e4));
  const card=p=>{const st=prepDe(p),m=min(p),i=PREP.findIndex(x=>x[0]===st);const cls=st==='pronto'?'kok':m>=35?'kbad':m>=20?'kwarn':'';
    return `<div class="kc ${cls}"><div class="kh"><b>#${esc(p.num)}</b><span>${esc(p.hora||'')}${st!=='pronto'?` · <i>${m<60?m+' min':Math.floor(m/60)+'h'+String(m%60).padStart(2,'0')}</i>`:''}</span></div>
    <div class="kn">${tagCanal(p)}${esc(cliP(p)||'Balcão')}${p.data!==hoje()?` <span class="tag">${brDia(p.data)}</span>`:''}${p.retirada?` <span class="tag warn">Retirar ${esc(p.retirada.includes(' ')?p.retirada.replace(' ',' às '):'às '+p.retirada)}</span>`:''}${efeitoP(p)==='brinde'?' <span class="tag">Brinde</span>':''}${p.tabela&&S.cad.tabelas?.[p.tabela]?` <span class="tag">${esc(S.cad.tabelas[p.tabela].nome)}</span>`:''}</div>
    ${parteTag(p)?`<div class="kn">${parteTag(p)}</div>`:''}<ul>${itensTxt(p)}</ul>${p.obs?`<p class="ko">${esc(p.obs)}</p>`:''}
    <div class="row"><button class="btn s" data-cmd="${esc(p.id)}" title="Imprimir a via da cozinha">Imprimir</button>${i>0?`<button class="btn s" data-prep="${esc(p.id)}" data-to="${PREP[i-1][0]}">Voltar</button>`:''}${st==='novo'?`<button class="btn p" data-prep="${esc(p.id)}" data-to="preparo">Começar preparo</button>`:st==='preparo'?`<button class="btn p" data-prep="${esc(p.id)}" data-to="pronto">Pronto</button>`:`<button class="btn ok" data-prep="${esc(p.id)}" data-to="entregue">Entregue</button>`}</div></div>`};
  const ent=ps.filter(p=>prepDe(p)==='entregue'&&p.data===hoje()).sort((a,b)=>(b.prepT||0)-(a.prepT||0));
  const espera=(S.enc||[]).filter(e=>e.status==='novo').length;
  return hero('Cozinha','Monitor de preparo: cada pedido salvo aparece aqui. Avance o pedido até "Entregue".',`<label class="chk" style="margin:0"><input type="checkbox" id="autoPr" ${autoPrint()?'checked':''}> Imprimir sozinho cada pedido novo (neste aparelho)</label><button class="btn" id="kdsFull">Tela cheia</button>`)+`<div class="wrap kds">
  ${espera?`<div class="note" style="margin-top:12px"><b>${espera} ${espera==1?'pedido online esperando':'pedidos online esperando'} aceite</b> em <a href="#vendas">Vendas</a>. Depois de aceito, ele aparece aqui.</div>`:''}
  ${avisoImp()}${avisoCozDel()}
  ${chipsEst()}
  <div class="kcols">${PREP.map(([k,n])=>{const l=ps.filter(p=>prepDe(p)===k).sort((a,b)=>(a.t||0)-(b.t||0));return `<section class="k-${k}"><h2>${n} <span class="bdg z">${l.length}</span></h2>${l.map(card).join('')||'<p class="muted">Nenhum pedido.</p>'}</section>`}).join('')}</div>
  <h2 style="margin-top:22px"><button class="btn s" id="kdsEnt">${kdsVer?'Esconder':'Ver'} entregues hoje (${ent.length})</button></h2>
  ${kdsVer?`<div class="list">${ent.map(p=>`<div class="card"><div class="t"><span><b>#${esc(p.num)}</b> · ${esc(cliP(p)||'Balcão')} · ${(p.itens||[]).map(it=>nf(it.q,0)+'× '+esc(P(it.r)?.nome||it.nome||'?')).join(', ')}</span><button class="btn s" data-prep="${esc(p.id)}" data-to="pronto">Voltar para pronto</button></div></div>`).join('')||'<p class="muted">Nada entregue ainda hoje.</p>'}</div>`:''}</div>`}
const chipsEst=()=>ESTS().length?`<div class="chips" style="margin-top:12px"><span class="muted" style="align-self:center">Esta tela é da:</span>${[...ESTS()].sort((a,b)=>(a.papel==='final')-(b.papel==='final')).map(e=>`<button class="chip ${(kdsEst||estFinal()?.id)===e.id?'on':''}" data-kest="${esc(e.id)}">${esc(e.nome)}${e.papel==='final'?' (finaliza)':''}</button>`).join('')}</div>`:'';
function vEstacao(est){const agora=Date.now();const ps=pedCozinha().filter(p=>['novo','preparo'].includes(prepDe(p))&&partes(p)[est.id]);
  const card=p=>{const st=stE(p,est.id),m=Math.max(0,Math.round((agora-(p.t||agora))/6e4)),i=PREP.findIndex(x=>x[0]===st);const cls=st==='pronto'?'kok':m>=35?'kbad':m>=20?'kwarn':'';
    const its=partes(p)[est.id];const g={};its.forEach(x=>{const k=x.r||x.nome;g[k]=g[k]||{r:x.r,nome:x.nome,q:0,de:new Set};g[k].q+=x.q;if(x.de)g[k].de.add(x.de)});
    return `<div class="kc ${cls}"><div class="kh"><b>#${esc(p.num)}</b><span>${esc(p.hora||'')}${st!=='pronto'?` · <i>${m<60?m+' min':Math.floor(m/60)+'h'+String(m%60).padStart(2,'0')}</i>`:''}</span></div>
    <div class="kn">${tagCanal(p)}${esc(cliP(p)||'Balcão')}${p.retirada?` <span class="tag warn">Retirar ${esc(p.retirada.includes(' ')?p.retirada.replace(' ',' às '):'às '+p.retirada)}</span>`:''}</div>
    <ul>${Object.values(g).map(x=>`<li><b>${fmtQ(x.q,unX(x)).replace(' un','×')}</b> ${esc(nmX(x))}${x.de.size?` <small class="muted">(${[...x.de].map(esc).join(', ')})</small>`:''}</li>`).join('')}</ul>${p.obs?`<p class="ko">${esc(p.obs)}</p>`:''}
    <div class="row"><button class="btn s" data-cmdest="${esc(p.id)}" title="Imprimir a via da churrasqueira">Imprimir</button>${i>0?`<button class="btn s" data-pe="${esc(p.id)}" data-est="${esc(est.id)}" data-to="${PREP[i-1][0]}">Voltar</button>`:''}${st==='novo'?`<button class="btn p" data-pe="${esc(p.id)}" data-est="${esc(est.id)}" data-to="preparo">Começar</button>`:st==='preparo'?`<button class="btn p" data-pe="${esc(p.id)}" data-est="${esc(est.id)}" data-to="pronto">Pronto: passar para ${esc(estFinal()?.nome||'a cozinha')}</button>`:`<span class="muted">Entregue para ${esc(estFinal()?.nome||'a cozinha')} montar</span>`}</div></div>`};
  return hero(est.nome,`Só os itens da ${esc(est.nome)}. Quando terminar, toque em "Pronto": ${esc(estFinal()?.nome||'a cozinha')} monta e finaliza o pedido.`,`<button class="btn" id="kdsFull">Tela cheia</button>`)+`<div class="wrap kds">${avisoImp()}${avisoCozDel()}${chipsEst()}
  <div class="kcols">${[['novo','A preparar'],['preparo','Preparando'],['pronto','Pronto, passado para '+(estFinal()?.nome||'a cozinha')]].map(([k,n])=>{const l=ps.filter(p=>stE(p,est.id)===k).sort((a,b)=>(a.t||0)-(b.t||0));return `<section class="k-${k}"><h2>${n} <span class="bdg z">${l.length}</span></h2>${l.map(card).join('')||'<p class="muted">Nenhum pedido.</p>'}</section>`}).join('')}</div></div>`}
setInterval(()=>{if(view==='cozinha'&&S.on&&!dlg.open)render()},30000);

/* ================= navegação ================= */
const ICON={relatorios:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',balcao:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 8h4M7 12h10"/>',cozinha:'<path d="M6 13.9A4 4 0 017 6a5 5 0 0110 0 4 4 0 011 7.9V20H6z"/><path d="M6 17h12"/>',caixa:'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',cardapio:'<path d="M4 4h12a4 4 0 014 4v12H8a4 4 0 01-4-4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',inicio:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',vendas:'<path d="M3 4h2l2.4 11h11.2L21 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',produtos:'<path d="M4 7h16l-1.5 13h-13zM8 7a4 4 0 018 0"/>',producao:'<path d="M3 21V10l6 4V10l6 4V5h6v16z"/>',compras:'<path d="M3 7h13v10H3zM16 10h3l2 3v4h-5"/><circle cx="7" cy="18" r="1.5"/><circle cx="18" cy="18" r="1.5"/>',financeiro:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',cadastros:'<path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h4"/>',ajustes:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'};
const TABS_ALL=[['inicio','Início'],['balcao','Balcão'],['vendas','Vendas'],['cozinha','Cozinha'],['caixa','Caixa'],['produtos','Produtos'],['producao','Estoque e produção'],['compras','Compras'],['financeiro','Financeiro'],['relatorios','Relatórios'],['cardapio','Cardápio'],['cadastros','Cadastros']];
const GRUPOS={balcao:'Operação',produtos:'Estoque',financeiro:'Gestão',cadastros:'Configurar'};
let TABS=TABS_ALL;const SO_ADM=['compras','financeiro','cardapio','relatorios'];
const short={producao:'Estoque'};
function renderTabs(){TABS=TABS_ALL.filter(t=>adm()||!SO_ADM.includes(t[0]));$('#tabs').innerHTML=`<button type="button" class="tbusca" id="busca" title="Buscar (Ctrl+K)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span class="lg">Buscar…</span><span class="sm">Buscar</span></button><button type="button" class="treg" id="registrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>Registrar</span></button>`+TABS.map(([k,n])=>`${GRUPOS[k]?`<div class="tg">${GRUPOS[k]}</div>`:''}<a href="#${k}" class="${view===k?'on':''} ${['inicio','balcao','cozinha'].includes(k)?'':'so-pc'}" ${view===k?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${ICON[k]}</svg><span class="lg">${n}</span><span class="sm">${short[k]||n}</span></a>`).join('')+`<a href="#ajustes" class="tcfg ${view==='ajustes'?'on':''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg><span class="lg">Configurações</span><span class="sm">Ajustes</span></a><button type="button" class="tmenu ${['inicio','balcao','cozinha'].includes(view)?'':'on'}" id="menuTd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Menu</span></button>`;badgeEnc()}
const icM=k=>`<span class="ti"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[k]}</svg></span>`;
/* tudo o que dá para lançar, num lugar só, dizendo para onde cada coisa vai */
function openRegistrar(){const A=adm();const g=[['Venda',[['pedido','vendas','Pedido de venda','Baixa o estoque e vai para a Cozinha e o Caixa']]],['Estoque',[A&&['compra','compras','Compra de mercadoria','Entra no estoque e vai para o Financeiro'],['op','producao','Produção','Tira os insumos e soma o produto pronto'],['perda','produtos','Perda ou estrago','Tira do estoque e entra no relatório de perdas'],['contagem','cadastros','Contagem do estoque','Corrige a quantidade que está no sistema']]],['Dinheiro',[A&&['conta','financeiro','Despesa','Luz, gás, aluguel: vai para contas a pagar'],A&&['movfin','caixa','Entrada, saída ou transferência','Muda o saldo das contas']]]];
  openDlg('O que você quer registrar?',g.map(([t,l])=>[t,l.filter(Boolean)]).filter(x=>x[1].length).map(([t,l])=>`<div><div class="grp" style="margin:0 0 8px">${t}</div><div class="regs">${l.map(([a,i,n,d])=>`<button type="button" class="reg" data-reg="${a}">${icM(i)}<span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div></div>`).join(''),f=>f.addEventListener('click',e=>{const b=e.target.closest('[data-reg]');if(!b)return;dlg.close();setTimeout(()=>({pedido:()=>openPedido(),compra:()=>openCompra(),op:()=>openOP(),perda:()=>openAjuste('perda'),contagem:()=>openAjuste('contagem'),conta:()=>{filtro.ctipo='pagar';editConta()},movfin:()=>openMovFin()})[b.dataset.reg]())}))}
function openMenu(){let h='',ab=false;TABS.filter(t=>t[0]!=='inicio').forEach(([k,n])=>{if(GRUPOS[k]||!ab){h+=(ab?'</div></div>':'')+`<div><div class="grp" style="margin:0 0 8px">${GRUPOS[k]||'Geral'}</div><div class="regs m">`;ab=true}h+=`<a class="reg" href="#${k}" data-close>${icM(k)}<b>${n}</b></a>`});
  openDlg('Menu',h+`<a class="reg" href="#ajustes" data-close>${icM('ajustes')}<b>Configurações</b></a></div></div><button type="button" class="btn" id="mBusca">Buscar em tudo</button>`,f=>{badgeEnc();f.querySelector('#mBusca').addEventListener('click',()=>{dlg.close();openBusca()})})}
const telaInicial=()=>{const l=localStorage.getItem('sj-inicio');const t=l||S.inicioMap?.[S.email]||'inicio';return TABS.some(x=>x[0]===t)?t:'inicio'};
function route(){cardSujo=false;TABS=TABS_ALL.filter(t=>adm()||!SO_ADM.includes(t[0]));const h=location.hash.slice(1);view=TABS.some(t=>t[0]===h)?h:h.split('/')[0]==='ajustes'?'ajustes':!h?telaInicial():'inicio';filtro.q='';render();scrollTo(0,0)}
addEventListener('hashchange',route);

/* ================= telas ================= */
const hero=(t,p,acts='')=>`<div class="hero"><div class="wrap"><div class="hrow"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${acts?`<div class="row">${acts}</div>`:''}</div></div></div>`;
const V={inicio:vInicio,vendas:vVendas,produtos:vProdutos,producao:vProducao,compras:vCompras,financeiro:vFinanceiro,cadastros:vCadastros,caixa:vCaixa,cardapio:vCardapio,ajustes:vAjustes,cozinha:vCozinha,balcao:vBalcao,relatorios:vRelTab};
function render(){
  renderTabs();if(!S.on)return;
  const v=$('#v');if(!S.ready){v.innerHTML=hero('Carregando…','Só um instante.');return}
  const a=document.activeElement,keep=a&&a.id&&v.contains(a)?{id:a.id,s:a.selectionStart}:null;
  v.innerHTML=V[view]();
  {const h=HOW[view];const he=v.querySelector('.hero');if(h&&he)he.insertAdjacentHTML('afterend',`<div class="wrap"><details class="howto" ${localStorage.getItem('sj-how-'+view)==='1'?'open':''} data-how="${view}"><summary>Como fazer</summary><ol>${h.map(x=>`<li>${x}</li>`).join('')}</ol></details></div>`)}
  if(keep){const e=document.getElementById(keep.id);if(e){e.focus();try{e.setSelectionRange(keep.s,keep.s)}catch(_){}}}
}
const HOW={
 inicio:['No topo, as vendas de hoje. Embaixo, "Precisa de você": do mais urgente para o menos urgente, com o botão que resolve ao lado.','Para lançar qualquer coisa (venda, compra, despesa, produção, perda), toque em "Registrar" no menu.','As cores são as mesmas em todas as telas: verde é certo, amarelo é atenção, vermelho é atrasado ou problema, azul é em andamento e cinza é só informação.'],
 balcao:['Toque nos produtos para adicionar (cada toque soma 1). Use − e + no pedido para corrigir.','Escolha o tipo de venda e a forma de pagamento.','Se quiser, escolha o cliente e escreva a observação (ex.: sem cebola).','Toque em "Finalizar pedido". Ele vai para a Cozinha e baixa o estoque.'],
 vendas:['"+ Novo pedido" para lançar com cliente, entrega, desconto ou data diferente.','Pedidos online chegam no topo com bip: confira e toque em "Aceitar".','Toque num pedido para ver, imprimir as notinhas, copiar para o WhatsApp ou cancelar.'],
 cozinha:['No topo, escolha de qual estação é esta tela (Churrasqueira ou Cozinha). O aparelho lembra.','Churrasqueira: "Começar" e, ao terminar, "Pronto: passar para Cozinha".','Cozinha: monta o pedido, marca "Pronto" e, quando o cliente levar, "Entregue".','"Tela cheia" para deixar num monitor ou tablet.'],
 caixa:['Ao abrir: informe o troco da gaveta e siga o passo a passo da abertura.','Ao fechar: entregue os pedidos, toque em "Fechar caixa" e confira cada forma de pagamento. O app mostra quanto vai para cada conta.','Se sobrar ou faltar dinheiro, escreva o motivo na observação.'],
 produtos:['Comece pelo quadro "Conferir cadastros": ele mostra o que falta em cada produto.','Insumo = o que você compra; Produto acabado = o que você produz; Kit = combinação (ex.: jantinha).','Na ficha técnica, coloque o rendimento e os ingredientes: o custo é calculado sozinho.','"Preços por canal" mostra todos os produtos com o preço de retirada, do iFood e do 99Food lado a lado.'],
 producao:['Veja a "Previsão de produção" para saber quanto preparar hoje.','"Nova ordem de produção": escolha o produto, a quantidade e confira o que foi usado de verdade.','Registre perdas (o que estragou) e faça a contagem do estoque de vez em quando.'],
 compras:['A "Lista de compras" mostra o que está acabando, por fornecedor: copie e mande no WhatsApp.','Quando a mercadoria chegar, toque em "Nova compra" e siga os 3 passos: de quem comprou, o que comprou e como pagou. Os itens em falta ficam num botão, para adicionar só os que comprou.','Embaixo, ao lado de "Salvar compra", aparece o total e para onde o valor vai.','Toda compra vai para o Financeiro: a prazo entra em "A pagar"; paga na hora entra em "Pagas" e sai do saldo da conta que você escolher.'],
 financeiro:['"A pagar": despesas e compras; toque em "Pagar" para dar baixa (escolha de qual conta saiu).','"A receber": vendas a prazo e cartões, com valor bruto, tarifa e líquido.','"Contas e saldos": saldo do caixa, tesouraria, banco e maquininhas; "Receber" dá baixa nos cartões de uma vez; "+ Movimentação" para transferir.','"Para onde vai cada forma de pagamento": escolha a conta de cada uma, inclusive a instituição de cada cartão.'],
 relatorios:['Escolha o mês no topo para ver o resumo.','Abaixo, escolha um relatório detalhado e o período, e toque em "Ver relatório".','"Baixar planilha" abre no Excel ou Google Planilhas.'],
 cardapio:['Copie o link e mande para os clientes (ou use o QR code).','Use "Fechar restaurante" quando não quiser receber pedidos.','Ajuste o horário de funcionamento e o agendamento e toque em "Salvar".'],
 cadastros:['Tudo o que aparece nas listas do app é cadastrado aqui.','Em Formas de pagamento, informe a taxa, o prazo e onde o dinheiro cai.','Em Categorias, escolha a estação da cozinha de cada uma.']};
function vInicio(){
  const ps=lista(S.prod),low=ps.filter(baixo),R=resumoDia(hoje()),A=adm();
  const cs=Object.values(S.contas);const aPagar=cs.filter(c=>!c.pago&&tipoC(c)==='pagar'),aRec=cs.filter(c=>!c.pago&&tipoC(c)==='receber');
  const venc=aPagar.filter(c=>c.venc<hoje()),pHoje=aPagar.filter(c=>c.venc===hoje()),rHoje=aRec.filter(c=>c.venc<=hoje());
  const soma=a=>a.reduce((s,c)=>s+num(c.valor),0);
  const vals=lotesAlerta(),cx=cxF(hoje());
  const lim30=Date.now()-30*864e5,subiu=[];S.movs.filter(m=>m.tipo==='compra'&&(m.t||0)>=lim30).forEach(m=>Object.entries(m.ch||{}).forEach(([k,c])=>{if(c.p0>0&&c.p1>c.p0*1.1&&P(k)&&!subiu.some(x=>x.k===k))subiu.push({k,p0:c.p0,p1:c.p1,dia:m.dia})}));
  const atras=pedCozinha().filter(p=>['novo','preparo'].includes(prepDe(p))&&Date.now()-(p.t||0)>30*6e4);
  const prox7=aPagar.filter(c=>c.venc>hoje()&&c.venc<=addDias(hoje(),7));
  const vend=ps.filter(p=>num(p.venda)>0),caros=vend.filter(p=>pctCls(pct(custo(p),num(p.venda)))==='bad');
  const fig=(v,t,sub,cl='',href='')=>`<${href?`a href="${href}"`:'div'} class="fig k"><span>${t}</span><b class="${cl}">${v}</b><small>${sub}</small></${href?'a':'div'}>`;
  /* o que precisa de ação, do mais urgente para o menos urgente; o que está em zero não ocupa espaço */
  const nomes=l=>{const n=l.map(p=>esc(p.nome));return n.slice(0,3).join(', ')+(n.length>3?` e mais ${n.length-3}`:'')};
  const L=[],pl=(n,a,b)=>`${n} ${n===1?a:b}`,ordem={bad:0,warn:1,inf:2};
  const novos=encNovos().length+delNovos().length;
  if(novos)L.push(['bad','Aceitar agora',pl(novos,'pedido online esperando','pedidos online esperando'),'O cliente está aguardando a confirmação.','','<a class="btn s p" href="#vendas">Ver pedidos</a>']);
  if(atras.length)L.push(['bad','Atrasado',pl(atras.length,'pedido há mais de 30 min na cozinha','pedidos há mais de 30 min na cozinha'),atras.slice(0,4).map(p=>`#${esc(p.num)} ${esc(cliP(p)||'Balcão')}`).join(' · '),'','<a class="btn s p" href="#cozinha">Ver na Cozinha</a>']);
  if(A){const ct=(c,cor,st,sub)=>[cor,st,esc(c.desc),sub,brl(c.valor),`<button class="btn s p" data-baixa="${esc(c.id)}">${tipoC(c)==='receber'?'Receber':'Pagar'}</button>`];
    const mais=(l,cor,st,t)=>{l.slice(0,3).forEach(c=>L.push(ct(c,cor,st,`${t} ${brDia(c.venc)}`)));if(l.length>3)L.push([cor,st,`Mais ${pl(l.length-3,'conta','contas')}`,'Veja todas no Financeiro.',brl(soma(l.slice(3))),'<a class="btn s" href="#financeiro">Ver todas</a>'])};
    const pv=(x,y)=>x.venc.localeCompare(y.venc);mais([...venc].sort(pv),'bad','Vencida','Venceu em');mais(pHoje,'warn','Vence hoje','Vence em');mais([...rHoje].sort(pv),'warn','Para receber','Previsto para')}
  vals.slice(0,3).forEach(l=>{const d=diasAte(l.val);L.push([d<=0?'bad':'warn',d<0?'Validade vencida':d===0?'Vence hoje':'Usar primeiro',esc(l.p.nome),`${valTxt(l.val)} · cerca de ${fmtQ(l.s,l.p.un)}`,'',`<button class="btn s" data-act="perda" data-id="${esc(l.p.id)}">Registrar perda</button>`])});
  if(vals.length>3)L.push(['warn','Usar primeiro',`Mais ${vals.length-3} lotes vencendo`,'Veja a lista completa abaixo.','','']);
  if(low.length)L.push(['warn','Estoque baixo',pl(low.length,'item acabando','itens acabando'),nomes(low),'',A?'<a class="btn s" href="#compras">Lista de compras</a>':'<a class="btn s" href="#producao">Ver estoque</a>']);
  if(A&&subiu.length)L.push(['warn','Custo subiu',pl(subiu.length,'insumo mais caro','insumos mais caros'),subiu.slice(0,3).map(x=>`${esc(P(x.k).nome)} +${nf((x.p1/x.p0-1)*100,0)}%`).join(' · '),'','<button class="btn s" data-act="precos">Rever preços</button>']);
  if(A&&prox7.length)L.push(['inf','Próximos 7 dias',pl(prox7.length,'conta a pagar','contas a pagar'),prox7.slice(0,3).map(c=>`${esc(c.desc)} ${brDia(c.venc).slice(0,5)}`).join(' · '),brl(soma(prox7)),'<a class="btn s" href="#financeiro">Ver contas</a>']);
  L.sort((x,y)=>ordem[x[0]]-ordem[y[0]]);
  const emDia=[!novos&&'pedidos online',!atras.length&&'cozinha sem atraso',A&&!venc.length&&'nenhuma conta vencida',!low.length&&'estoque',!vals.length&&'validades'].filter(Boolean);
  const dt=(t,n,h)=>`<details class="mais"><summary>${t} <span class="bdg z">${n}</span></summary>${h}</details>`;
  return hero('Painel do dia',new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()))+`<div class="wrap">
  ${!ps.length?`<div class="empty" style="margin-top:14px">O controle está vazio. Comece pelos <a href="#cadastros">Cadastros</a> (formas de pagamento, entrega, fornecedores) e depois cadastre os <a href="#produtos">Produtos</a>.</div>`:''}
  <div class="figs f4">
    ${fig(brl(R.tot),'Vendido hoje',`${R.n} ${R.n==1?'pedido':'pedidos'}`,'','#vendas')}
    ${fig(brl(R.ticket),'Ticket médio','por pedido')}
    ${A?fig(brl(R.liq),'Líquido',`já sem ${brl(R.tx)} de taxas`):''}
    ${A?fig(brl(R.lucro),'Lucro estimado','líquido − custo dos produtos',R.lucro<0?'bad':''):''}
  </div>
  <h2>Precisa de você <span class="bdg z">${L.length}</span></h2>
  ${L.length?`<div class="fila">${L.map(([c,st,t,sub,v,bt])=>`<div class="fi ${c}">${selo(c,st)}<div class="fx"><b>${t}</b><small>${sub}</small></div>${v?`<b class="fv">${v}</b>`:''}<span class="fb">${bt}</span></div>`).join('')}</div>`:''}
  ${emDia.length?`<p class="emdia">${selo('ok','Em dia')} ${emDia.join(' · ')}</p>`:''}
  <div class="cxst ${cx?'ok':''}"><span class="ti">${ic(cx?'<path d="M20 6L9 17l-5-5"/>':'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',20)}</span><div><b>${cx?'Caixa de hoje fechado':'Caixa de hoje aberto'}</b><small>${cx?`Por ${esc(cx.porNome||cx.por||'')} · ${Math.abs(num(cx.dif))<.005?'tudo certo, bateu com as vendas':num(cx.dif)>0?'sobrou '+brl(cx.dif):'faltou '+brl(-num(cx.dif))}`:'No fim do dia, confira o dinheiro, o Pix e o cartão com o que foi vendido.'}</small></div><button class="btn s" data-caixa="${hoje()}">${cx?'Ver fechamento':'Fechar caixa'}</button></div>
  ${low.length||vals.length||(A&&(subiu.length||caros.length))?'<h2>Detalhes</h2>':''}
  ${low.length?dt('Estoque baixo',low.length,`<div class="list">${low.map(p=>`<div class="card"><div class="t"><strong>${esc(p.nome)} <span class="tag">${TIPOP[p.tipo]}</span></strong><span>${fmtQ(p.estoque,p.un)} <small class="muted">(mínimo ${fmtQ(p.min,p.un)})</small></span></div><div class="row">${p.tipo==='acabado'&&temRec(p)?`<button class="btn s" data-act="op" data-id="${esc(p.id)}">Produzir</button>`:A?`<button class="btn s" data-act="compra" data-id="${esc(p.id)}">Comprar</button>`:''}</div></div>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn" id="copyList">Copiar lista de compras</button></div>`):''}
  ${vals.length?dt('Validade',vals.length,`<div class="list">${vals.map(l=>`<div class="card"><div class="t"><strong>${esc(l.p.nome)} <span class="tag">${esc(l.lote||'sem lote')}</span></strong><span class="${valCls(l.val)}">${valTxt(l.val)} · ${brDia(l.val)}</span></div><div class="t"><small class="muted">Sobra deste lote: cerca de ${fmtQ(l.s,l.p.un)}</small><button class="btn s" data-act="perda" data-id="${esc(l.p.id)}">Registrar perda</button></div></div>`).join('')}</div>`):''}
  ${A&&subiu.length?dt('Custo subiu mais de 10%',subiu.length,`<div class="list">${subiu.map(x=>`<div class="card"><div class="t"><strong>${esc(P(x.k).nome)}</strong><span class="warn">+${nf((x.p1/x.p0-1)*100,0)}%</span></div><small class="muted">de ${brl(x.p0)} para ${brl(x.p1)} por ${esc(P(x.k).un)} · compra de ${esc(String(x.dia||'').slice(0,10))}</small></div>`).join('')}</div>`):''}
  ${caros.length&&A?dt(`Custo acima da meta de ${nf(S.cfg.cmv,0)}%`,caros.length,`<div class="list">${caros.map(cardProd).join('')}</div>`):''}
  </div>`}

/* ---- pedidos online (vindos do cardápio) ---- */
const encNovos=()=>(S.enc||[]).filter(e=>e.status==='novo');
function cardEnc(e){const ens=e.entregaNome||cadNome('entregas',e.entrega)||'',pgn=e.pagamentoNome||cadNome('pagamentos',e.pagamento)||'',tel=soTel(e.tel);
  return `<div class="card enc ${e.status}"><div class="t"><strong><span class="hr">#${esc(e.cod||'')}</span>${esc(e.nome||'Sem nome')}</strong><b>${brl(e.total)}</b></div>
  <small class="muted">${new Date(e.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ${esc(ens)} · ${esc(pgn)}${e.retirada?` · ${e.retirada==='agora'?'retirar agora':'retirar '+esc(e.retirada.includes(' ')?e.retirada.replace(' ',' às '):'hoje às '+e.retirada)}`:''}</small>
  <div style="margin:6px 0">${(e.itens||[]).map(i=>`<div class="l"><span>${nf(i.q,0)}× ${esc(i.nome||P(i.r)?.nome||'?')}</span><span class="muted">${brl(num(i.q)*num(i.p))}</span></div>`).join('')}${num(e.taxa)?`<div class="l"><span>Taxa de entrega</span><span class="muted">${brl(e.taxa)}</span></div>`:''}</div>
  ${e.end?`<small>Endereço: ${esc(e.end)}${e.loc?` · <a href="${esc(e.loc)}" target="_blank" rel="noopener">ver no mapa</a>`:''}</small>`:e.loc?`<small><a href="${esc(e.loc)}" target="_blank" rel="noopener">Localização do cliente</a></small>`:''}
  ${e.obs?`<small>Obs.: ${esc(e.obs)}</small>`:''}
  <div class="row" style="margin-top:8px">${e.status==='novo'?`<button class="btn s p" data-encok="${esc(e.id)}">Aceitar e lançar venda</button><button class="btn s x" data-encno="${esc(e.id)}">Recusar</button>`:`<span class="tag ${e.status==='aceito'?'okt':''}">${e.status==='aceito'?'Aceito':'Recusado'}</span>`}${tel?`<a class="btn s" href="https://wa.me/55${tel}" target="_blank" rel="noopener">WhatsApp ${esc(fmtTel(tel))}</a>`:''}</div></div>`}
function secEnc(){const nv=encNovos(),ult=(S.enc||[]).filter(e=>e.status!=='novo').slice(0,6);if(!nv.length&&!ult.length)return '';
  return `<h2>Pedidos online ${nv.length?`<span class="bdg">${nv.length} ${nv.length==1?'novo':'novos'}</span>`:''}</h2><p class="muted" style="margin-top:-4px">Pedidos feitos pelo cardápio digital. Aceite para virar venda e baixar o estoque.</p>
  ${nv.length?`<div class="list">${nv.map(cardEnc).join('')}</div>`:'<div class="empty">Nenhum pedido online esperando.</div>'}
  ${ult.length?`<details style="margin-top:10px"><summary class="muted">Últimos pedidos online já tratados</summary><div class="list" style="margin-top:8px">${ult.map(cardEnc).join('')}</div></details>`:''}`}
function aceitaEnc(id){const e=(S.enc||[]).find(x=>x.id===id);if(!e)return;bzTrat=id;buzina();setTimeout(()=>{if(!dlg.open){bzTrat='';buzina()}},1500);const tel=soTel(e.tel);
  let cli=tel?lista(S.cad.clientes).find(c=>soTel(c.tel)===tel):null;
  const abre=k=>openPedido({itens:e.itens,cli:k,ent:e.entrega,pg:e.pagamento,obs:[e.retirada&&e.retirada!=='agora'?'Retirada '+e.retirada:'',e.obs,e.end?'Endereço: '+e.end:'','Pedido online #'+(e.cod||'')].filter(Boolean).join(' · '),enc:e.id,ret:e.retirada&&e.retirada!=='agora'?e.retirada:''});
  if(cli||!e.nome){abre(cli?.id);return}
  const k=newId('clientes'),bt=batch();bSet(bt,'clientes/'+k,{id:k,nome:e.nome,tel:fmtTel(tel),obs:'Cadastrado por pedido online'});commit(bt,'Cliente cadastrado: '+e.nome);setTimeout(()=>abre(k),500)}
let encVistos=null;function avisaEnc(){const ids=encNovos().map(e=>e.id);if(encVistos){const nv=ids.filter(x=>!encVistos.has(x));if(nv.length){toast(nv.length==1?'Chegou um pedido online!':`Chegaram ${nv.length} pedidos online!`);}}encVistos=new Set(ids)}
function badgeEnc(){const n=encNovos().length+delNovos().length;document.querySelectorAll('#tabs a[href="#vendas"],#menuTd,#dlg .reg[href="#vendas"]').forEach(a=>{let b=a.querySelector('.bdg');if(!n){b?.remove();return}if(!b){b=document.createElement('span');b.className='bdg';a.appendChild(b)}b.textContent=n})}

/* ---- pedidos dos aplicativos (iFood e 99Food) ----
   A ponte (ponte/worker.js) grava cada pedido em delivery/{canal_id}. Quando o pedido é aceito,
   o primeiro aparelho que perceber transforma em venda, uma única vez (transação). */
const CANAL={ifood:'iFood','99food':'99Food'},CANAL_RE={ifood:/i\s*food/i,'99food':/99/};
const delDe=p=>p?.canal?(S.del||[]).find(d=>d.pedido===p.id||'del_'+d.id===p.id):null;
const delCanc=p=>delDe(p)?.status==='cancelado';
const delNovos=()=>(S.del||[]).filter(d=>d.status==='novo');
const tagCanal=p=>p.canal?`<span class="tag canal ${p.canal==='99food'?'c99':''}">${esc(CANAL[p.canal]||p.canal)} ${esc(p.canalNum||'')}</span>${p.teste?' <span class="tag warn">TESTE</span>':''} `:'';
const hm=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const chaveItem=t=>slug(String(t||'')).replace(/-/g,'_')||'x';
function prodDel(i){if(i.cod&&P(i.cod))return i.cod;const k=chaveItem(i.nome),m=S.cfg.delMapa?.[k];if(m&&P(m))return m;return lista(S.prod).find(p=>p.tipo!=='insumo'&&chaveItem(p.nome)===k)?.id||''}
const semProd=d=>{if(d.teste)return [];const ped=S.pedidos.find(p=>p.id===d.pedido);return [...new Set((ped?ped.itens:d.itens||[]).filter(i=>!(ped?P(i.r):prodDel(i))).map(i=>i.nome).filter(Boolean))]};
const obsItem=i=>[(i.ops||[]).map(o=>(o.q>1?nf(o.q,0)+'× ':'+ ')+o.nome).join(', '),i.obs].filter(Boolean).join(' · ');
const pagTxt=d=>(d.pags||[]).map(p=>[p.metodo,p.band,p.online?'(pago no app)':'(cobrar '+brl(p.valor)+')',p.troco?'troco para '+brl(p.troco)+(p.troco>p.valor?' = '+brl(p.troco-p.valor):''):''].filter(Boolean).join(' ')).join(' + ');
const entTxt=d=>d.tipo==='TAKEOUT'?'Cliente retira':d.tipo==='DINE_IN'?'Consumo no local':d.entregaPor==='MERCHANT'?'Entrega por vocês':'Entregador do '+(CANAL[d.canal]||'app');
async function ponte(acao,d,extra={}){const url=S.cfg.ponte?.url;if(!url)throw new Error('A ligação com o iFood ainda não foi configurada.');
  const r=await fetch(url+'/app',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+await auth.currentUser.getIdToken()},body:JSON.stringify({acao,canal:d?.canal,id:d?.orderId,...extra})});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.erro||'A ligação com o iFood não respondeu.');return j}

/* transforma em venda */
function pedidoDel(d){
  const itens=(d.itens||[]).map(i=>{const r=prodDel(i),o={r,nome:i.nome,q:num(i.q)||1,p:d.teste?0:num(i.p)},ob=obsItem(i);if(ob)o.obs=ob;return o});
  const re=CANAL_RE[d.canal]||/$^/,acha=(c,f)=>lista(S.cad[c]).find(f);
  const tab=acha('tabelas',x=>re.test(x.nome)),tv=acha('tiposvenda',x=>(tab&&x.tabela===tab.id)||re.test(x.nome));
  const ent=d.tipo==='TAKEOUT'?acha('entregas',x=>/retir|balc|busca/i.test(x.nome)):acha('entregas',x=>re.test(x.nome))||acha('entregas',x=>/entrega|delivery|motoboy/i.test(x.nome));
  // Pago no aplicativo: o dinheiro vem no repasse. Pago na entrega, em uma forma só: cai na forma cadastrada.
  const off=(d.pags||[]).filter(p=>!p.online),so=num(d.pago)<=0&&off.length===1?off[0].metodo:'';
  const pg=so?acha('pagamentos',x=>chaveItem(x.nome).startsWith(chaveItem(so))):acha('pagamentos',x=>re.test(x.nome))||acha('pagamentos',x=>/app de entrega/i.test(x.nome));
  const real=!d.teste,total=real?num(d.total):0,perc=so?num(pg?.taxa):num(pg?.taxa)||num(tab?.taxa),taxaPg=r2(total*perc/100),dias=pg?Math.round(num(pg.dias)):30;
  const ch={};if(real)itens.forEach(i=>i.r&&baixaVenda(i.r,i.q,ch));
  const data=isoDia(new Date(d.agendado||d.t)),pid='del_'+d.id,nome=CANAL[d.canal]||d.canal;
  const n=S.pedidos.filter(p=>p.data===data).length+1,obs=[d.agendado?'AGENDADO para '+new Date(d.agendado).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'',d.obs,num(d.cobrar)>0?'Cobrar '+brl(d.cobrar)+': '+pagTxt(d):''].filter(Boolean).join(' · ');
  const kr=total>0?'rec_'+pid:'',mid=real?'mov_'+pid:'';
  return {pid,ch,mid,kr,
    ped:{id:pid,num:n,t:num(d.t),data,hora:hm(d.agendado||d.t),cliente:'',cliNome:d.cliente?.nome||'',itens,subtotal:real?num(d.sub):0,descTipo:'R$',descValor:real?num(d.descLoja):0,desconto:real?num(d.descLoja):0,taxaEntrega:real?num(d.taxa):0,total,taxaPagamento:taxaPg,custo:real?r2(itens.reduce((a,i)=>a+i.q*custo(P(i.r)),0)):0,efeito:'normal',voltaEstoque:false,entrega:ent?.id||'',pagamento:pg?.id||'',tipoVenda:tv?.id||'',tabela:tab?.id||'',obs,status:'ok',prep:'novo',prepT:num(d.t),retirada:d.tipo==='TAKEOUT'&&d.agendado?hm(d.agendado):'',mov:mid,conta:kr,por:S.email,porNome:nome,canal:d.canal,canalNum:d.num,codColeta:d.codColeta||'',teste:!!d.teste},
    conta:kr&&{id:kr,tipo:'receber',desc:`${nome} ${d.num}${d.cliente?.nome?' · '+d.cliente.nome:''}`,cliente:'',valor:r2(total-taxaPg),bruto:total,taxa:taxaPg,pagamento:pg?.id||'',forma:pg?.nome||nome,caixa:dias<=0,venc:addDias(data,dias),pago:dias<=0,pagoEm:dias<=0?data:'',valorPago:dias<=0?r2(total-taxaPg):null,pedido:pid,criado:Date.now()},
    mov:mid&&movDoc('venda',`${nome} ${d.num}: ${itens.map(i=>nf(i.q,2)+'× '+(P(i.r)?.nome||i.nome)).join(', ')}`,ch,{id:mid,pedido:pid})}}
const delOcup=new Set();
async function umaVez(k,fn){if(delOcup.has(k))return;delOcup.add(k);try{await fn()}catch(e){console.warn('delivery',k,e)}setTimeout(()=>delOcup.delete(k),8000)}
const entraDel=d=>umaVez('e'+d.id,async()=>{const x=pedidoDel(d);
  const ok=await runTransaction(fs,async tx=>{const s=await tx.get(ref('delivery/'+d.id));if(!s.exists()||s.data().pedido||s.data().status==='cancelado')return false;
    tx.set(ref('pedidos/'+x.pid),clean(x.ped));if(x.conta)tx.set(ref('contas/'+x.kr),clean(x.conta));if(x.mov)tx.set(ref('movs/'+x.mid),clean(x.mov));bStock(tx,x.ch);tx.update(ref('delivery/'+d.id),{pedido:x.pid});return true});
  if(ok){toast(`${CANAL[d.canal]} ${d.num} entrou na cozinha.`);}});
/* cancelado no aplicativo: devolve o estoque e tira do financeiro (só acesso Total pode) */
const cancelaDel=(d,p)=>umaVez('c'+d.id,async()=>{await runTransaction(fs,async tx=>{const s=await tx.get(ref('pedidos/'+p.id));if(!s.exists()||s.data().status==='cancelado')return;const a=s.data();let ch={};
    if(a.mov){const m=await tx.get(ref('movs/'+a.mov));ch=m.exists()?m.data().ch||{}:{};tx.delete(ref('movs/'+a.mov))}
    bStock(tx,ch,-1);if(a.conta)tx.delete(ref('contas/'+a.conta));tx.update(ref('pedidos/'+p.id),{status:'cancelado',canceladoPor:CANAL[d.canal],canceladoEm:Date.now()})})});
let delT=0;function agendaDel(){clearTimeout(delT);delT=setTimeout(syncDel,400)}
function syncDel(){if(!S.on||!S.ready||!['produtos','receitas','pedidos','cfg','delivery','pagamentos','tabelas','tiposvenda','entregas'].every(k=>S.nuvem.has(k)))return;
  for(const d of S.del){const p=S.pedidos.find(x=>x.id===(d.pedido||'del_'+d.id));
    if(d.status==='cancelado'){if(p&&p.status!=='cancelado'&&adm())cancelaDel(d,p);continue}
    if(d.status!=='novo'&&!d.pedido){entraDel(d);continue}
    // andou no Gestor de Pedidos: a cozinha acompanha (sem desfazer o que foi marcado aqui depois)
    if(!p||p.status==='cancelado'||(p.prepT||0)>=(d.statusT||0))continue;const st=prepDe(p),al=d.status==='pronto'&&['novo','preparo'].includes(st)?'pronto':['saiu','concluido'].includes(d.status)&&st!=='entregue'?'entregue':'';
    if(al)umaVez('p'+d.id+al,async()=>{const bt=batch();bt.update(ref('pedidos/'+p.id),{prep:al,prepT:Date.now(),prepPor:CANAL[d.canal]});await bt.commit()})}}
setInterval(()=>{if(S.on)agendaDel()},30000);
/* busca o que possa ter se perdido no caminho */
const buscaDel=()=>{if(S.on&&S.cfg.ponte?.url&&navigator.onLine)ponte('sincronizar').catch(e=>console.warn('ponte:',e.message))};
setInterval(buscaDel,5*60000);setTimeout(buscaDel,15000);
/* a cozinha andou: avisa o aplicativo */
async function avisaCanal(pid,to){const p=S.pedidos.find(x=>x.id===pid),d=delDe(p);if(!d||!['confirmado','pronto'].includes(d.status))return;
  const acao=to==='preparo'?'preparar':to==='pronto'&&d.status==='confirmado'?'pronto':to==='entregue'&&d.tipo==='DELIVERY'&&d.entregaPor==='MERCHANT'?'saiu':'';if(!acao)return;
  try{if(acao==='saiu'&&d.status==='confirmado')await ponte('pronto',d);await ponte(acao,d)}catch(e){if(acao!=='preparar')toast(`Não avisei o ${CANAL[d.canal]}: ${e.message} Avise pelo Gestor de Pedidos.`)}}

/* telas */
const ST_DEL={novo:'Esperando aceite',confirmado:'Aceito',pronto:'Pronto',saiu:'Saiu para entrega',concluido:'Concluído',cancelado:'Cancelado'};
const TIPO_DISP={AFTER_DELIVERY:'depois da entrega',AFTER_DELIVERY_PARTIALLY:'de parte do pedido, depois da entrega',PREPARATION_TIME:'durante o preparo',DELAY:'por atraso'};
const RAZAO={HIGH_STORE_DEMAND:'Muito movimento',OPERATIONAL_ISSUES:'Problema na operação',LACK_OF_DRIVERS:'Falta de entregador',ORDER_OUT_FOR_DELIVERY:'Já saiu para entrega',DRIVER_IS_ALREADY_AT_THE_ADDRESS:'Entregador já está no endereço'};
function cardDel(d){const id=esc(d.id),b=(a,t,c='')=>`<button class="btn s ${c}" data-del="${id}" data-a="${a}">${t}</button>`,min=Math.max(0,8-Math.floor((Date.now()-num(d.t))/6e4)),falta=adm()?semProd(d):[],dp=d.disputa&&d.disputa.ate>Date.now()?d.disputa:null,ds=(d.descontos||[]).filter(x=>num(x.valor)>0);
  const tempo=dp?.alternativas?.find(x=>x.tipo==='ADDITIONAL_TIME');
  return `<div class="card enc ${d.status==='novo'?'novo':''}"><div class="t"><strong>${tagCanal({canal:d.canal,canalNum:d.num,teste:d.teste})}${esc(d.cliente?.nome||'Sem nome')}</strong><b>${brl(d.totalCliente)}</b></div>
  <small class="muted">${new Date(d.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ${esc(entTxt(d))}${d.agendado?' · <b>agendado para '+new Date(d.agendado).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</b>':''}${d.codColeta?' · código de coleta <b>'+esc(d.codColeta)+'</b>':''}${d.cliente?.localizador?' · localizador '+esc(d.cliente.localizador):''}</small>
  <div style="margin:6px 0">${(d.itens||[]).map(i=>`<div class="l"><span>${nf(i.q,2)}× ${esc(i.nome)}${obsItem(i)?`<small class="iobs">${esc(obsItem(i))}</small>`:''}</span><span class="muted">${brl(num(i.q)*num(i.p))}</span></div>`).join('')}${num(d.taxa)?`<div class="l"><span>Taxa de entrega</span><span class="muted">${brl(d.taxa)}</span></div>`:''}${ds.map(x=>`<div class="l"><span>Cupom pago ${x.quem==='MERCHANT'?'pela loja':x.quem==='IFOOD'?'pelo iFood':'por parceiro'}</span><span class="muted">− ${brl(x.valor)}</span></div>`).join('')}</div>
  <small>Pagamento: ${esc(pagTxt(d)||'—')}</small>${d.cliente?.doc?`<small>CPF/CNPJ na nota: ${esc(d.cliente.doc)}</small>`:''}${d.end&&d.entregaPor==='MERCHANT'?`<small>Endereço: ${esc(d.end)}</small>`:''}${d.obs?`<small>Obs.: ${esc(d.obs)}</small>`:''}
  ${d.alterado?'<div class="note">O pedido foi alterado no aplicativo depois de aceito. Confira os itens acima.</div>':''}${d.motivo?`<small class="bad">Motivo do cancelamento: ${esc(d.motivo)}</small>`:''}${d.erroCancel?'<small class="bad">O aplicativo não aceitou o cancelamento.</small>':''}${d.cancelando?'<small class="warn">Cancelamento pedido, esperando resposta do aplicativo.</small>':''}
  ${dp?`<div class="note del-c">O cliente pediu cancelamento ${esc(TIPO_DISP[dp.tipo]||'')}. Responda até ${hm(dp.ate)}.${dp.msg?' “'+esc(dp.msg)+'”':''}<div class="row" style="margin-top:8px">${b('daceita','Aceitar cancelamento','x')}${b('drecusa','Recusar')}${tempo?.min?.length?b('dtempo','Pedir mais tempo'):''}</div></div>`:''}
  ${falta.length?`<div class="note"><b>Sem produto ligado</b> (não baixa o estoque):${falta.map(nm=>`<label style="margin-top:6px">${esc(nm)}<select data-delmapa="${esc(nm)}">${prodOpts(x=>x.tipo==='kit'||num(x.venda)>0,'')}</select></label>`).join('')}</div>`:''}
  <div class="row" style="margin-top:8px">${d.status==='novo'?b('confirmar',`Aceitar (${min} min)`,'p')+b('cancelar','Recusar','x'):`<span class="tag ${d.status==='cancelado'?'':'okt'}">${ST_DEL[d.status]}</span>${d.status==='confirmado'?b('pronto','Avisar que está pronto'):''}${d.status==='pronto'&&d.tipo==='DELIVERY'&&d.entregaPor==='MERCHANT'?b('saiu','Saiu para entrega'):''}${['confirmado','pronto','saiu'].includes(d.status)&&!d.cancelando?b('cancelar','Cancelar','x'):''}`}</div></div>`}
function secDel(){const ds=S.del||[];if(!ds.length)return '';const urg=d=>d.status==='novo'||(d.disputa&&d.disputa.ate>Date.now())||(d.status!=='cancelado'&&adm()&&semProd(d).length),a=ds.filter(urg),o=ds.filter(d=>!urg(d)&&num(d.t)>Date.now()-864e5);if(!a.length&&!o.length)return '';
  return `<h2>iFood e 99Food ${delNovos().length?`<span class="bdg">${delNovos().length}</span>`:''}</h2><p class="muted" style="margin-top:-4px">Pedido aceito no Gestor de Pedidos entra sozinho na Cozinha e nas vendas.</p>
  ${a.length?`<div class="list">${a.map(cardDel).join('')}</div>`:''}${o.length?`<details style="margin-top:10px" ${delAberto?'open':''} id="delDet"><summary class="muted">Pedidos das últimas 24 horas (${o.length})</summary><div class="list" style="margin-top:8px">${o.map(cardDel).join('')}</div></details>`:''}`}
let delAberto=false;document.addEventListener('toggle',e=>{if(e.target.id==='delDet')delAberto=e.target.open},true);
function avisoCozDel(){const c=(S.del||[]).filter(d=>d.status==='cancelado'&&d.pedido&&Date.now()-num(d.statusT)<30*6e4),nv=delNovos().length;
  return c.map(d=>`<div class="note del-c" style="margin-top:12px">CANCELADO no ${esc(CANAL[d.canal])}: pedido ${esc(d.num)} (${esc((d.itens||[]).map(i=>nf(i.q,0)+'× '+i.nome).join(', '))}). Não preparar.</div>`).join('')+(nv?`<div class="note" style="margin-top:12px"><b>${nv} ${nv==1?'pedido de aplicativo esperando':'pedidos de aplicativo esperando'} aceite</b> no Gestor de Pedidos ou em <a href="#vendas">Vendas</a>.</div>`:'')}
let delVistos=null;function avisaDel(){const m=new Map(S.del.map(d=>[d.id,d.status]));if(delVistos)for(const d of S.del){const a=delVistos.get(d.id);if(d.status==='novo'&&a==null)toast(`Pedido novo no ${CANAL[d.canal]}: ${d.num}`);if(d.status==='cancelado'&&a&&a!=='cancelado')toast(`${CANAL[d.canal]} ${d.num} foi CANCELADO`)}delVistos=m}
async function cliqueDel(t,ds){const d=S.del.find(x=>x.id===ds.del);if(!d)return;const a=ds.a,vai=async(ac,ex,ok)=>{t.disabled=true;try{await ponte(ac,d,ex);toast(ok)}catch(e){toast(e.message)}t.disabled=false};
  if(a==='confirmar')return vai('confirmar',{},'Aceite enviado.');if(a==='pronto')return vai('pronto',{},'Aplicativo avisado.');if(a==='saiu')return vai('saiu',{},'Aplicativo avisado.');
  if(a==='daceita')return confirmBtn(t,()=>vai('disputa',{disputa:d.disputa.id,resposta:'aceitar',razao:d.disputa.razoes?.[0]},'Cancelamento aceito.'));
  if(a==='drecusa')return confirmBtn(t,()=>vai('disputa',{disputa:d.disputa.id,resposta:'recusar'},'Resposta enviada.'));
  if(a==='dtempo'){const x=d.disputa.alternativas.find(z=>z.tipo==='ADDITIONAL_TIME');return openDlg('Pedir mais tempo ao cliente',`<div class="f2"><label>Quantos minutos<select name="min">${x.min.map(m=>`<option>${m}</option>`).join('')}</select></label><label>Motivo<select name="rz">${x.razoes.map(r=>`<option value="${esc(r)}">${esc(RAZAO[r]||r)}</option>`).join('')}</select></label></div><div class="row"><button class="btn p" type="submit">Enviar</button></div>`,f=>f.addEventListener('submit',async e=>{e.preventDefault();const ex={disputa:d.disputa.id,resposta:'tempo',min:+f.min.value,razao:f.rz.value};dlg.close();await vai('disputa',ex,'Resposta enviada.')}))}
  if(a==='cancelar'){t.disabled=true;let ms;try{ms=(await ponte('motivos',d)).motivos}catch(e){toast(e.message)}t.disabled=false;if(!ms)return;if(!ms.length){toast('O aplicativo não permite mais cancelar este pedido.');return}
    openDlg(`Cancelar ${CANAL[d.canal]} ${d.num}`,`<p class="note">Muitos cancelamentos podem fechar a loja no aplicativo por um tempo.</p><label>Motivo<select name="mot" required><option value="">Escolha…</option>${ms.map(m=>`<option value="${esc(m.cod)}">${esc(m.txt)}</option>`).join('')}</select></label><div class="row"><button class="btn d" type="submit">Cancelar pedido</button></div>`,f=>f.addEventListener('submit',async e=>{e.preventDefault();if(!f.mot.value)return;const motivo=f.mot.value;dlg.close();await vai('cancelar',{motivo},'Cancelamento enviado.')}))}}
/* liga o nome do aplicativo a um produto e acerta os pedidos que já entraram sem ele */
document.addEventListener('change',e=>{const nm=e.target.dataset?.delmapa,r=e.target.value;if(!nm||!P(r))return;const bt=batch();bt.set(ref('cfg/geral'),{delMapa:{[chaveItem(nm)]:r}},{merge:true});
  for(const p of S.pedidos.filter(p=>p.canal&&p.status!=='cancelado'&&(p.itens||[]).some(i=>!i.r&&i.nome===nm))){let cst=0;const ch={},its=p.itens.map(i=>{if(i.r||i.nome!==nm)return i;if(!p.teste){baixaVenda(r,num(i.q),ch);cst+=num(i.q)*custo(P(r))}return {...i,r}});
    bStock(bt,ch);bt.update(ref('pedidos/'+p.id),{itens:clean(its),custo:r2(num(p.custo)+cst)});if(p.mov&&Object.keys(ch).length)bt.set(ref('movs/'+p.mov),{ch:Object.fromEntries(Object.entries(ch).map(([k,c])=>[k,{d:increment(r6(c.d))}]))},{merge:true})}
  commit(bt,`${nm} ligado a ${P(r).nome}.`)});
function vApps(){const u=S.cfg.ponte?.url||'';return `<div class="panel"><h3>Ligação com o iFood</h3><p class="muted">Endereço do serviço que recebe os pedidos (criado na Cloudflare).</p><label>Endereço da ponte<input id="ponteUrl" type="url" value="${esc(u)}" placeholder="https://….workers.dev"></label>
  <div class="row" style="margin-top:12px"><button class="btn p" id="ponteSalva">Salvar</button>${u?'<button class="btn" id="ponteTesta">Testar ligação</button>':''}</div><p class="help" id="ponteMsg">${ponteMsg}</p></div>
  <div class="panel"><h3>99Food</h3><p class="muted" style="margin-bottom:0">Ainda não ligado: depende da liberação do acesso pela 99Food.</p></div>
  <div class="panel"><h3>Para o financeiro sair certo</h3><ul style="margin:6px 0 0;padding-left:20px"><li>Em <a href="#cadastros">Cadastros</a> › Formas de pagamento, tenha "Pago no app de entrega (iFood etc.)" com a comissão e o prazo de repasse.</li><li>Em Tabelas de preço, tenha uma chamada "iFood", e em Tipos de venda um tipo que use essa tabela.</li></ul></div>`}
function salvaPonte(){const v=$('#ponteUrl').value.trim().replace(/\/+$/,'');if(v&&!/^https:\/\/[a-z0-9.-]+\.workers\.dev$/i.test(v)&&!__EMU__){toast('O endereço precisa começar com https:// e terminar com .workers.dev');return}const bt=batch();bt.set(ref('cfg/geral'),{ponte:{url:v}},{merge:true});$('#ponteUrl').blur();commit(bt,'Endereço salvo.')}
let ponteMsg='';
async function testaPonte(b){b.disabled=true;ponteMsg='';try{await ponte('sincronizar');ponteMsg='<span class="ok">Tudo certo: o app, a ponte e o iFood estão conversando.</span>'}catch(e){ponteMsg=`<span class="bad">${esc(e.message)}</span>`}
  b.disabled=false;const m=$('#ponteMsg');if(m)m.innerHTML=ponteMsg}

/* ---- aba Caixa ---- */
function vCaixa(){const dias=[...new Set([hoje(),...S.pedidos.filter(p=>p.status!=='cancelado').map(p=>p.data),...Object.keys(S.caixas)])].sort().reverse().slice(0,31);
  const linha=d=>{const cx=cxF(d),R=resumoDia(d);const st=cx?(Math.abs(num(cx.dif))<.005?['ok','Bateu']:[num(cx.dif)>0?'warn':'bad',num(cx.dif)>0?'Sobrou '+brl(cx.dif):'Faltou '+brl(-num(cx.dif))]):[d===hoje()?'muted':'warn',d===hoje()?'Aberto':'Não fechado'];
    return `<div class="card"><div class="t"><strong>${selo(st[0]==='muted'?'inf':st[0],st[1])}${d===hoje()?'Hoje · ':''}${brDia(d)}</strong></div><div class="t"><small class="muted">${R.n} ${R.n==1?'pedido':'pedidos'} · vendido ${brl(R.tot)}${cx?` · conferido ${brl(cx.conferido)} · por ${esc(cx.porNome||cx.por||'')}`:''}</small><button class="btn s ${cx?'':'p'}" data-caixa="${esc(d)}">${cx?'Ver / corrigir':'Fechar caixa'}</button></div></div>`};
  const pend=dias.filter(d=>d<hoje()&&!cxF(d)&&resumoDia(d).n).length;
  return hero('Caixa','No fim de cada dia, confira o dinheiro, o Pix e o cartão com o que foi vendido.',`<button class="btn p" data-caixa="${hoje()}">${cxF(hoje())?'Ver caixa de hoje':'Fechar caixa de hoje'}</button>`)+`<div class="wrap">
  ${pend?`<div class="note" style="margin-top:14px"><b>${pend} ${pend==1?'dia com vendas ainda não foi fechado':'dias com vendas ainda não foram fechados'}.</b> Toque em "Fechar caixa" no dia para conferir.</div>`:''}
  ${vCaixaHoje()}
  ${vRotina()}
  <h2>Últimos dias</h2><div class="list">${dias.map(linha).join('')}</div></div>`}
/* vendas do dia por forma de pagamento e para onde cada uma vai */
function vendasForma(dia){const m={};vendasDia(dia).forEach(p=>{const k=p.pagamento||'_',o=m[k]??={id:k,n:0,v:0,tx:0};o.n++;o.v+=num(p.total);o.tx+=num(p.taxaPagamento)});
  return Object.values(m).map(o=>{const fp=S.cad.pagamentos[o.id];return {...o,fp,nome:o.id==='_'?'Sem forma de pagamento':fp?.nome||'(forma apagada)',conta:o.id==='_'?null:S.cad.contasfin[destFp(fp)],dias:Math.round(num(fp?.dias))}}).sort((a,b)=>b.v-a.v)}
function vCaixaHoje(){const L=vendasForma(hoje()),cx=cxF(hoje()),t=k=>L.reduce((a,o)=>a+o[k],0);
  return `<div class="panel" style="margin-top:14px"><h3 style="margin-top:0">Vendas de hoje no caixa</h3><p class="help" style="margin:2px 0 6px">${cx?'O caixa de hoje já foi fechado.':'Cada pedido entra aqui na hora. Ao fechar o caixa, cada valor vai para a conta indicada.'}</p>
  ${L.map(o=>`<div class="rs"><div><b>${esc(o.nome)}</b><small>${o.n} ${o.n==1?'pedido':'pedidos'} · ${o.conta?`vai para <b>${esc(o.conta.nome)}</b>${o.dias>0&&!ehDinheiro(o.id)?` (cai em ${o.dias} ${o.dias==1?'dia':'dias'})`:''}`:'sem conta de destino'}${adm()&&o.tx?` · tarifa ${brl(o.tx)} · líquido ${brl(o.v-o.tx)}`:''}</small></div><b>${brl(o.v)}</b></div>`).join('')||'<p class="muted" style="margin:0">Nenhuma venda hoje ainda.</p>'}
  ${L.length?`<div class="rs" style="border:0"><div><b>Total</b></div><b>${brl(t('v'))}</b></div>`:''}</div>`}
function vRotina(){const d=hoje(),cxA=S.caixas[d]||{},cx=cxF(d),movsH=S.movs.filter(m=>String(m.dia||'').slice(0,10)===d||(m.t&&isoDia(new Date(m.t))===d));
  const cont=movsH.some(m=>m.tipo==='contagem'),prod=movsH.some(m=>m.tipo==='producao'),ab=(S.cfg.card||{}).aberto!==false,pend=pedCozinha().filter(p=>p.data===d&&['novo','preparo','pronto'].includes(prepDe(p))).length,R=resumoDia(d);
  const st=(ok,t,sub,btn)=>`<div class="rs ${ok?'ok':''}"><span class="rck">${ok?'✓':''}</span><div><b>${t}</b><small>${sub}</small></div>${btn||''}</div>`;
  return `<div class="two" style="margin-top:14px"><div class="panel"><h3 style="margin-top:0">Abertura do dia</h3>
  ${st(cxA.fundo!=null,'1. Troco na gaveta',cxA.fundo!=null?`${brl(cxA.fundo)} informado${cxA.abertoNome?' por '+esc(cxA.abertoNome):''}`:'Conte o dinheiro que fica na gaveta para começar.',`<button class="btn s ${cxA.fundo!=null?'':'p'}" id="rTroco">${cxA.fundo!=null?'Corrigir':'Informar'}</button>`)}
  ${st(cont,'2. Conferir o estoque','Faça a contagem dos principais itens.','<button class="btn s" data-act="contagem">Contar</button>')}
  ${st(prod,'3. Produzir o previsto','Veja a previsão de produção e lance as ordens.','<a class="btn s" href="#producao">Ver previsão</a>')}
  ${st(ab,'4. Abrir para pedidos online',ab?'O cardápio está recebendo pedidos.':'O cardápio está fechado para pedidos.',adm()?`<button class="btn s" id="lojaTg">${ab?'Fechar':'Abrir'}</button>`:'')}</div>
  <div class="panel"><h3 style="margin-top:0">Fechamento do dia</h3>
  ${st(!pend,'1. Entregar os pedidos',pend?`${pend} ${pend==1?'pedido ainda aberto':'pedidos ainda abertos'} na cozinha.`:'Nenhum pedido pendente na cozinha.','<a class="btn s" href="#cozinha">Cozinha</a>')}
  ${st(!!cx,'2. Fechar o caixa',cx?(Math.abs(num(cx.dif))<.005?'Bateu certinho.':num(cx.dif)>0?'Sobrou '+brl(cx.dif):'Faltou '+brl(-num(cx.dif))):'Confira dinheiro, Pix e cartões.',`<button class="btn s ${cx?'':'p'}" data-caixa="${d}">${cx?'Ver':'Fechar caixa'}</button>`)}
  ${st(false,'3. Perdas do dia','Registre o que estragou ou sobrou e não dá para vender.','<button class="btn s" data-act="perda">Registrar</button>')}
  ${st(!ab,'4. Fechar para pedidos online',ab?'O cardápio ainda está recebendo pedidos.':'Cardápio fechado.',adm()?`<button class="btn s" id="lojaTg">${ab?'Fechar':'Abrir'}</button>`:'')}
  <p class="help" style="margin:10px 0 0">Hoje: ${R.n} ${R.n==1?'pedido':'pedidos'} · ${brl(R.tot)} vendido · ticket médio ${brl(R.ticket)}</p></div></div>`}
function openTroco(){const d=hoje(),cx=S.caixas[d]||{};openDlg('Troco do início do dia',`<label>Dinheiro na gaveta ao abrir (R$) *<input name="v" inputmode="decimal" required value="${cx.fundo!=null?nf(cx.fundo):''}" placeholder="0,00"></label><div class="row"><button class="btn p" type="submit">Salvar</button></div>`,f=>{f.v.focus();f.addEventListener('submit',e=>{e.preventDefault();if(!f.v.value.trim()){f.v.focus();toast('Informe o valor.');return}const bt=batch();bt.set(ref('caixas/'+d),{id:d,dia:d,fundo:r2(num(f.v.value)),abertoPor:S.email,abertoNome:S.nome||S.email,abertoT:Date.now()},{merge:true});commit(bt,'Troco do dia: '+brl(num(f.v.value)));dlg.close()})})}

/* ---- fechamento de caixa ---- */
/* pagamentos do dia lançados como saída da gaveta */
const saiuGaveta=dia=>{const g=contaTipo('caixa')?.id;return g?r2((S.ext||[]).filter(x=>x.conta===g&&x.tipo==='sai'&&x.data===dia).reduce((a,x)=>a+num(x.valor),0)):0};
/* quanto entra na conta no fechamento: dinheiro sem o troco; o resto sem a taxa */
const valCx=(id,l,fundo)=>ehDinheiro(id)?r2(l.contado-fundo):r2(l.contado*(1-num(S.cad.pagamentos[id]?.taxa)/100));
function openCaixa(dia){const cx=S.caixas[dia]||{},sg=saiuGaveta(dia),ps=vendasDia(dia);const esp={};ps.forEach(p=>{const k=p.pagamento||'_';esp[k]=(esp[k]||0)+num(p.total)});
  const ids=[...new Set([...lista(S.cad.pagamentos).filter(x=>ehDinheiro(x.id)).map(x=>x.id),...Object.keys(esp)])];
  const nome=id=>id==='_'?'Sem forma de pagamento':cadNome('pagamentos',id)||'(forma apagada)';
  const vv=v=>v==null||v===''?'':String(+(+v).toFixed(2)).replace('.',',');
  openDlg(`Fechamento de caixa · ${brDia(dia)}`,`<p class="help" style="margin-top:0">Confira cada forma de pagamento com o que entrou de verdade: conte o dinheiro da gaveta e veja o extrato do Pix e o relatório da maquininha. O app compara com as vendas do dia (${ps.length} ${ps.length==1?'pedido':'pedidos'}).</p>
  <div class="f2"><label>Troco do início do dia (R$)<input name="fundo" inputmode="decimal" value="${vv(cx.fundo)}" placeholder="0"><small>Dinheiro que já estava na gaveta.</small></label><label>Tirado da gaveta (R$)<input name="ret" inputmode="decimal" value="${vv(cx.t?cx.ret:cx.ret||sg||'')}" placeholder="0"><small>${sg?`Já lançado no Financeiro saindo da gaveta: <b>${brl(sg)}</b>.`:'Ex.: pagou o gás com dinheiro do caixa.'}</small></label></div>
  <div class="opins">${ids.map(id=>`<div class="opi"><span><b>${esc(nome(id))}</b><small data-esp="${esc(id)}"></small></span><label>Conferido (R$)<input data-cont="${esc(id)}" inputmode="decimal" required value="${vv(cx.linhas?.[id]?.contado)}" placeholder="0,00"></label><small class="dif" data-cdif="${esc(id)}"></small><small class="muted" data-dest="${esc(id)}"></small></div>`).join('')||'<p class="muted">Nenhuma venda neste dia e nenhuma forma "Dinheiro" cadastrada.</p>'}</div>
  <div class="sum" id="cxs"></div><div class="grp" style="margin:0">Ao fechar, vai para</div><div class="sum" id="cxd"></div><label>Observação (opcional)<input name="obs" value="${esc(cx.obs||'')}" placeholder="Ex.: cliente pagou 2 reais a menos"></label>
  <div class="row"><button class="btn p" type="submit">${cx.t?'Salvar de novo':'Fechar caixa'}</button></div>${cx.t?`<p class="help">Fechado por ${esc(cx.porNome||cx.por||'')} em ${new Date(cx.t).toLocaleString('pt-BR')}.</p>`:''}`,f=>{
    const calc=()=>{const fundo=num(f.fundo.value),ret=num(f.ret.value);const L={};let te=0,tc=0;
      ids.forEach(id=>{const v=esp[id]||0,e=ehDinheiro(id)?fundo+v-ret:v,el=f.querySelector(`[data-cont="${id}"]`),c=num(el.value),d=c-e;L[id]={nome:nome(id),vendas:r2(v),esperado:r2(e),contado:r2(c)};te+=e;tc+=c;
        f.querySelector(`[data-esp="${id}"]`).textContent=ehDinheiro(id)?`Esperado na gaveta: ${brl(e)} (troco ${brl(fundo)} + vendas ${brl(v)} − tirado ${brl(ret)})`:`Vendido: ${brl(v)}`;
        {const fp=S.cad.pagamentos[id],cf=id==='_'?null:S.cad.contasfin[destFp(fp)],dd=Math.round(num(fp?.dias));f.querySelector(`[data-dest="${id}"]`).textContent=!cf?(id==='_'?'Não vai para nenhuma conta agora: cadastre a forma de pagamento.':''):ehDinheiro(id)?`→ Vai para ${cf.nome} (o troco fica na gaveta)`:dd>0?`→ Fica a receber; ${cf.nome} deposita em ${dd} ${dd==1?'dia':'dias'} (já sem a taxa)`:`→ Vai para ${cf.nome}${num(fp?.taxa)?' (já sem a taxa)':''}`}
        f.querySelector(`[data-cdif="${id}"]`).innerHTML=el.value.trim()===''?'<span class="muted">Preencha o valor conferido</span>':Math.abs(d)<.005?'<span class="ok">Bateu certinho</span>':`<span class="bad">${d>0?'Sobrou '+brl(d):'Faltou '+brl(-d)}</span>`});
      const vai={};ids.forEach(id=>{const fp=S.cad.pagamentos[id],k=id==='_'?'':destFp(fp);if(!k)return;const o=vai[k]??={ag:0,rec:0};if(!ehDinheiro(id)&&num(fp?.dias)>=.5)o.rec+=L[id].contado*(1-num(fp?.taxa)/100);else o.ag+=valCx(id,L[id],fundo)});
      $('#cxd').innerHTML=Object.entries(vai).filter(([,o])=>Math.abs(o.ag)>=.005||o.rec>=.005).map(([k,o])=>{const n=esc(S.cad.contasfin[k].nome);return (Math.abs(o.ag)>=.005?`<div class="l"><span>${n} <small class="muted">agora</small></span><b>${brl(o.ag)}</b></div>`:'')+(o.rec>=.005?`<div class="l"><span>${n} <small class="muted">a receber, já sem a taxa</small></span><b>${brl(o.rec)}</b></div>`:'')}).join('')||'<span class="muted">Preencha os valores conferidos.</span>';
      const dif=tc-te;$('#cxs').innerHTML=`<div class="l"><span>Esperado</span><b>${brl(te)}</b></div><div class="l"><span>Conferido</span><b>${brl(tc)}</b></div><div class="l big"><span>${Math.abs(dif)<.005?'Diferença':dif>0?'Sobrou':'Faltou'}</span><span class="${Math.abs(dif)<.005?'ok':'bad'}">${brl(Math.abs(dif))}</span></div>`;return {fundo,ret,L,te,tc,dif}};
    calc();f.addEventListener('input',calc);
    f.addEventListener('submit',e=>{e.preventDefault();const c=calc();const bt=batch();bSet(bt,'caixas/'+dia,{id:dia,dia,fundo:r2(c.fundo),ret:r2(c.ret),linhas:c.L,esperado:r2(c.te),conferido:r2(c.tc),dif:r2(c.dif),pedidos:ps.length,obs:f.obs.value.trim(),por:S.email,porNome:S.nome||S.email,t:Date.now()});
      /* o que foi tirado da gaveta veio das vendas: entra no Caixa diário e compensa as despesas pagas por ele */
      const gav=contaTipo('caixa')?.id;if(gav&&(c.ret>0||num(cx.ret)>0))bSet(bt,`extrato/cx_${dia}_ret`,{id:`cx_${dia}_ret`,conta:gav,tipo:'ent',valor:r2(c.ret),data:dia,desc:`Vendas em dinheiro usadas antes do fechamento ${brDia(dia)}`,origem:'caixa',ref:dia,t:Date.now(),por:S.email,porNome:S.nome||S.email});
      if(S.cad.contasfin&&lista(S.cad.contasfin).length)Object.entries(c.L).forEach(([id,l])=>{const fp=S.cad.pagamentos[id],dd=Math.round(num(fp?.dias)),cf=id==='_'?'':destFp(fp);
        if(!cf||(!ehDinheiro(id)&&dd>0)){if((S.ext||[]).some(x=>x.id===`cx_${dia}_${id}`))bt.delete(ref(`extrato/cx_${dia}_${id}`));return}
        const v=valCx(id,l,c.fundo);bSet(bt,`extrato/cx_${dia}_${id}`,{id:`cx_${dia}_${id}`,conta:cf,tipo:v<0?'sai':'ent',valor:Math.abs(v),data:dia,desc:`Fechamento do caixa ${brDia(dia)} · ${l.nome}`,origem:'caixa',ref:dia,t:Date.now(),por:S.email,porNome:S.nome||S.email})});commit(bt,Math.abs(c.dif)<.005?'Caixa fechado. Tudo certo!':`Caixa fechado. ${c.dif>0?'Sobrou':'Faltou'} ${brl(Math.abs(c.dif))}.`);dlg.close()})})}

/* ---- produtos ---- */
function cardProd(p){const c=custo(p),v=num(p.venda),pc=pct(c,v);const m=num(p.min),e=num(p.estoque);
  return `<button class="card" data-prod="${esc(p.id)}"><div class="t"><strong>${S.fotos[p.id]?`<img class="thumb" src="${S.fotos[p.id].img}" alt="">`:''}${esc(p.nome)} <span class="tag">${TIPOP[p.tipo]}</span>${p.est?' <span class="tag est">estimativa</span>':''}</strong>${v?`<span>${brl(v)}${Object.keys(p.precos||{}).filter(k=>S.cad.tabelas?.[k]).map(k=>`<small class="muted" style="display:block;text-align:right">${esc(S.cad.tabelas[k].nome)}: ${brl(p.precos[k])}</small>`).join('')}</span>`:''}</div>
  ${adm()?`<div class="t"><span>Custo: <b>${brl(c)}</b>${p.tipo==='insumo'?` / ${esc(p.un)}`:''}</span>${v?`<span class="${pctCls(pc)}">custo = ${nf(pc,0)}% do preço</span>`:''}</div>`:''}
  ${p.tipo!=='kit'?`<div class="t"><span class="${baixo(p)?'bad':''}">Estoque: ${fmtQ(e,p.un)}${(()=>{const v=proxVal(p.id);return v?` <small class="${valCls(v)}">· ${valTxt(v)}</small>`:''})()}</span><small class="muted">mínimo ${fmtQ(m,p.un)}</small></div><div class="bar"><i class="${baixo(p)?'low':''}" style="width:${m>0?Math.max(0,Math.min(100,e/(m*2)*100)):100}%"></i></div>`:`<small class="muted">${(S.rec[p.id]?.itens||[]).length} itens no kit</small>`}</button>`}
function listaProd(){const t=filtro.q.trim().toLowerCase();const ps=lista(S.prod).filter(p=>(!filtro.tipo||p.tipo===filtro.tipo)&&(!t||p.nome.toLowerCase().includes(t)));
  if(!ps.length)return `<div class="empty">${t?'Nada encontrado.':'Nenhum produto ainda.'}</div>`;
  const g={};ps.forEach(p=>(g[TIPOP[p.tipo]+' · '+(p.cat||'Outros')]??=[]).push(p));
  const ord=k=>['Kit','Produto acabado','Insumo'].indexOf(k.split(' · ')[0]);
  return Object.keys(g).sort((a,b)=>ord(a)-ord(b)||a.localeCompare(b,'pt-BR')).map(k=>`<div class="grp">${esc(k)}</div><div class="list">${g[k].map(cardProd).join('')}</div>`).join('')}
let chkSt='';
const CHK=[['venda','Sem preço de venda',p=>p.tipo!=='insumo'&&!num(p.venda)&&p.cardapio!==false&&!ehParte(p)],['ficha','Sem ficha técnica',p=>p.tipo!=='insumo'&&!temRec(p)&&!num(p.custo)],['min','Sem estoque mínimo',p=>p.tipo!=='kit'&&!num(p.min)],['foto','Sem foto (cardápio)',p=>p.tipo!=='insumo'&&num(p.venda)>0&&p.cardapio!==false&&!S.fotos[p.id]],['cat','Sem categoria',p=>!p.cat],['est','Sem estação da cozinha',p=>p.tipo==='acabado'&&num(p.venda)>0&&ESTS().length&&!estDe(p)&&!/bebid|refri|cervej|suco|agua|água/i.test((p.cat||'')+' '+p.nome)],['estim','Custo marcado como estimativa',p=>!!p.est]];
function vConferir(){if(!adm())return '';const ps=lista(S.prod);const cs=CHK.map(([k,n,f])=>[k,n,ps.filter(f)]).filter(x=>x[2].length);const tot=new Set(cs.flatMap(x=>x[2].map(p=>p.id))).size;
  if(!cs.length)return `<div class="note okn" style="margin-top:12px">✓ Todos os produtos estão completos.</div>`;
  const sel=cs.find(x=>x[0]===chkSt);
  return `<div class="panel" style="margin-top:12px"><h3 style="margin-top:0">Conferir cadastros <span class="bdg z">${tot}</span></h3><p class="muted" style="margin-top:-4px">${tot} ${tot==1?'produto precisa':'produtos precisam'} de atenção. Toque num item para ver quais e completar um por um.</p>
  <div class="chips">${cs.map(([k,n,l])=>`<button class="chip ${chkSt===k?'on':''}" data-chk="${k}">${n} (${l.length})</button>`).join('')}</div>
  ${sel?`<div class="list" style="margin-top:10px">${sel[2].map(p=>`<button class="card" data-prod="${esc(p.id)}"><div class="t"><strong>${esc(p.nome)} <span class="tag">${TIPOP[p.tipo]}</span></strong><span class="muted">Completar →</span></div></button>`).join('')}</div>`:''}</div>`}
function vProdutos(){return hero('Produtos','Insumos (o que você compra), produtos acabados (o que você produz) e kits (combinações, como a jantinha).',adm()?`<div class="row"><button class="btn" data-act="precos">Preços por canal</button><button class="btn p" data-act="prodnovo">+ Novo produto</button></div>`:'')+`<div class="wrap">
  ${vConferir()}<div class="seg sm4" style="margin-top:14px">${[['','Todos'],['insumo','Insumos'],['acabado','Acabados'],['kit','Kits']].map(([k,n])=>`<button data-ftipo="${k}" class="${filtro.tipo===k?'on':''}">${n}</button>`).join('')}</div>
  <input id="q" class="search" type="search" placeholder="Buscar produto" aria-label="Buscar produto" value="${esc(filtro.q)}"><div id="lst">${listaProd()}</div></div>`}

/* ---- vendas ---- */
function vVendas(){const d=filtro.dia;const ps=S.pedidos.filter(p=>p.data===d).sort((a,b)=>String(b.hora||'').localeCompare(String(a.hora||''))||(b.t||0)-(a.t||0));const ok=ps.filter(p=>p.status!=='cancelado');
  const tot=ok.reduce((s,p)=>s+num(p.total),0),desc=ok.reduce((s,p)=>s+num(p.desconto),0);
  const por=(k,c)=>{const m={};ok.forEach(p=>{const n=cadNome(c,p[k])||'Não informado';m[n]=(m[n]||0)+num(p.total)});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
  const bars=arr=>arr.length?arr.map(([n,v])=>`<div class="hb"><span>${esc(n)}</span><div class="bar"><i style="width:${tot?v/tot*100:0}%"></i></div><b>${brl(v)}</b></div>`).join(''):'<p class="muted">Sem vendas.</p>';
  return hero('Vendas','Pedidos de venda com cliente, entrega, pagamento e desconto. Ao salvar, o estoque é atualizado.',`<button type="button" class="btn" data-avalia>Imprimir avaliação</button><button class="btn p" data-act="pedido">+ Novo pedido</button>`)+`<div class="wrap">
  ${secDel()}
  ${secEnc()}
  <div class="row"><label style="flex:0 1 220px">Dia<input type="date" id="diaV" value="${esc(d)}"></label></div>
  <div class="figs"><div class="fig"><b>${brl(tot)}</b><span>faturamento</span></div>${(()=>{const R=resumoDia(d);return `<div class="fig"><b>${R.n}</b><span>${R.n==1?'pedido':'pedidos'} de venda</span></div><div class="fig"><b>${brl(R.ticket)}</b><span>ticket médio</span></div>`})()}<div class="fig"><b>${brl(desc)}</b><span>descontos dados</span></div>${adm()?(()=>{const R=resumoDia(d);return `<div class="fig"><b>${brl(R.tx)}</b><span>taxas da maquininha</span></div><div class="fig"><b>${brl(R.liq)}</b><span>líquido (sem as taxas)</span></div><div class="fig"><b class="${R.lucro<0?'bad':R.n?'ok':''}">${brl(R.lucro)}</b><span>lucro estimado (− custo dos produtos)</span></div>`})():''}</div>
  ${(()=>{const cx=cxF(d);return `<div class="cxst ${cx?'ok':''}"><span class="ti">${ic(cx?'<path d="M20 6L9 17l-5-5"/>':'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',20)}</span><div><b>${cx?'Caixa fechado':'Caixa aberto'}</b><small>${cx?`Esperado ${brl(cx.esperado)} · conferido ${brl(cx.conferido)} · ${Math.abs(num(cx.dif))<.005?'bateu':num(cx.dif)>0?'sobrou '+brl(cx.dif):'faltou '+brl(-num(cx.dif))}`:'Confira o dinheiro, o Pix e o cartão com as vendas deste dia.'}</small></div><button class="btn ${cx?'':'p'} s" data-caixa="${esc(d)}">${cx?'Ver fechamento':'Fechar caixa'}</button></div>`})()}
  ${ok.length?`<div class="two"><div><h2>Por forma de pagamento</h2>${bars(por('pagamento','pagamentos'))}</div><div><h2>Por tipo de venda</h2>${bars(por('tipoVenda','tiposvenda'))}</div></div>`:''}
  <h2>Pedidos do dia</h2>
  ${ps.length?`<div class="list">${ps.map(p=>`<button class="card" data-ped="${esc(p.id)}"><div class="t"><strong><span class="hr">${esc(p.hora||'--:--')}</span> Pedido ${esc(p.num)} · ${tagCanal(p)}${esc(cliP(p)||'Sem cliente')}</strong><span class="${p.status==='cancelado'||num(p.total)<0?'bad':''}">${efeitoP(p)!=='normal'?`<span class="tag">${efeitoP(p)==='brinde'?'Brinde':'Devolução'}</span> `:''}${p.status==='cancelado'?'Cancelado':brl(p.total)}</span></div><small class="muted">${esc((p.itens||[]).map(i=>nf(i.q,2)+'× '+(P(i.r)?.nome||i.nome||'?')).join(', '))}</small><small class="muted">${esc([cadNome('entregas',p.entrega),cadNome('pagamentos',p.pagamento),cadNome('tiposvenda',p.tipoVenda)].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>`:'<div class="empty">Nenhum pedido neste dia.</div>'}
  </div>`}

/* ---- estoque e produção ---- */
const TIPOM={compra:'Compra',venda:'Venda',producao:'Produção',perda:'Perda',contagem:'Contagem',cancel:'Cancelamento'};
function cardOP(m,grande){const ch=m.ch||{};const sai=Object.entries(ch).filter(([,c])=>c.d<0),ent=Object.entries(ch).filter(([,c])=>c.d>0);
  const cu=k=>m.cu&&m.cu[k]!=null?num(m.cu[k]):custo(P(k));const qEnt=ent.reduce((a,[,c])=>a+c.d,0);
  const vd=k=>{if(!m.prev||m.prev[k]==null)return '';const d=Math.abs((ch[k]?.d)||0)-num(m.prev[k]);if(Math.abs(d)<1e-9)return '';return `<small class="${d>0?'bad':'ok'}"> (${d>0?'+':'−'}${fmtQ(Math.abs(d),P(k)?.un||'')} vs ficha)</small>`};
  const linha=([k,c],sg)=>`<div class="l"><span>${esc(P(k)?.nome||'(produto apagado)')}${adm()&&sg<0?`<small class="muted"> · ${brl(cu(k)*Math.abs(c.d))}</small>`:''}</span><b class="${sg<0?'':'ok'}">${sg<0?'−':'+'} ${fmtQ(Math.abs(c.d),P(k)?.un||'')}${sg<0?vd(k):''}</b></div>`;
  return `<div class="card op ${grande?'big':''}"><div class="t"><strong>${m.opNum?`OP nº ${m.opNum} · `:''}${esc(ent.map(([k])=>P(k)?.nome||'').join(', ')||'Produção')}</strong>${adm()&&!grande?`<button class="btn s x" data-undo="${esc(m.id)}">Desfazer</button>`:''}</div>
  <small class="muted">${esc(m.dia)}${m.porNome?' · por '+esc(m.porNome):''}${m.obs?' · '+esc(m.obs):''}</small>
  <div class="opcols"><div><div class="opt">Saiu do estoque</div>${sai.map(x=>linha(x,-1)).join('')||'<p class="help">Nada</p>'}</div><div><div class="opt">Entrou no estoque</div>${ent.map(x=>linha(x,1)).join('')}${adm()&&m.custo?`<div class="l" style="margin-top:6px"><span>Custo total da produção</span><b>${brl(m.custo)}</b></div><div class="l"><span>Custo unitário</span><b>${brl(qEnt?m.custo/qEnt:0)} / ${esc(P(ent[0]?.[0])?.un||'un')}</b></div>${m.custoFicha!=null&&Math.abs(m.custoFicha-m.custo)>.005?`<div class="l"><span>Pela ficha seria</span><b class="${m.custo>m.custoFicha?'bad':'ok'}">${brl(qEnt?m.custoFicha/qEnt:0)} / ${esc(P(ent[0]?.[0])?.un||'un')}</b></div>`:''}`:''}</div></div></div>`}
let prevDia=0;
function previsao(k){const alvo=addDias(hoje(),k),dw=new Date(alvo+'T12:00:00').getDay(),datas=[];for(let w=1;w<=4;w++)datas.push(addDias(alvo,-7*w));
  const comVenda=datas.filter(d=>S.pedidos.some(p=>p.data===d&&p.status!=='cancelado'));const ch={};
  S.pedidos.filter(p=>comVenda.includes(p.data)&&p.status!=='cancelado'&&efeitoP(p)!=='devolucao').forEach(p=>(p.itens||[]).forEach(i=>baixaVenda(i.r,num(i.q),ch)));
  const n=Math.max(1,comVenda.length);return {dw,n:comVenda.length,its:Object.entries(ch).map(([id,c])=>({p:P(id),m:-c.d/n})).filter(x=>x.p&&x.p.tipo==='acabado'&&x.m>0).sort((a,b)=>b.m-a.m)}}
function vPrevisao(){const R=previsao(prevDia),dn=['domingo','segunda','terça','quarta','quinta','sexta','sábado'][R.dw];
  return `<h2>Previsão de produção <span class="tag est">estimativa</span></h2><div class="seg" style="max-width:360px"><button data-prevd="0" class="${prevDia===0?'on':''}">Hoje</button><button data-prevd="1" class="${prevDia===1?'on':''}">Amanhã</button></div>
  <p class="muted">Média vendida nas últimas ${R.n||4} ${dn}s${R.n?'':' (ainda sem vendas nesses dias)'}, com 10% de folga, menos o que já tem no estoque.</p>
  ${R.its.length?`<div class="tbl"><table><thead><tr><th>Produto</th><th>Vende em média</th><th>Em estoque</th><th>Sugestão: produzir</th><th></th></tr></thead><tbody>${R.its.map(x=>{const sg=Math.max(0,Math.ceil(x.m*1.1)-num(x.p.estoque));return `<tr><td>${esc(x.p.nome)}</td><td>${fmtQ(x.m,x.p.un)}</td><td>${fmtQ(x.p.estoque,x.p.un)}</td><td><b>${sg?fmtQ(sg,x.p.un):'Já tem o suficiente'}</b></td><td>${sg&&temRec(x.p)?`<button class="btn s p" data-act="op" data-id="${esc(x.p.id)}">Produzir</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Ainda não há vendas suficientes nesses dias para prever. Com algumas semanas de vendas lançadas, a sugestão aparece aqui.</div>'}`}
function vProducao(){const ops=S.movs.filter(m=>m.tipo==='producao'),outros=S.movs.filter(m=>m.tipo!=='producao');
  return hero('Estoque e produção','Produza (ordem de produção), registre perdas e faça a contagem do estoque.')+`<div class="wrap">
  <div class="seg"><button data-act="op">Nova ordem de produção</button><button data-act="perda">Perda ou estrago</button><button data-act="contagem">Contagem do estoque</button></div>
  ${vPrevisao()}
  <h2>Ordens de produção</h2>
  ${ops.length?`<div class="list">${ops.slice(0,30).map(m=>cardOP(m)).join('')}</div>`:'<div class="empty">Nenhuma produção registrada ainda.</div>'}
  <h2>Outros movimentos de estoque</h2>
  ${outros.length?`<div>${outros.map(m=>`<div class="mov"><div><b>${TIPOM[m.tipo]||''}</b> · ${esc(m.desc)}<br><small>${esc(m.dia)}${m.porNome?' · por '+esc(m.porNome):''}${m.obs?' · '+esc(m.obs):''}</small></div>${adm()&&['perda','contagem'].includes(m.tipo)?`<button class="btn s x" data-undo="${esc(m.id)}">Desfazer</button>`:''}</div>`).join('')}</div>`:'<div class="empty">Nenhum movimento ainda.</div>'}
  </div>`}

/* ---- compras ---- */
function listaCompras(){const ult={};[...S.compras].sort((a,b)=>(b.t||0)-(a.t||0)).forEach(c=>(c.itens||[]).forEach(i=>{if(!ult[i.r])ult[i.r]=c.fornecedor}));
  const its=lista(S.prod).filter(p=>p.tipo!=='kit'&&!temRec(p)&&baixo(p)).map(p=>({p,q:Math.max(num(p.min)*2-num(p.estoque),num(p.min)-num(p.estoque),0),f:ult[p.id]||''}));
  const g={};its.forEach(x=>(g[x.f]=g[x.f]||[]).push(x));return g}
const txtLista=(f,arr)=>`Lista de compras – Santa Jantinha (${brDia(hoje())})${f?'\nFornecedor: '+(cadNome('fornecedores',f)||''):''}\n`+arr.map(x=>`- ${x.p.nome}: ${fmtQ(x.q,x.p.un)}`).join('\n');
function vListaCompras(){const g=listaCompras(),ks=Object.keys(g).sort((a,b)=>!a?1:!b?-1:(cadNome('fornecedores',a)||'').localeCompare(cadNome('fornecedores',b)||''));
  return `<h2>Lista de compras automática</h2><p class="muted" style="margin-top:-4px">Itens no estoque mínimo ou abaixo, separados pelo fornecedor da última compra. A quantidade sugerida (estimativa) leva o estoque até o dobro do mínimo.</p>
  ${ks.length?`<div class="list">${ks.map(f=>`<div class="card"><div class="t"><strong>${esc(cadNome('fornecedores',f)||'Sem fornecedor (ainda não comprado)')}</strong><span class="muted">${g[f].length} ${g[f].length==1?'item':'itens'}</span></div>${g[f].map(x=>`<div class="t"><span>${esc(x.p.nome)}</span><small class="muted">tem ${fmtQ(x.p.estoque,x.p.un)} · mínimo ${fmtQ(x.p.min,x.p.un)} · <b>comprar ~${fmtQ(x.q,x.p.un)}</b></small></div>`).join('')}<div class="row" style="margin-top:8px"><button class="btn s" data-lcp="${esc(f)}">Copiar para WhatsApp</button><button class="btn s p" data-lcc="${esc(f)}">Lançar compra</button></div></div>`).join('')}</div>`:'<div class="empty">Nada para comprar agora. Para o app montar a lista, informe o estoque mínimo de cada insumo em Produtos.</div>'}`}
const avisoFin=()=>{const cs=semFin();return cs.length?`<div class="aviso" style="margin:14px 0">${cs.length} ${cs.length==1?'compra paga na hora ainda não aparece':'compras pagas na hora ainda não aparecem'} no Financeiro (${brl(cs.reduce((a,c)=>a+num(c.total),0))}). <button class="btn s" data-trazer="1">Levar para o Financeiro</button></div>`:''};
function vCompras(){return hero('Compras','Entrada de mercadoria com fornecedor. Atualiza o estoque e vai para o Financeiro.',`<button class="btn p" data-act="compra">+ Nova compra</button>`)+`<div class="wrap">${avisoFin()}${vListaCompras()}
  <h2>Últimas compras</h2>
  ${S.compras.length?`<div class="list">${S.compras.map(c=>`<button class="card" data-comp="${esc(c.id)}"><div class="t"><strong>${esc(cadNome('fornecedores',c.fornecedor)||'Sem fornecedor')}</strong><span>${brl(c.total)}</span></div><small class="muted">${brDia(c.data)}${c.nota?' · nota '+esc(c.nota):''} · ${esc((c.itens||[]).map(i=>P(i.r)?.nome||i.nome||'?').join(', '))}</small><small class="muted">${sitCompra(c)}</small></button>`).join('')}</div>`:'<div class="empty">Nenhuma compra registrada.</div>'}
  </div>`}

/* ---- contas a pagar ---- */
const incompleta=c=>c.pago&&(!c.pagoEm||c.valorPago==null||c.valorPago==='');
/* situação da conta: sempre com a mesma palavra e a mesma cor */
const stConta=c=>{const rc=tipoC(c)==='receber';if(c.pago)return incompleta(c)?['bad','Completar']:['ok',rc?'Recebida':'Paga'];if(c.venc<hoje())return ['bad',rc?'Atrasada':'Vencida'];if(c.venc===hoje())return ['warn',rc?'Cai hoje':'Vence hoje'];return ['inf',rc?'A receber':'A vencer']};
function cardConta(c,i){const v=c.venc<hoje()&&!c.pago,rc=tipoC(c)==='receber',inc=incompleta(c),dif=c.pago&&!inc?r2(num(c.valorPago)-num(c.valor)):0;
  return `<div class="card cta"><div class="t"><strong>${selo(...stConta(c))}${esc(c.desc)}${!rc&&c.cat&&!String(c.desc).startsWith(c.cat)?` <span class="tag">${esc(c.cat)}</span>`:''}</strong><b>${brl(c.valor)}</b></div>
  <div class="t"><small class="muted">${esc([rc?cadNome('clientes',c.cliente):cadNome('fornecedores',c.fornecedor),c.forma,`${v?'venceu':'vence'} ${brDia(c.venc)}`,!c.pago&&S.cad.contasfin[c.contaPrev]?`${rc?'entra em':'sai de'} ${S.cad.contasfin[c.contaPrev].nome}`:''].filter(Boolean).join(' · '))}</small><span class="row">${c.pago?`<button class="btn s" data-baixa="${esc(c.id)}">${inc?'Completar':'Editar'} ${rc?'recebimento':'pagamento'}</button><button class="btn s" data-reabrir="${esc(c.id)}">Desfazer</button>`:`<button class="btn s p" data-baixa="${esc(c.id)}">${rc?'Receber':'Pagar'}</button>`}${!rc&&c.compra&&i!==-1?`<button class="btn s" data-comp="${esc(c.compra)}">Ver compra</button>`:''}${c.compra||c.pedido?'':`<button class="btn s" data-econta="${esc(c.id)}">Editar conta</button>`}</span></div>
  ${rc&&(c.pedido||c.bruto!=null)?`<small class="muted">${linhaBL(c.bruto??c.valor,c.taxa,c.valor)}</small>`:''}
  ${c.pago?(inc?`<div class="aviso">Falta informar ${[!c.pagoEm?'a data':'',c.valorPago==null||c.valorPago===''?'o valor':''].filter(Boolean).join(' e ')} ${rc?'do recebimento':'do pagamento'}. Toque em "Completar".</div>`:`<div class="pgto">${rc?'Recebida':'Paga'} em <b>${brDia(c.pagoEm)}</b> · valor <b>${brl(c.valorPago)}</b>${dif?` <span class="${dif>0?'bad':'ok'}">(${dif>0?'+ '+brl(dif)+(rc?' a mais':' de juros/multa'):'− '+brl(-dif)+(rc?' a menos':' de desconto')})</span>`:''}${c.obsPg?` · ${esc(c.obsPg)}`:''}${c.contaFin&&S.cad.contasfin[c.contaFin]?` · ${rc?'entrou em':'saiu de'} <b>${esc(S.cad.contasfin[c.contaFin].nome)}</b>`:''}</div>`):''}</div>`}
const gruposVenc=l=>{const h=hoje(),s=addDias(h,7);return [['Vencidas',l.filter(c=>c.venc<h)],['Hoje',l.filter(c=>c.venc===h)],['Próximos 7 dias',l.filter(c=>c.venc>h&&c.venc<=s)],['Mais para frente',l.filter(c=>c.venc>s)]].filter(x=>x[1].length)};
function vFinanceiro(){const ct=filtro.ctipo,rc=ct==='receber';if(ct==='saldos')return vSaldos();const all=Object.values(S.contas).filter(c=>tipoC(c)===ct);const ab=all.filter(c=>!c.pago).sort((a,b)=>a.venc.localeCompare(b.venc)),pg=all.filter(c=>c.pago).sort((a,b)=>String(b.pagoEm).localeCompare(String(a.pagoEm))).slice(0,80);
  const venc=ab.filter(c=>c.venc<hoje()),mes=hoje().slice(0,7),doMes=ab.filter(c=>c.venc.slice(0,7)===mes);
  const show=filtro.contas==='pago'?pg:ab;
  const doMesTodas=all.filter(c=>c.venc.slice(0,7)===mes),porCat={};if(!rc)doMesTodas.forEach(c=>{const k=catConta(c);porCat[k]=(porCat[k]||0)+num(c.valor)});const totCat=Object.values(porCat).reduce((a,b)=>a+b,0);
  return hero('Financeiro','Contas a pagar (compras e despesas como carvão, gás e aluguel) e contas a receber (pedidos de venda).',`<button class="btn p" data-act="conta">${filtro.ctipo==='receber'?'+ Conta a receber':'+ Nova despesa'}</button>`)+`<div class="wrap">
  ${segFin()}${rc?'':avisoFin()}
  <div class="figs">${rc?(()=>{const br=ab.reduce((s,c)=>s+num(c.bruto??c.valor),0),tx=ab.reduce((s,c)=>s+num(c.taxa),0);return `<div class="fig"><b>${brl(br)}</b><span>valor bruto em aberto (${ab.length})</span></div><div class="fig"><b>− ${brl(tx)}</b><span>tarifas das maquininhas</span></div><div class="fig"><b class="ok">${brl(br-tx)}</b><span>líquido a receber</span></div>`})():`<div class="fig"><b>${brl(ab.reduce((s,c)=>s+num(c.valor),0))}</b><span>em aberto (${ab.length})</span></div>`}<div class="fig"><b class="${venc.length?'bad':''}">${brl(venc.reduce((s,c)=>s+num(c.valor),0))}</b><span>vencidas</span></div><div class="fig"><b>${brl(doMes.reduce((s,c)=>s+num(c.valor),0))}</b><span>vencem neste mês</span></div></div>
  <div class="seg" style="margin-top:16px"><button data-fcontas="aberto" class="${filtro.contas!=='pago'?'on':''}">Em aberto (${ab.length})</button><button data-fcontas="pago" class="${filtro.contas==='pago'?'on':''}">${rc?'Recebidas':'Pagas'} (${all.filter(c=>c.pago).length})${all.some(incompleta)?` <i class="pill">${all.filter(incompleta).length} a completar</i>`:''}</button></div>
  ${show.length?(filtro.contas==='pago'?[['',show]]:gruposVenc(show)).map(([t,l])=>`${t?`<div class="gh2"><b>${t}</b><span>${l.length} ${l.length==1?'conta':'contas'} · ${brl(l.reduce((s,c)=>s+num(c.valor),0))}</span></div>`:''}<div class="list junta" ${t?'':'style="margin-top:12px"'}>${l.map(cardConta).join('')}</div>`).join(''):'<div class="empty" style="margin-top:12px">Nada aqui.</div>'}
  ${!rc&&totCat?`<h2>Gastos deste mês por tipo</h2><p class="muted" style="margin-top:-4px">Pagos e a pagar com vencimento neste mês. Total: <b>${brl(totCat)}</b></p>${Object.entries(porCat).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="hb"><span>${esc(n)}</span><div class="bar"><i style="width:${v/totCat*100}%"></i></div><b>${brl(v)}</b></div>`).join('')}`:''}</div>`}

const segFin=()=>`<div class="seg"><button data-fct="pagar" class="${filtro.ctipo==='pagar'?'on':''}">A pagar</button><button data-fct="receber" class="${filtro.ctipo==='receber'?'on':''}">A receber</button><button data-fct="saldos" class="${filtro.ctipo==='saldos'?'on':''}">Contas e saldos</button></div>`;
function vSaldos(){const cs=lista(S.cad.contasfin);const sel=filtro.fconta&&S.cad.contasfin[filtro.fconta]?filtro.fconta:'';
  const aRec=id=>Object.values(S.contas).filter(c=>tipoC(c)==='receber'&&!c.pago&&destFp(fpDe(c))===id);
  const abHoje=cxF(hoje())?0:resumoDia(hoje()).tot;
  const card=x=>{const sd=saldoFin(x.id),ar=aRec(x.id),art=ar.reduce((a,c)=>a+num(c.valor),0),prx=ar.map(c=>c.venc).sort()[0];
    return `<button class="card ${sel===x.id?'sel':''}" data-fconta="${esc(x.id)}"><div class="t"><strong>${esc(x.nome)} <span class="tag">${TIPOFIN[x.tipo]||''}</span></strong><b class="${sd<0?'bad':''}">${brl(sd)}</b></div>
    ${x.tipo==='caixa'&&abHoje?`<small class="muted">Vendas de hoje ainda no caixa (falta fechar): <b>${brl(abHoje)}</b></small>`:''}${art?`<small class="muted">A receber: <b>${brl(art)}</b> líquido${prx?` · próximo em ${brDia(prx)}`:''}</small>`:''}</button>`};
  const tot=cs.reduce((a,x)=>a+saldoFin(x.id),0);
  const ex=(S.ext||[]).filter(x=>!sel||x.conta===sel).sort((a,b)=>String(b.data).localeCompare(String(a.data))||(b.t||0)-(a.t||0)).slice(0,120);
  return hero('Financeiro','Saldo de cada conta: caixa do dia, tesouraria, banco e maquininhas.',`<button class="btn" data-cad="contasfin">+ Nova conta</button> <button class="btn p" data-act="movfin">+ Movimentação</button>`)+`<div class="wrap">${segFin()}
  <div class="figs"><div class="fig"><b>${brl(tot)}</b><span>saldo somado das contas</span></div><div class="fig"><b>${brl(Object.values(S.contas).filter(c=>tipoC(c)==='receber'&&!c.pago).reduce((a,c)=>a+num(c.valor),0))}</b><span>a receber (líquido)</span></div><div class="fig"><b>${brl(abHoje)}</b><span>vendas de hoje ainda no caixa</span></div></div>
  <h2>Contas</h2><div class="list">${cs.map(card).join('')||'<div class="empty">Nenhuma conta. Cadastre em <a href="#cadastros">Cadastros</a>.</div>'}</div>
  <p class="help">As vendas entram no Caixa diário. No fechamento do caixa, o dinheiro vai para a Tesouraria e o Pix para o Banco (ou a conta escolhida em Cadastros › Formas de pagamento). Os cartões com prazo ficam "a receber" na conta da maquininha e entram no saldo quando você toca em "Receber", logo abaixo.</p>
  ${vReceber(cs,aRec)}
  ${vDestinos(cs)}
  <h2>Extrato${sel?' · '+esc(S.cad.contasfin[sel].nome):' de todas as contas'}${sel?` <button class="btn s" data-cad="contasfin" data-id="${esc(sel)}">Editar conta</button> <button class="btn s" data-fconta="">Ver todas</button>`:''}</h2>
  <div class="list">${ex.map(x=>`<div class="card"><div class="t"><span>${esc(x.desc||'')}${sel?'':` <span class="tag">${esc(S.cad.contasfin[x.conta]?.nome||'?')}</span>`}</span><b class="${x.tipo==='sai'?'':'ok'}">${x.tipo==='sai'?'− ':'+ '}${brl(x.valor)}</b></div><div class="t"><small class="muted">${brDia(x.data)}${x.porNome?' · '+esc(x.porNome):''}</small>${x.origem==='manual'?`<button class="btn s x" data-delext="${esc(x.grupo||x.id)}">Excluir</button>`:''}</div></div>`).join('')||'<div class="empty">Nenhuma movimentação ainda.</div>'}</div></div>`}
/* cartões e outras vendas a prazo, somados por instituição */
function vReceber(cs,aRec){const L=cs.map(x=>[x,aRec(x.id)]).filter(([,l])=>l.length);if(!L.length)return '';
  return `<h2>A receber por instituição</h2><div class="list">${L.map(([x,l])=>{const s=f=>l.reduce((a,c)=>a+num(f(c)),0),vc=l.filter(c=>c.venc<=hoje());
    return `<div class="card"><div class="t"><strong>${esc(x.nome)}</strong><b>${brl(s(c=>c.valor))}</b></div><small class="muted">${linhaBL(s(c=>c.bruto??c.valor),s(c=>c.taxa),s(c=>c.valor))}</small>
    <div class="t"><small class="muted">${l.length} ${l.length==1?'venda':'vendas'} · ${vc.length?`<b>${brl(vc.reduce((a,c)=>a+num(c.valor),0))} já deveria ter caído</b>`:`próximo em ${brDia(l.map(c=>c.venc).sort()[0])}`}</small><button class="btn s ${vc.length?'p':''}" data-receber="${esc(x.id)}">Receber</button></div></div>`}).join('')}</div>`}
function vDestinos(cs){const fs=lista(S.cad.pagamentos);if(!fs.length)return '';
  return `<h2>Para onde vai cada forma de pagamento</h2><p class="help" style="margin-top:-4px">Escolha a conta de cada uma. Vale para os próximos fechamentos de caixa.</p><div class="opins">${fs.map(fp=>{const at=fp.conta&&S.cad.contasfin[fp.conta]?fp.conta:'',pd=S.cad.contasfin[destFp(fp)],dd=Math.round(num(fp.dias));
    const av=[!destCerto(fp)?`Escolha a instituição deste cartão. Por enquanto ele vai para ${pd?.nome||'o Banco'}.`:'',ehCartao(fp)&&!num(fp.taxa)?'Sem taxa cadastrada: o líquido sai igual ao bruto.':''].filter(Boolean);
    return `<div class="opi"><span><b>${esc(fp.nome)}</b><small>${num(fp.taxa)?`taxa ${nf(fp.taxa,2)}%`:'sem taxa'} · ${dd>0?`cai em ${dd} ${dd==1?'dia':'dias'}`:'cai na hora'}</small></span><label>Vai para<select data-destfp="${esc(fp.id)}">${at?'':`<option value="">${esc(pd?.nome||'Escolha…')}</option>`}${cs.map(o=>`<option value="${esc(o.id)}" ${o.id===at?'selected':''}>${esc(o.nome)}</option>`).join('')}</select></label>${av.map(a=>`<small class="dif warn">${esc(a)}</small>`).join('')}<small class="dif"><button type="button" class="btn s" data-cad="pagamentos" data-id="${esc(fp.id)}">Ajustar taxa e prazo</button></small></div>`}).join('')}</div>`}
/* baixa de várias vendas de uma vez, na conta da instituição */
function openReceber(cid){const ct=S.cad.contasfin[cid],l=Object.values(S.contas).filter(c=>tipoC(c)==='receber'&&!c.pago&&destFp(fpDe(c))===cid);if(!ct||!l.length)return;
  const g={};l.forEach(c=>(g[c.venc+'|'+(c.forma||'Sem forma')]??=[]).push(c));const ks=Object.keys(g).sort();const vc=ks.filter(k=>k.slice(0,10)<=hoje());const soma=(a,f)=>r2(a.reduce((x,c)=>x+num(f(c)),0));
  openDlg(`Receber em ${esc(ct.nome)}`,`<p class="help" style="margin-top:0">Marque o que já caiu na conta e confira com o extrato.</p><div class="list">${ks.map(k=>{const [d,...n]=k.split('|'),a=g[k];return `<label class="chk"><input type="checkbox" data-rk="${esc(k)}" ${vc.includes(k)?'checked':''}><span><b>${brDia(d)} · ${esc(n.join('|'))}</b> (${a.length} ${a.length==1?'venda':'vendas'})<br><small class="muted">${linhaBL(soma(a,c=>c.bruto??c.valor),soma(a,c=>c.taxa),soma(a,c=>c.valor))}</small></span></label>`}).join('')}</div>
  <div class="f2" style="margin-top:12px"><label>Data em que caiu<input type="date" name="dt" required value="${hoje()}"></label><label>Valor que caiu (R$)<input name="vp" inputmode="decimal" required><small id="rcDif"></small></label></div>
  <div class="row"><button class="btn p" type="submit">Registrar recebimento</button></div>`,f=>{
    const sel=()=>[...f.querySelectorAll('[data-rk]:checked')].flatMap(i=>g[i.dataset.rk]),prev=()=>soma(sel(),c=>c.valor);
    const dif=()=>{const p=prev(),d=r2(num(f.vp.value)-p);$('#rcDif').innerHTML=`Previsto: ${brl(p)}${Math.abs(d)>=.005?` · <b class="${d<0?'bad':'warn'}">${brl(Math.abs(d))} a ${d<0?'menos':'mais'}</b>`:''}`};
    const enche=()=>{f.vp.value=nf(prev());dif()};enche();f.vp.addEventListener('input',dif);f.addEventListener('change',e=>{if(e.target.dataset.rk)enche()});
    f.addEventListener('submit',e=>{e.preventDefault();const cs=sel(),p=prev(),v=r2(num(f.vp.value));if(!cs.length){toast('Marque pelo menos um recebimento.');return}if(!f.dt.value){f.dt.focus();toast('Informe a data.');return}if(!(v>0)){f.vp.focus();toast('Informe o valor.');return}
      /* se caiu valor diferente, a diferença é dividida entre as vendas na proporção de cada uma */
      let falta=v;const vs=cs.map((c,i)=>{const x=i===cs.length-1?r2(falta):Math.min(r2(falta),r2(num(c.valor)*v/p));falta=r2(falta-x);return x});
      for(let i=0;i<cs.length;i+=200){const bt=batch();cs.slice(i,i+200).forEach((c,j)=>{const x=vs[i+j];bt.update(ref('contas/'+c.id),{pago:true,pagoEm:f.dt.value,valorPago:x,pagoPor:S.email,contaFin:cid});
          bSet(bt,'extrato/ct_'+c.id,{id:'ct_'+c.id,conta:cid,tipo:'ent',valor:x,data:f.dt.value,desc:'Recebido: '+c.desc,origem:'conta',ref:c.id,t:Date.now(),por:S.email,porNome:S.nome||S.email})});
        commit(bt,i?'':`${cs.length} ${cs.length==1?'venda recebida':'vendas recebidas'}: ${brl(v)}`)}
      dlg.close()})})}
document.addEventListener('change',e=>{const id=e.target.dataset?.destfp;if(!id||!adm()||!e.target.value)return;const bt=batch();bt.update(ref('pagamentos/'+id),{conta:e.target.value});e.target.blur();commit(bt,`${cadNome('pagamentos',id)} agora vai para ${S.cad.contasfin[e.target.value]?.nome}.`)});

function openMovFin(){const cs=lista(S.cad.contasfin);const op=v=>cs.map(o=>`<option value="${esc(o.id)}" ${o.id===v?'selected':''}>${esc(o.nome)}</option>`).join('');
  openDlg('Nova movimentação',`<div class="seg" id="mfT"><button type="button" data-mft="transf" class="on">Transferência</button><button type="button" data-mft="ent">Entrada</button><button type="button" data-mft="sai">Saída</button></div>
  <div class="f2" style="margin-top:12px"><label><span id="mfDeL">Sai de</span> *<select name="de" required><option value="">Escolha…</option>${op(contaTipo('tesouraria')?.id)}</select></label><label id="mfPara">Vai para *<select name="para"><option value="">Escolha…</option>${op(contaTipo('banco')?.id)}</select></label></div>
  <div class="f2"><label>Valor (R$) *<input name="valor" inputmode="decimal" required></label><label>Data *<input type="date" name="data" required value="${hoje()}"></label></div>
  <label>Descrição *<input name="desc" required placeholder="Ex.: depósito do dinheiro no banco"></label>
  <div class="row"><button class="btn p" type="submit">Salvar</button></div>`,f=>{let tp='transf';
    f.querySelector('#mfT').addEventListener('click',e=>{const b=e.target.closest('[data-mft]');if(!b)return;tp=b.dataset.mft;f.querySelectorAll('[data-mft]').forEach(x=>x.classList.toggle('on',x===b));f.querySelector('#mfPara').hidden=tp!=='transf';f.querySelector('#mfDeL').textContent=tp==='ent'?'Entra em':tp==='sai'?'Sai de':'Sai de'});
    f.addEventListener('submit',e=>{e.preventDefault();const v=r2(num(f.valor.value));if(!f.de.value){f.de.focus();toast('Escolha a conta.');return}if(!(v>0)){f.valor.focus();toast('Informe o valor.');return}if(tp==='transf'&&(!f.para.value||f.para.value===f.de.value)){f.para.focus();toast('Escolha a conta de destino (diferente da de saída).');return}if(!f.desc.value.trim()){f.desc.focus();toast('Escreva uma descrição.');return}
      const g=newId('extrato'),base={valor:v,data:f.data.value,desc:f.desc.value.trim(),origem:'manual',grupo:g,t:Date.now(),por:S.email,porNome:S.nome||S.email};const bt=batch();
      if(tp==='transf'){bSet(bt,'extrato/'+g+'a',{...base,id:g+'a',conta:f.de.value,tipo:'sai'});bSet(bt,'extrato/'+g+'b',{...base,id:g+'b',conta:f.para.value,tipo:'ent'})}
      else bSet(bt,'extrato/'+g,{...base,id:g,conta:f.de.value,tipo:tp});
      commit(bt,'Movimentação salva.');dlg.close()})})}

/* ---- cadastros ---- */
function vCadastros(){return hero('Cadastros','Tudo o que aparece nas listas do app é cadastrado aqui: clientes, fornecedores, formas de pagamento e de entrega, tipos de venda, categorias de produto e tipos de despesa.')+`<div class="wrap">${Object.entries(CADS).map(([k,c])=>`<h2>${c.t}</h2><div class="list">${lista(S.cad[k]).map(x=>`<button class="card" ${adm()||k==='clientes'?`data-cad="${k}" data-id="${esc(x.id)}"`:'type="button" style="cursor:default"'}><div class="t"><strong>${esc(x.nome)}</strong>${x.taxa!=null&&x.taxa!==''?`<span class="muted">${k==='pagamentos'?nf(x.taxa,2)+'%':brl(x.taxa)}</span>`:''}</div>${(()=>{const t=[x.razao,x.tel,k==='clientes'?endCli(x):'',x.doc,k==='categorias'?TIPOP[x.tipo]+(S.cad.estacoes?.[estCat(x)]?' · '+S.cad.estacoes[estCat(x)].nome:''):'',k==='tiposdespesa'?'DRE: '+DRE_G[grupoDe(x.nome)].split(' (')[0]:''].filter(Boolean).join(' · ');return t?`<small class="muted">${esc(t)}</small>`:''})()}</button>`).join('')||'<div class="empty">Nenhum cadastro.</div>'}</div>${adm()||k==='clientes'?`<div class="row" style="margin-top:8px"><button class="btn s" data-cad="${k}">+ Adicionar</button></div>`:''}`).join('')}</div>`}

/* ---- ajustes ---- */
const FUNDOS=[['#f5f5f3','Cinza claro (padrão)'],['#faf4e8','Creme (da logo)'],['#ffffff','Branco'],['#f6f1e7','Bege'],['#eef3f8','Azul claro'],['#eef5ee','Verde claro'],['#f8eeee','Rosa claro']];
const DESTAQUES=[['#2b2b2b','Grafite (padrão)'],['#5a0d10','Vinho (da logo)'],['#9c2a1c','Vermelho brasa'],['#2f5d3a','Verde'],['#24476b','Azul'],['#6b3f1d','Marrom']];
const aparencia=()=>({tema:localStorage.getItem('sj-tema')||'auto',fundo:localStorage.getItem('sj-fundo')||'#f5f5f3',dest:localStorage.getItem('sj-dest')||'#2b2b2b'});
function aplicaAparencia(){const a=aparencia(),r=document.documentElement;if(a.tema==='auto')r.removeAttribute('data-theme');else r.dataset.theme=a.tema;r.style.setProperty('--bgl',a.fundo);r.style.setProperty('--accl',a.dest)}
aplicaAparencia();
const cores=(lst,atual,k)=>`<div class="cores">${lst.map(([c,n])=>`<button type="button" class="cor ${c===atual?'on':''}" style="background:${c}" data-cor="${k}" data-v="${c}" title="${n}" aria-label="${n}"></button>`).join('')}<label class="muted" style="display:flex;align-items:center;gap:8px;margin:0">Outra cor <input type="color" data-corlivre="${k}" value="${atual}"></label></div>`;
const stId=i=>i.feita?'feita':i.aprovada?'ok':'nova';
const SUBS={atualizar:['Atualizar o app','Carregar a versão mais nova','<path d="M21 12a9 9 0 11-3-6.7L21 8"/><path d="M21 3v5h-5"/>'],
  cores:['Aparência','Tema claro ou escuro e cores','<circle cx="13.5" cy="6.5" r="1.5"/><circle cx="17.5" cy="10.5" r="1.5"/><circle cx="8.5" cy="7.5" r="1.5"/><circle cx="6.5" cy="12.5" r="1.5"/><path d="M12 2a10 10 0 000 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0022 9.8C22 5.5 17.5 2 12 2z"/>'],
  relatorios:['Relatórios','Vendas, compras, despesas e estoque, com planilha','<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>'],
  duvidas:['Dúvidas','Como usar cada parte do app','<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 3-3 3M12 17h.01"/>'],
  preco:['Preço sugerido','Meta de custo ou multiplicador','<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L2 12V2h10l8.6 8.6a2 2 0 010 2.8z"/><circle cx="7" cy="7" r="1.5"/>'],
  equipe:['Equipe','Quem pode usar o app','<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8"/>'],
  ideias:['Ideias de melhoria','Envie sugestões; a dona aprova','<path d="M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z"/>'],
  hist:['Histórico da equipe','Quem lançou, alterou ou apagou','<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'],
  apps:['iFood e 99Food','Pedidos dos aplicativos entram sozinhos aqui','<path d="M5 17a2 2 0 104 0 2 2 0 00-4 0zM15 17a2 2 0 104 0 2 2 0 00-4 0z"/><path d="M9 17h6M3 6h9v8M15 8h3l3 5v4h-2"/>'],
  impressora:['Impressora','Notinhas da churrasqueira, da cozinha e do cliente','<path d="M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><path d="M6 14h12v7H6z"/>'],
  medidas:['Medidas da cozinha','Folha com o peso de cada alimento para imprimir','<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>'],
  buzina:['Buzina de pedidos','Som alto quando chega pedido do cardápio online','<path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0"/>'],
  zerar:['Zerar lançamentos de teste','Começar do zero mantendo produtos e cadastros','<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>']};
const ZERAR=[['pedidos','Vendas'],['encomendas','Pedidos online'],['delivery','Pedidos do iFood e do 99Food'],['movs','Produção, perdas, contagens e compras no estoque'],['compras','Compras'],['contas','Contas a pagar e a receber'],['caixas','Fechamentos de caixa'],['lotes','Lotes e validades']];
const ic=(d,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const DUV=[
 ['Primeiros passos',[
  ['Por onde eu começo?','Siga esta ordem: <b>1.</b> Em <a href="#cadastros">Cadastros</a>, cadastre as formas de pagamento, as formas de entrega, os tipos de venda e os fornecedores. <b>2.</b> Em <a href="#produtos">Produtos</a>, cadastre primeiro os insumos, depois os produtos acabados (com a ficha técnica) e por último os kits. <b>3.</b> Lance as compras e as produções. <b>4.</b> Comece a registrar os pedidos de venda.'],
  ['O que aparece na tela Início?','As vendas de hoje e a lista "Precisa de você": pedidos esperando, contas vencidas ou que vencem hoje, validade, estoque baixo e custos que subiram. O mais urgente vem primeiro, com o botão que resolve ao lado. O que está em ordem aparece em "Em dia".'],
  ['Onde eu lanço as coisas?','Toque em "Registrar", no menu. Ali estão venda, compra, produção, perda, contagem, despesa e movimentação de dinheiro, cada uma dizendo para onde vai. No celular, o botão "Menu" mostra todas as telas.'],
  ['O que significam as cores?','São as mesmas em todo o app. <b>Verde</b>: certo, pago ou pronto. <b>Amarelo</b>: atenção, como o que vence hoje. <b>Vermelho</b>: atrasado, faltando ou excluir. <b>Azul</b>: em andamento ou ainda a vencer. <b>Cinza</b>: só informação.'],
  ['Os dados ficam salvos onde?','Na internet (nuvem), de graça. Tudo o que uma pessoa lança aparece para as outras da equipe em poucos segundos. Lá em cima aparece "Salvo na nuvem" quando está tudo gravado.'],
  ['Cliquei fora da tela sem querer. Perdi o que preenchi?','Não. Depois que você preenche algo, clicar fora não fecha mais a tela. No botão Fechar, o app pergunta antes se você quer mesmo sair sem salvar.'],
  ['E se a internet cair?','Você pode continuar usando. O app guarda o que foi feito e envia sozinho quando a internet voltar. Enquanto isso aparece "Sem conexão" ou "Salvando…".']]],
 ['Produtos e ficha técnica',[
  ['Qual a diferença entre insumo, produto acabado e kit?','<b>Insumo</b> é o que você compra para usar na produção: carne, arroz, alho, embalagem. <b>Produto acabado</b> é o que sai da produção (espeto montado, arroz pronto) ou algo que você compra pronto para revender (refrigerante). <b>Kit</b> é uma combinação vendida junto, como a jantinha. O kit não tem estoque próprio: quando você vende, sai do estoque de cada item dele.'],
  ['Como cadastro um insumo?','Em Produtos, toque em "Novo produto" e escolha Insumo. Preencha o nome, a unidade (quilo, litro ou unidade) e quanto você pagou por qual quantidade. Exemplo: paguei R$ 52 por 1 kg. O app calcula o custo sozinho. Insumo não tem preço de venda.'],
  ['Como monto a ficha técnica de um produto?','Ao cadastrar um produto acabado, preencha a ficha técnica: quais insumos entram e quanto de cada um, e quanto a receita rende. O app soma o custo e mostra o custo por unidade e o preço sugerido.'],
  ['O que é o fator de correção?','É a perda na limpeza do alimento (casca, osso, gordura). Use 1 quando não há perda. Se de 1,1 kg de carne sobra 1 kg limpo, o fator é 1,1. O app usa isso para calcular o custo certo.'],
  ['Pesei várias unidades com pesos diferentes. Como faço?','Na linha do insumo da ficha técnica, abra "Pesei várias unidades" e digite os pesos separados por vírgula, por exemplo: 173, 158, 186. O app calcula o peso médio e usa esse valor no custo.'],
  ['O que significa "estimativa"?','É uma marca para valores que ainda não são os reais. Marque a caixa "Valores estimados" quando estiver chutando um preço ou quantidade, e desmarque quando tiver o valor certo.']]],
 ['Pedidos online',[
  ['Como sei que chegou um pedido do cardápio?','A <a href="#ajustes/buzina">buzina</a> toca sem parar até alguém aceitar ou recusar, e aparece um aviso vermelho em cima da tela. O app precisa estar aberto. Depois de abrir, toque uma vez na tela para o navegador liberar o som.'],
  ['Dá para calar a buzina sem aceitar o pedido?','Sim. Toque em "Silenciar" no aviso. Ela para só neste aparelho e toca de novo no próximo pedido. Para desligar de vez em um aparelho, use Configurações › Buzina de pedidos.']]],
 ['iFood e 99Food',[
  ['Como o pedido do iFood entra no app?','Aceite o pedido no Gestor de Pedidos do iFood, como sempre. Assim que ele é aceito, entra sozinho na Cozinha e em Vendas e baixa o estoque. É preciso ter o app aberto em pelo menos um aparelho.'],
  ['Marquei "Pronto" na cozinha. O iFood fica sabendo?','Sim. O app avisa o iFood quando a cozinha marca "Pronto". Se a entrega for feita por vocês, ele avisa também quando o pedido é marcado como "Entregue" (saiu da loja).'],
  ['O pedido foi cancelado no iFood. E agora?','Ele some da fila da cozinha, com um aviso vermelho, e sai das vendas. O estoque volta quando alguém com acesso Total estiver com o app aberto.'],
  ['Apareceu "sem produto ligado". O que é?','O nome do item no iFood é diferente do nome no app. Em Vendas, escolha qual produto é. O app guarda e, da próxima vez, reconhece sozinho.']]],
 ['Estoque e produção',[
  ['Como funciona a ordem de produção?','Em <a href="#producao">Estoque e produção</a>, toque em "Ordem de produção", escolha o produto e quanto vai produzir. O app tira os insumos do estoque, conforme a ficha técnica, e soma no estoque do produto acabado.'],
  ['O que aparece no Painel do dia?','Ao abrir o app, o Início mostra as vendas de hoje (total, ticket médio, líquido sem as taxas e lucro estimado), se o caixa já foi fechado, as contas que vencem hoje ou já venceram, o que está acabando e os lotes perto de vencer. Funcionário vê só vendas, caixa, estoque e validade.'],
  ['Como fecho o caixa no fim do dia?','Na aba <a href="#caixa">Caixa</a> (ou no Início), toque em "Fechar caixa". Informe o troco que tinha na gaveta no começo do dia e o que foi tirado dela. Depois, para cada forma de pagamento, digite o valor conferido: o dinheiro contado na gaveta, o extrato do Pix e o relatório da maquininha. O app mostra na hora se bateu, sobrou ou faltou. Dá para rever e salvar de novo depois.'],
  ['Como a taxa da maquininha entra nas contas?','Em <a href="#cadastros">Cadastros</a> › Formas de pagamento, informe a taxa (%) de cada uma (ex.: crédito 3,5%). Em cada pedido, o app desconta essa taxa do valor a receber e do lucro. Em Vendas aparecem as taxas do dia e o valor líquido.'],
  ['Como vejo o lucro de verdade?','Em Configurações › <a href="#ajustes/relatorios">Relatórios</a>, escolha "Lucro real". Ele mostra, mês a mês: vendas − taxas da maquininha − custo dos produtos vendidos − perdas − despesas (carvão, gás, aluguel…). As compras de mercadoria não entram como despesa, porque já estão no custo dos produtos. As perdas usam o custo atual dos produtos (estimativa).'],
  ['Como lanço brinde ou devolução?','Em <a href="#cadastros">Cadastros</a> › Tipos de venda, cada tipo tem "Como entra no financeiro": venda normal, brinde ou devolução. No pedido, escolha o tipo de venda. Brinde: os itens saem do estoque e o custo aparece na DRE como brinde, sem entrar dinheiro. Devolução: o valor entra negativo nas vendas e no caixa daquela forma de pagamento. Os itens só voltam ao estoque se você marcar (comida devolvida normalmente vai fora).'],
  ['Como coloco foto nos produtos?','Abra o produto em <a href="#produtos">Produtos</a> e toque em "Escolher foto" (no celular dá para tirar na hora). O app recorta em quadrado e diminui a foto sozinho. Salve, e em instantes ela aparece no cardápio digital. Para trocar ou tirar, abra o produto de novo.'],
  ['O que é a DRE e como categorizo as despesas?','A DRE mostra o resultado do mês em linhas: receita, descontos, taxas, impostos, custo dos produtos, perdas e cada grupo de despesa, até o lucro ou prejuízo. Cada tipo de despesa (em <a href="#cadastros">Cadastros</a> › Tipos de despesa) tem um "Grupo na DRE": ocupação, pessoal, operacionais, administrativas, marketing, financeiras, impostos ou outras. Ao lançar uma despesa em Financeiro, escolha o tipo, e ela cai no grupo certo. Veja em Configurações › Relatórios › DRE.'],
  ['Como funciona a validade e o lote?','Na compra, cada item tem Lote e Validade (opcionais). Na ordem de produção tem a Validade, e o lote é o número da OP. Se você colocar no produto quantos dias ele dura, a validade já vem sugerida. O app considera que o mais antigo é usado primeiro e avisa no Início o que vence em até 3 dias.'],
  ['Como acho qualquer coisa rápido, inclusive coisas antigas?','Toque em "Buscar…" no menu (ou aperte Ctrl + K). Digite o nome do produto, do cliente, do fornecedor, um valor (ex.: 24,50) ou o número do pedido. Para ver o histórico, escolha o período (Hoje, 7 dias, Este mês, Mês passado ou Escolher datas) e, se quiser, o tipo (Pedidos, Compras, Contas, Estoque, Equipe). Com um período escolhido, nem precisa digitar: aparece tudo o que aconteceu nele.'],
  ['Como faço cada pessoa abrir numa tela diferente?','Em Configurações › Equipe, escolha "Abre em" para cada pessoa (ex.: churrasqueira → Cozinha; caixa → Balcão). Em Configurações › Aparência dá para escolher a tela inicial só deste aparelho.'],
  ['Como uso a tela de Balcão?','Na aba <a href="#balcao">Balcão</a>, toque nos produtos (os mais vendidos aparecem primeiro), ajuste a quantidade com + e −, escolha o tipo de venda e a forma de pagamento e toque em "Finalizar pedido". O pedido é salvo na hora, baixa o estoque e vai para a Cozinha.'],
  ['Como imprimo as notinhas?','Ligue a impressora em Configurações › <a href="#ajustes/impressora">Impressora</a> (só uma vez por computador). Depois, abra um pedido e toque em "Imprimir todas as vias": sai uma para a churrasqueira, só com os espetos, uma para a cozinha, com o pedido inteiro, e uma para o cliente, com os valores. Na aba Cozinha, o botão "Imprimir" tira só a da cozinha.'],
  ['Como imprimo as medidas para colar na cozinha?','Em Configurações › <a href="#ajustes/medidas">Medidas da cozinha</a>, toque em "Imprimir medidas". Sai uma folha com o peso de cada alimento das jantinhas e das porções.'],
  ['Dá para imprimir sozinho?','Sim. No computador da impressora, ligue "Imprimir cada pedido novo" em Configurações › <a href="#ajustes/impressora">Impressora</a>. Vale para pedidos lançados em qualquer aparelho, com o app aberto ali. Se faltar papel ou a impressora estiver desligada, a aba Cozinha avisa e deixa imprimir de novo.'],
  ['E se a internet cair?','Pode continuar usando. Aparece uma faixa avisando que está sem internet; tudo o que você lançar fica guardado no aparelho e sobe sozinho quando a internet voltar. Só não feche o navegador antes de voltar a internet.'],
  ['Onde vejo o que cada pessoa fez?','Em Configurações › Histórico da equipe (para quem tem acesso Total). Mostra quem lançou, alterou ou apagou cada coisa, com data e hora. Dá para filtrar por pessoa.'],
  ['Como funciona a lista de compras automática?','Na aba <a href="#compras">Compras</a>, o app junta tudo o que está no estoque mínimo ou abaixo e separa pelo fornecedor da última compra. Toque em "Copiar para WhatsApp" para mandar o pedido ao fornecedor, ou em "Lançar compra" quando a mercadoria chegar. A compra abre sem itens: você escolhe um por um, ou abre "Itens em falta no estoque" e toca só nos que comprou. Para funcionar, informe o estoque mínimo em cada insumo.'],
  ['Como funciona a previsão de produção?','Em <a href="#producao">Estoque e produção</a>, o app olha quanto vendeu de cada produto nos mesmos dias da semana das últimas 4 semanas, soma 10% de folga e desconta o que já tem pronto. É uma estimativa: ajuste conforme o movimento (feriado, jogo, chuva).'],
  ['Como faço a abertura e o fechamento do dia?','Na aba <a href="#caixa">Caixa</a> tem o passo a passo. Abertura: informar o troco da gaveta, conferir o estoque, produzir o previsto e abrir o cardápio para pedidos. Fechamento: entregar os pedidos da cozinha, fechar o caixa, registrar as perdas e fechar o cardápio. Cada passo feito ganha um ✓.'],
  ['Como separo a churrasqueira da cozinha?','Em <a href="#cadastros">Cadastros</a> › Estações da cozinha já vêm a Churrasqueira (prepara uma parte) e a Cozinha (monta e finaliza). Em Cadastros › Categorias de produto, escolha a estação de cada categoria (ex.: Espetos → Churrasqueira; Acompanhamentos → Cozinha; Bebidas → nenhuma). Na aba Cozinha, cada tela escolhe a sua estação no topo: a Churrasqueira vê só os espetos (inclusive os que vêm dentro da jantinha) e toca em "Pronto: passar para Cozinha"; a Cozinha vê o pedido inteiro, sabe quando os espetos estão prontos, monta e finaliza.'],
  ['Como funciona o monitor de cozinha?','A aba <a href="#cozinha">Cozinha</a> mostra os pedidos do dia em três colunas: A preparar, Preparando e Pronto para retirar. Toque em "Começar preparo", depois em "Pronto" e, quando o cliente levar, em "Entregue". Os pedidos ficam vermelhos depois de 35 minutos esperando. Use "Tela cheia" num monitor ou tablet na cozinha; um bip toca quando chega pedido novo.'],
  ['Como uso preços diferentes no iFood e no 99Food?','Em <a href="#produtos">Produtos</a>, toque em "Preços por canal". Aparecem todos os produtos com o preço de retirada (balcão, WhatsApp e cardápio digital), o do iFood e o do 99Food. Informe o acréscimo de cada canal e toque em "Preencher os vazios": a conta é a retirada mais o acréscimo, arredondada para cima e terminando em ,90. Corrija o que quiser e salve. Ao lançar um pedido com o tipo de venda iFood ou 99Food, os preços já vêm certos. Atenção: mudar o preço aqui não muda no portal do iFood nem no do 99Food; altere lá também.'],
  ['Onde vejo o saldo do caixa, da tesouraria e do banco?','Em <a href="#financeiro">Financeiro</a> › "Contas e saldos". As vendas entram no Caixa diário; ao fechar o caixa, o dinheiro vai para a Tesouraria e o Pix para o Banco. Os cartões ficam a receber na conta da maquininha; quando o dinheiro cair, toque em "Receber" na instituição e dê baixa em tudo de uma vez. Para depositar o dinheiro da tesouraria no banco, use "+ Movimentação" › Transferência. Para criar outra conta (banco, maquininha), toque em "+ Nova conta". Em "Para onde vai cada forma de pagamento", na mesma tela, você escolhe a conta de cada uma.'],
  ['Como vejo o valor bruto e o líquido a receber?','Em <a href="#financeiro">Financeiro</a> › A receber, cada venda mostra o valor bruto, a tarifa da maquininha e o líquido. Os totais aparecem no topo. O resumo do mês em <a href="#relatorios">Relatórios</a> e os relatórios de vendas e de contas também trazem os três valores. Se a taxa muda por bandeira, cadastre o cartão uma vez para cada bandeira em Cadastros › Formas de pagamento.'],
  ['Como fecho o restaurante para não receber pedidos?','Na aba <a href="#cardapio">Cardápio</a>, toque em "Fechar restaurante". Os clientes continuam vendo o cardápio, mas não conseguem pedir nem agendar. Para voltar, toque em "Abrir para pedidos". Fora do horário de funcionamento o cardápio já não aceita pedidos para agora: só agendamento, se estiver ligado.'],
  ['Como ajusto o agendamento da retirada?','Na aba <a href="#cardapio">Cardápio</a>, em "Agendamento de retirada", escolha se o cliente pode agendar, o intervalo entre os horários (15, 20, 30 ou 60 minutos), o tempo mínimo de preparo, até quanto antes de fechar ele pode retirar e para quantos dias à frente pode agendar. Depois toque em Salvar.'],
  ['Como funciona o cardápio digital?','Em a aba <a href="#cardapio">Cardápio</a> você copia o link para mandar aos clientes e preenche WhatsApp, endereço e horário. Os preços vêm do cadastro dos produtos. O que acabou no estoque some sozinho do cardápio. Para um produto que não controla estoque, desmarque "Esconder do cardápio quando acabar no estoque" no produto. O cliente monta o pedido e envia pelo WhatsApp.'],
  ['E se a produção não bater certinho com a ficha (sobrou ou faltou)?','Na ordem de produção aparece cada insumo com o que a ficha prevê. Se usou mais ou menos (por exemplo, com 1 kg de frango fez 10 espetinhos e sobraram 118 g), troque pelo total usado de verdade, 0,882 kg: só isso sai do estoque, a sobra continua lá e o custo unitário é calculado com o real. Para acompanhar as diferenças, use o relatório "Produção: previsto x real".'],
  ['Como registro uma perda?','Em Estoque e produção, toque em "Perda ou estrago", escolha o item e a quantidade. Sai do estoque e fica registrado.'],
  ['Como faço a contagem do estoque?','Em Estoque e produção, toque em "Contagem do estoque" e digite o que tem de verdade em cada item. O app ajusta o estoque para esses números.'],
  ['Lancei algo errado. E agora?','Nos últimos movimentos, use o botão "Desfazer" na produção, na perda ou na contagem. Pedidos podem ser cancelados, e o estoque volta.'],
  ['Para que serve o estoque mínimo?','Quando o estoque fica abaixo desse número, o item aparece em "Estoque baixo" na tela Início, com um botão para comprar ou produzir e outro para copiar a lista de compras.']]],
 ['Compras e financeiro',[
  ['Como lanço uma compra?','Em <a href="#compras">Compras</a>, toque em "Nova compra", escolha o fornecedor, os itens, a quantidade e o valor. O estoque aumenta na hora. Se marcar "atualizar custo", o custo do produto passa a ser o preço desta compra.'],
  ['Para onde vai a compra depois que eu salvo?','Para o estoque e para o <a href="#financeiro">Financeiro</a>. "Vou pagar depois": escolha o número de parcelas e o app cria uma conta a pagar por mês em "Em aberto". "Já paguei": ela entra em "Pagas" e o valor sai do saldo da conta que você escolher (caixa, tesouraria ou banco). Em Compras, cada compra mostra a situação dela no Financeiro.'],
  ['Errei o pagamento da compra. Como corrijo?','Em <a href="#compras">Compras</a>, toque na compra e depois em "Editar pagamento da compra". Dá para trocar a forma de pagamento, a data, a conta de onde saiu, o vencimento, o número de parcelas e mudar entre a prazo e já paga. O Financeiro e o saldo se acertam sozinhos. Itens, valores, estoque e parcelas já pagas não mudam.'],
  ['Onde lanço carvão, gás, aluguel e outros gastos?','Esses gastos não são produtos, porque não entram no estoque. Lance em <a href="#financeiro">Financeiro</a> › "Nova despesa". Escolha o tipo (carvão, gás, aluguel…), o valor, a data e de qual caixa sai o dinheiro. Se já pagou, marque "Já está paga": o valor sai do saldo na hora. Se ainda vai vencer, o saldo só muda quando você tocar em "Pagar". Despesa paga com o dinheiro da gaveta já aparece em "Tirado da gaveta" ao fechar o caixa do dia. Para gastos fixos, como aluguel, use "Repetir por quantos meses". No fim da página aparece quanto foi gasto no mês em cada tipo.'],
  ['Como marco uma conta como paga ou recebida?','Em Financeiro, toque em "Pagar" (ou "Receber"). Informe a data, o valor que foi pago de verdade e, se quiser, uma observação. Se o valor for diferente, o app mostra os juros ou o desconto. As contas já pagas ficam na aba "Pagas". Se faltar a data ou o valor, a conta fica em vermelho até alguém completar.']]],
 ['Vendas',[
  ['Como faço um pedido de venda?','Em <a href="#vendas">Vendas</a>, toque em "Novo pedido". Escolha o cliente (opcional), os produtos, o tipo de venda, a forma de entrega e a de pagamento, e o desconto se houver. Ao salvar, o estoque baixa e o app cria a conta a receber.'],
  ['Como funciona a taxa do cartão?','Em Cadastros, cada forma de pagamento tem a taxa (%) e em quantos dias o dinheiro cai. O app desconta a taxa no valor a receber e coloca o vencimento certo. Com 0 dias (dinheiro ou Pix), a conta já entra como recebida.'],
  ['Como cancelo um pedido?','Abra o pedido em Vendas e toque em cancelar. O estoque volta e a conta a receber é apagada.']]],
 ['Equipe e aplicativo',[
  ['Como coloco outra pessoa para usar?','Em Configurações › <a href="#ajustes/equipe">Equipe</a>, digite o e-mail Google da pessoa e toque em "Liberar acesso". Ela entra no mesmo endereço do app com a conta Google dela. Só a dona pode liberar.'],
  ['Como instalo no computador?','Abra o app no Chrome ou no Edge. Aparece o botão "Instalar no computador" no menu. Depois disso, o app ganha um ícone como um programa.'],
  ['Como sei que tem versão nova?','O botão de Configurações ganha uma bolinha vermelha. Abra <a href="#ajustes/atualizar">Atualizar o app</a> e toque em "Atualizar agora".'],
  ['Como tiro relatórios?','Em Configurações › <a href="#ajustes/relatorios">Relatórios</a>, escolha o relatório (vendas por dia, por produto, por cliente, por bairro, compras, despesas, contas, estoque…) e o período. Toque em "Ver relatório" e, se quiser, em "Baixar planilha" para abrir no Excel ou no Google Planilhas.'],
  ['O que é o preço sugerido?','É o preço que o app recomenda a partir do custo. Você escolhe a regra em <a href="#ajustes/preco">Preço sugerido</a>: meta de custo (por exemplo, o custo ser no máximo 40% do preço) ou multiplicar o custo (por exemplo, custo × 3).']]]];
function vDuvidas(){const t=(filtro.dq||'').trim().toLowerCase();const sem=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const grupos=DUV.map(([g,qs])=>[g,qs.filter(([q,a])=>!t||sem(q+' '+a.replace(/<[^>]+>/g,'')).includes(sem(t)))]).filter(([,qs])=>qs.length);
  return `<input id="dq" class="search" type="search" placeholder="Buscar dúvida. Ex.: parcela, kit, perda" aria-label="Buscar dúvida" value="${esc(filtro.dq||'')}">
  <div id="dlst">${grupos.length?grupos.map(([g,qs])=>`<div class="grp">${g}</div><div class="faq">${qs.map(([q,a])=>`<details${t?' open':''}><summary>${q}</summary><div class="ans">${a}</div></details>`).join('')}</div>`).join(''):'<div class="empty">Nada encontrado. Tente outra palavra.</div>'}</div>`}
/* ---- relatórios ---- */
const REL={
 vdia:['Vendas por dia','pedidos'],vprod:['Vendas por produto','pedidos'],vcli:['Vendas por cliente','pedidos'],vbai:['Vendas por bairro e cidade','pedidos'],
 vhora:['Vendas por horário','pedidos'],vpag:['Vendas por forma de pagamento','pedidos'],vtip:['Vendas por tipo de venda e entrega','pedidos'],vtab:['Vendas por canal (tabela de preço)','pedidos'],vlista:['Lista de pedidos','pedidos'],
 cforn:['Compras por fornecedor','compras'],dtipo:['Despesas e compras por tipo','contas'],contas:['Contas a pagar e a receber (bruto, tarifa e líquido)','contas'],extrato:['Extrato das contas (caixa, tesouraria, banco)','extrato'],
 dre:['DRE – resultado do mês','dre'],lucro:['Lucro real (vendas − custos − despesas)','lucro'],varop:['Produção: previsto x real','movs'],estoque:['Estoque atual (hoje)',''],clientes:['Clientes cadastrados','']};
let relSt={tipo:'vdia',de:hoje().slice(0,8)+'01',ate:hoje(),res:null,load:false};
const periodo=k=>{const h=hoje();if(k==='mes')return [h.slice(0,8)+'01',h];if(k==='mesp'){const a=addMes(h.slice(0,8)+'01',-1);return [a,isoDia(new Date(+h.slice(0,4),+h.slice(5,7)-1,0))]}if(k==='30')return [isoDia(new Date(Date.now()-29*864e5)),h];if(k==='ano')return [h.slice(0,4)+'-01-01',h]};
async function busca(col,campo){const q=query(collection(fs,col),where(campo,'>=',relSt.de),where(campo,'<=',relSt.ate));return (await getDocs(q)).docs.map(d=>({...d.data(),id:d.id}))}
const somaPor=(arr,kf,vf)=>{const m=new Map;arr.forEach(x=>{const k=kf(x);const o=m.get(k)||{};vf(o,x);m.set(k,o)});return m};
async function geraRel(){const t=relSt.tipo;let cols=[],rows=[],tot=null;
  const cli=id=>S.cad.clientes?.[id]||{};const nomeP=id=>P(id)?.nome||'(produto apagado)';
  if(REL[t][1]==='pedidos'){const ps=(await busca('pedidos','data')).filter(p=>p.status!=='cancelado');
    const grp=(kf,nome)=>{const m=somaPor(ps,kf,(o,p)=>{o.n=(o.n||0)+1;o.v=(o.v||0)+num(p.total);o.d=(o.d||0)+num(p.desconto);o.tx=(o.tx||0)+num(p.taxaPagamento)});cols=[nome,'Pedidos','Total bruto (R$)','Tarifas (R$)','Líquido (R$)','Descontos (R$)','Ticket médio (R$)'];rows=[...m].map(([k,o])=>[k||'Não informado',o.n,o.v,o.tx,o.v-o.tx,o.d,o.n?o.v/o.n:0]).sort((a,b)=>b[2]-a[2])};
    if(t==='vdia'){grp(p=>p.data,'Dia');rows.sort((a,b)=>a[0].localeCompare(b[0]));rows.forEach(r=>r[0]=brDia(r[0]))}
    if(t==='vhora'){grp(p=>p.hora?p.hora.slice(0,2)+'h às '+p.hora.slice(0,2)+'h59':'Sem hora','Horário');rows.sort((a,b)=>a[0].localeCompare(b[0]))}
    if(t==='vcli')grp(p=>cliP(p)||'Sem cliente','Cliente');
    if(t==='vbai')grp(p=>{const c=cli(p.cliente);return c.bairro||c.cidade?[c.bairro||'Sem bairro',[c.cidade,c.uf].filter(Boolean).join('/')].filter(Boolean).join(' · '):'Sem endereço'},'Bairro · cidade');
    if(t==='vpag')grp(p=>cadNome('pagamentos',p.pagamento),'Forma de pagamento');
    if(t==='vtab')grp(p=>S.cad.tabelas?.[p.tabela]?.nome||'Preço normal (balcão, WhatsApp, cardápio)','Canal / tabela de preço');
    if(t==='vtip')grp(p=>[cadNome('tiposvenda',p.tipoVenda)||'—',cadNome('entregas',p.entrega)||'—'].join(' · '),'Tipo de venda · entrega');
    if(t==='vprod'){const m=new Map;ps.forEach(p=>(p.itens||[]).forEach(i=>{const o=m.get(i.r)||{q:0,v:0};o.q+=num(i.q);o.v+=num(i.q)*num(i.p);m.set(i.r,o)}));
      cols=['Produto','Quantidade','Total bruto (R$)','Preço médio (R$)'];rows=[...m].map(([k,o])=>[nomeP(k),o.q,o.v,o.q?o.v/o.q:0]).sort((a,b)=>b[2]-a[2])}
    if(t==='vlista'){cols=['Data','Hora','Pedido','Cliente','Bairro','Itens','Subtotal (R$)','Desconto (R$)','Taxa entrega (R$)','Total bruto (R$)','Tarifa (R$)','Líquido (R$)','Pagamento','Entrega','Tipo de venda'];
      rows=ps.sort((a,b)=>(a.t||0)-(b.t||0)).map(p=>[brDia(p.data),p.hora||'',p.num,cliP(p)||'Sem cliente',cli(p.cliente).bairro||'',(p.itens||[]).map(i=>nf(i.q,2)+'× '+nomeP(i.r)).join(', '),num(p.subtotal),num(p.desconto),num(p.taxaEntrega),num(p.total),num(p.taxaPagamento),num(p.total)-num(p.taxaPagamento),cadNome('pagamentos',p.pagamento),cadNome('entregas',p.entrega),cadNome('tiposvenda',p.tipoVenda)])}}
  if(t==='cforn'){const cs=await busca('compras','data');const m=somaPor(cs,c=>cadNome('fornecedores',c.fornecedor)||'Sem fornecedor',(o,c)=>{o.n=(o.n||0)+1;o.v=(o.v||0)+num(c.total)});
    cols=['Fornecedor','Compras','Total (R$)'];rows=[...m].map(([k,o])=>[k,o.n,o.v]).sort((a,b)=>b[2]-a[2])}
  if(t==='extrato'){const xs=await busca('extrato','data');cols=['Data','Conta','Descrição','Entrada (R$)','Saída (R$)'];rows=xs.sort((a,b)=>String(a.data).localeCompare(String(b.data))||(a.t||0)-(b.t||0)).map(x=>[brDia(x.data),S.cad.contasfin[x.conta]?.nome||'?',x.desc||'',x.tipo==='sai'?0:num(x.valor),x.tipo==='sai'?num(x.valor):0])}
  if(t==='dtipo'||t==='contas'){const cs=await busca('contas','venc');
    if(t==='dtipo'){const m=somaPor(cs.filter(c=>tipoC(c)==='pagar'),catConta,(o,c)=>{o.n=(o.n||0)+1;o.v=(o.v||0)+num(c.valor);if(c.pago)o.p=(o.p||0)+num(c.valor)});
      cols=['Tipo','Lançamentos','Total (R$)','Já pago (R$)','Falta pagar (R$)'];rows=[...m].map(([k,o])=>[k,o.n,o.v,o.p||0,o.v-(o.p||0)]).sort((a,b)=>b[2]-a[2])}
    else{cols=['Vencimento','Tipo','Descrição','Categoria','Fornecedor / cliente','Forma de pagamento','Valor bruto (R$)','Tarifa (R$)','Valor líquido (R$)','Situação','Pago em','Conta'];
      rows=cs.sort((a,b)=>a.venc.localeCompare(b.venc)).map(c=>{const rc=tipoC(c)==='receber';return [brDia(c.venc),rc?'A receber':'A pagar',c.desc,rc?'':catConta(c),rc?cadNome('clientes',c.cliente):cadNome('fornecedores',c.fornecedor),c.forma||'',num(c.bruto??c.valor),num(c.taxa),num(c.valor),c.pago?(rc?'Recebida':'Paga'):(c.venc<hoje()?'Vencida':'Em aberto'),c.pago?brDia(c.pagoEm):'',S.cad.contasfin[c.contaFin]?.nome||'']})}}
  if(t==='dre'){const ps=(await busca('pedidos','data')).filter(p=>p.status!=='cancelado');const cs=(await busca('contas','venc')).filter(c=>tipoC(c)==='pagar'&&!c.compra);
    const ini=new Date(relSt.de+'T00:00:00').getTime(),fim=new Date(relSt.ate+'T23:59:59').getTime();
    const pe=(await getDocs(query(collection(fs,'movs'),where('t','>=',ini),where('t','<=',fim)))).docs.map(d=>d.data()).filter(m=>m.tipo==='perda');
    const M=new Map,g=k=>{if(!M.has(k))M.set(k,{bruta:0,desc:0,tx:0,cmv:0,pe:0,dev:0,br:0,gr:{}});return M.get(k)};
    ps.forEach(p=>{const o=g(p.data.slice(0,7)),ef=efeitoP(p);if(ef==='brinde'){o.br+=num(p.custo);return}if(ef==='devolucao'){o.dev+=-num(p.total);o.cmv+=num(p.custo);return}o.bruta+=num(p.subtotal)+num(p.taxaEntrega);o.desc+=num(p.desconto);o.tx+=num(p.taxaPagamento);o.cmv+=num(p.custo)});
    pe.forEach(m=>{const o=g(isoDia(new Date(m.t)).slice(0,7));Object.entries(m.ch||{}).forEach(([k,c])=>{if(num(c.d)<0)o.pe+=-num(c.d)*custo(P(k))})});
    cs.forEach(c=>{const o=g(String(c.venc).slice(0,7)),gr=grupoDe(c.cat);o.gr[gr]=(o.gr[gr]||0)+(c.pago&&c.valorPago!=null?num(c.valorPago):num(c.valor))});
    const ms=[...M.keys()].sort(),os=ms.map(k=>M.get(k));
    const L=[];const lin=(nome,f)=>{const v=os.map(f);L.push([nome,...v,v.reduce((a,b)=>a+b,0)])};
    const liq=o=>o.bruta-o.desc-o.dev-o.tx-(o.gr.imp||0),lb=o=>liq(o)-o.cmv-o.pe-o.br,desp=o=>Object.entries(o.gr).filter(([k])=>k!=='imp').reduce((a,[,v])=>a+v,0);
    lin('Receita bruta de vendas',o=>o.bruta);lin('(−) Descontos dados',o=>-o.desc);if(os.some(o=>o.dev))lin('(−) Devoluções',o=>-o.dev);lin('(−) Taxas da maquininha',o=>-o.tx);lin('(−) '+DRE_G.imp,o=>-(o.gr.imp||0));
    lin('= Receita líquida',liq);lin('(−) Custo dos produtos vendidos (CMV)',o=>-o.cmv);lin('(−) Perdas de estoque (estimativa)',o=>-o.pe);if(os.some(o=>o.br))lin('(−) Brindes e cortesias (custo)',o=>-o.br);lin('= Lucro bruto',lb);
    Object.keys(DRE_G).filter(k=>k!=='imp'&&os.some(o=>o.gr[k])).forEach(k=>lin('(−) '+DRE_G[k],o=>-(o.gr[k]||0)));
    lin('= Total de despesas',o=>-desp(o));lin('= RESULTADO DO MÊS (lucro ou prejuízo)',o=>lb(o)-desp(o));
    const rb=os.reduce((a,o)=>a+o.bruta,0);
    cols=['Linha da DRE',...ms.map(k=>k.slice(5)+'/'+k.slice(0,4)+' (R$)'),'Total (R$)','% da receita'];
    rows=os.length?L.map(r=>[...r,rb?nf(r.at(-1)/rb*100,1)+'%':'—']):[]}
  if(t==='lucro'){const ps=(await busca('pedidos','data')).filter(p=>p.status!=='cancelado');const cs=(await busca('contas','venc')).filter(c=>tipoC(c)==='pagar'&&!c.compra);
    const ini=new Date(relSt.de+'T00:00:00').getTime(),fim=new Date(relSt.ate+'T23:59:59').getTime();
    const pe=(await getDocs(query(collection(fs,'movs'),where('t','>=',ini),where('t','<=',fim)))).docs.map(d=>d.data()).filter(m=>m.tipo==='perda');
    const M=new Map,g=k=>{if(!M.has(k))M.set(k,{n:0,v:0,tx:0,c:0,pe:0,d:0});return M.get(k)};
    ps.forEach(p=>{const o=g(p.data.slice(0,7));o.n++;o.v+=num(p.total);o.tx+=num(p.taxaPagamento);o.c+=num(p.custo)});
    pe.forEach(m=>{const o=g(isoDia(new Date(m.t)).slice(0,7));Object.entries(m.ch||{}).forEach(([k,c])=>{if(num(c.d)<0)o.pe+=-num(c.d)*custo(P(k))})});
    cs.forEach(c=>{const o=g(String(c.venc).slice(0,7));o.d+=c.pago&&c.valorPago!=null?num(c.valorPago):num(c.valor)});
    cols=['Mês','Pedidos','Vendas (R$)','Taxas da maquininha (R$)','Custo dos produtos vendidos (R$)','Perdas (R$)','Despesas (R$)','Lucro real (R$)','Margem'];
    rows=[...M].sort((a,b)=>a[0].localeCompare(b[0])).map(([k,o])=>{const l=o.v-o.tx-o.c-o.pe-o.d;return [k.slice(5)+'/'+k.slice(0,4),o.n,o.v,o.tx,o.c,o.pe,o.d,l,o.v?nf(l/o.v*100,1)+'%':'—']})}
  if(t==='varop'){const ini=new Date(relSt.de+'T00:00:00').getTime(),fim=new Date(relSt.ate+'T23:59:59').getTime();
    const ms=(await getDocs(query(collection(fs,'movs'),where('t','>=',ini),where('t','<=',fim)))).docs.map(d=>d.data()).filter(m=>m.tipo==='producao'&&m.prev);
    const g=new Map;ms.forEach(m=>{const pid=m.prod||Object.keys(m.ch||{}).find(k=>m.ch[k].d>0);Object.entries(m.prev).forEach(([k,pv])=>{const key=pid+'|'+k;const o=g.get(key)||{pid,k,n:0,pv:0,re:0,cr:0,cp:0};o.n++;o.pv+=num(pv);o.re+=Math.abs(num(m.ch?.[k]?.d));const c=num(m.cu?.[k]);o.cp+=num(pv)*c;o.cr+=Math.abs(num(m.ch?.[k]?.d))*c;g.set(key,o)})});
    cols=['Produto','Insumo','OPs','Previsto pela ficha','Usado de verdade','Diferença','Diferença (%)','Diferença em R$ (R$)'];
    rows=[...g.values()].map(o=>{const un=P(o.k)?.un||'';const d=o.re-o.pv;return [nomeP(o.pid),nomeP(o.k),o.n,fmtQ(o.pv,un),fmtQ(o.re,un),(d>0?'+':d<0?'−':'')+fmtQ(Math.abs(d),un),(o.pv?(d>0?'+':'')+nf(d/o.pv*100,1):'0')+'%',o.cr-o.cp]}).sort((a,b)=>Math.abs(b[7])-Math.abs(a[7]))}
  if(t==='estoque'){cols=['Produto','Tipo','Categoria','Unidade','Estoque','Mínimo','Custo unitário (R$)','Valor em estoque (R$)','Situação'];
    rows=lista(S.prod).filter(p=>p.tipo!=='kit').map(p=>[p.nome,TIPOP[p.tipo],p.cat||'',p.un,num(p.estoque),num(p.min),custo(p),num(p.estoque)*custo(p),baixo(p)?'Baixo':'OK'])}
  if(t==='clientes'){cols=['Nome','Telefone','CEP','Rua','Número','Complemento','Bairro','Cidade','UF'];rows=lista(S.cad.clientes).map(c=>[c.nome,c.tel||'',c.cep||'',c.rua||c.end||'',c.num||'',c.comp||'',c.bairro||'',c.cidade||'',c.uf||''])}
  const money=cols.map(c=>/\(R\$\)/.test(c));const qty=cols.map(c=>/^(Pedidos|Quantidade|Compras|Lançamentos|Estoque|Mínimo)$/.test(c));
  if(rows.length&&money.some(Boolean)&&t!=='dre')tot=cols.map((c,i)=>i===0?'Total':money[i]&&!/médio|unitário/i.test(c)?rows.reduce((a,r)=>a+num(r[i]),0):qty[i]&&!/Estoque|Mínimo/.test(c)?rows.reduce((a,r)=>a+num(r[i]),0):'');
  return {cols,rows,tot,money}}
const celula=(v,m)=>typeof v==='number'?(m?brl(v):nf(v,2)):esc(v);
const rmSt={mes:hoje().slice(0,7),res:null,load:false};
async function carregaResumo(){rmSt.load=true;render();try{const ini=rmSt.mes+'-01',fim=isoDia(new Date(+rmSt.mes.slice(0,4),+rmSt.mes.slice(5,7),0)),pm=addMes(ini,-1),pfim=isoDia(new Date(+pm.slice(0,4),+pm.slice(5,7),0));
  const get=async(a,b)=>(await getDocs(query(collection(fs,'pedidos'),where('data','>=',a),where('data','<=',b)))).docs.map(d=>d.data()).filter(p=>p.status!=='cancelado');
  const [ps,pa]=await Promise.all([get(ini,fim),get(pm,pfim)]);
  const sum=l=>{const n=l.filter(p=>efeitoP(p)==='normal');const v=l.reduce((a,p)=>a+num(p.total),0),tx=l.reduce((a,p)=>a+num(p.taxaPagamento),0),c=l.reduce((a,p)=>a+num(p.custo),0);return {n:n.length,v,tx,c,luc:v-tx-c,tk:n.length?n.reduce((a,p)=>a+num(p.total),0)/n.length:0}};
  const prod={},pg={},pgl={},dia={},hr={},tv={},diaB={};pa.forEach(p=>{const k=+p.data.slice(8);diaB[k]=(diaB[k]||0)+num(p.total)});ps.forEach(p=>{const h=parseInt(p.hora||'');if(h>=0)hr[h]=(hr[h]||0)+num(p.total);const kt=cadNome('tiposvenda',p.tipoVenda)||'Sem tipo';tv[kt]=(tv[kt]||0)+num(p.total);(p.itens||[]).forEach(i=>{const o=prod[i.r]||(prod[i.r]={q:0,v:0});o.q+=num(i.q);o.v+=num(i.q)*num(i.p)});const k=cadNome('pagamentos',p.pagamento)||'—';pg[k]=(pg[k]||0)+num(p.total);const bl=pgl[k]??={v:0,tx:0};bl.v+=num(p.total);bl.tx+=num(p.taxaPagamento);dia[p.data]=(dia[p.data]||0)+num(p.total)});
  const dsp={};Object.values(S.contas).filter(c=>tipoC(c)==='pagar'&&!c.compra&&c.venc>=ini&&c.venc<=fim).forEach(c=>{const g=grupoDe(c.cat);dsp[g]=(dsp[g]||0)+num(c.valor)});
  rmSt.res={a:sum(ps),b:sum(pa),prod:Object.entries(prod).sort((x,y)=>y[1].v-x[1].v).slice(0,8),pg:Object.entries(pg).sort((x,y)=>y[1]-x[1]),pgl:Object.entries(pgl).sort((x,y)=>y[1].v-x[1].v),tv:Object.entries(tv).sort((x,y)=>y[1]-x[1]),dsp:Object.entries(dsp).sort((x,y)=>y[1]-x[1]),hr,dia,diaB,ini,fim}}catch(e){console.error(e);toast('Não deu para carregar o resumo.')}rmSt.load=false;render()}
const GCOR=['#2f2a26','#b5482b','#c99a3d','#6b7f5a','#8a8580','#4f6d8a','#a8655c','#d6cfc6'];
function gBarras(l,cls=''){if(!l.length)return '<p class="muted">Sem dados no período.</p>';const mx=Math.max(...l.map(x=>x[1]),1);return `<div class="gb ${cls}">${l.map(([n,v])=>`<div class="gbr"><span>${esc(n)}</span><div><i style="width:${Math.max(1,v/mx*100)}%"></i></div><b>${brl(v)}</b></div>`).join('')}</div>`}
function gRosca(l){if(!l.length)return '<p class="muted">Sem dados no período.</p>';const tot=l.reduce((a,x)=>a+x[1],0)||1;let ac=0;const top=l.slice(0,6);if(l.length>6)top.push(['Outros',l.slice(6).reduce((a,x)=>a+x[1],0)]);
  const seg=top.map(([n,v],i)=>{const a0=ac/tot*2*Math.PI,a1=(ac+=v)/tot*2*Math.PI,big=a1-a0>Math.PI?1:0,R=50,r=31,c=60;const P1=(A,rr)=>`${(c+rr*Math.sin(A)).toFixed(2)},${(c-rr*Math.cos(A)).toFixed(2)}`;
    if(top.length===1)return `<circle cx="60" cy="60" r="40.5" fill="none" stroke="${GCOR[0]}" stroke-width="19"><title>${esc(n)}: ${brl(v)}</title></circle>`;
    return `<path d="M${P1(a0,R)} A${R},${R} 0 ${big} 1 ${P1(a1,R)} L${P1(a1,r)} A${r},${r} 0 ${big} 0 ${P1(a0,r)}Z" fill="${GCOR[i%8]}" stroke="var(--card)" stroke-width="1.5"><title>${esc(n)}: ${brl(v)}</title></path>`}).join('');
  return `<div class="grs"><svg viewBox="0 0 120 120" role="img">${seg}<text x="60" y="56" text-anchor="middle" class="gt1">total R$</text><text x="60" y="72" text-anchor="middle" class="gt2">${tot>=1e4?nf(tot/1e3,1)+' mil':nf(tot,0)}</text></svg><ul>${top.map(([n,v],i)=>`<li><i style="background:${GCOR[i%8]}"></i><span>${esc(n)}</span><b>${nf(v/tot*100,0)}%</b><small>${brl(v)}</small></li>`).join('')}</ul></div>`}
function gHoras(hr){const ks=Object.keys(hr).map(Number);if(!ks.length)return '<p class="muted">Sem dados no período.</p>';const h0=Math.min(...ks),h1=Math.max(...ks),mx=Math.max(...Object.values(hr),1);const hs=[];for(let h=h0;h<=h1;h++)hs.push(h);
  return `<div class="gcol">${hs.map(h=>`<div title="${h}h: ${brl(hr[h]||0)}"><b>${hr[h]?nf(hr[h],0):''}</b><i style="height:${(hr[h]||0)/mx*100}%"></i><small>${h}h</small></div>`).join('')}</div>`}
function gLinha(r){const [y,m]=rmSt.mes.split('-').map(Number);const nd=new Date(y,m,0).getDate();const hojeD=rmSt.mes===hoje().slice(0,7)?+hoje().slice(8):nd;
  const A=[],B=[];for(let d=1;d<=nd;d++){B.push(r.diaB[d]||0);if(d<=hojeD)A.push(r.dia[rmSt.mes+'-'+String(d).padStart(2,'0')]||0)}
  const mx=Math.max(1,...A,...B);const sm=innerWidth<600,W=sm?380:1000,H=sm?230:230,L=sm?38:46,T=10,Bt=22;const x=d=>L+(d-1)/(Math.max(nd-1,1))*(W-L-8),yv=v=>T+(1-v/mx)*(H-T-Bt);
  const path=l=>l.map((v,i)=>(i?'L':'M')+x(i+1).toFixed(1)+','+yv(v).toFixed(1)).join('');
  const ticks=[0,.5,1].map(f=>`<line x1="${L}" x2="${W-8}" y1="${yv(mx*f)}" y2="${yv(mx*f)}" class="ggl"/><text x="${L-6}" y="${yv(mx*f)+4}" text-anchor="end" class="gax">${nf(mx*f,0)}</text>`).join('');
  const xl=[1,8,15,22,nd].map(d=>`<text x="${x(d)}" y="${H-6}" text-anchor="middle" class="gax">${d}</text>`).join('');
  const pts=A.map((v,i)=>v?`<circle cx="${x(i+1)}" cy="${yv(v)}" r="3" class="gp"><title>${i+1}/${m}: ${brl(v)}</title></circle>`:'').join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="gln" role="img">${ticks}${xl}<path d="${path(B)}" class="g2"/><path d="${path(A)}" class="g1"/>${pts}</svg>`}
function vRelTab(){if(!rmSt.res&&!rmSt.load)setTimeout(carregaResumo,0);const r=rmSt.res;const vr=(a,b)=>b?`<small class="${a>=b?'ok':'bad'}">${a>=b?'▲':'▼'} ${nf(Math.abs(a/b-1)*100,0)}% vs mês anterior</small>`:'';
  const meses=[0,-1,-2].map(k=>addMes(hoje().slice(0,8)+'01',k).slice(0,7));const nm=m=>new Date(m+'-15').toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  const mx=r?Math.max(1,...Object.values(r.dia)):1;
  return hero('Relatórios','Resumo do mês numa tela só. O detalhe fica logo abaixo, se precisar.')+`<div class="wrap"><div class="seg" style="margin-top:12px">${meses.map(m=>`<button data-rmm="${m}" class="${rmSt.mes===m?'on':''}">${nm(m)}</button>`).join('')}</div>
  ${!r?`<div class="panel" style="margin-top:12px"><p class="muted">${rmSt.load?'Carregando…':''}</p></div>`:`<div class="figs" style="margin-top:12px"><div class="fig"><b>${brl(r.a.v)}</b><span>vendido (valor bruto) ${vr(r.a.v,r.b.v)}</span></div><div class="fig"><b>${r.a.tx?'− ':''}${brl(r.a.tx)}</b><span>tarifas das maquininhas e aplicativos</span></div><div class="fig"><b>${brl(r.a.v-r.a.tx)}</b><span>líquido (bruto − tarifas)</span></div><div class="fig"><b>${r.a.n}</b><span>${r.a.n===1?'pedido':'pedidos'} ${vr(r.a.n,r.b.n)}</span></div><div class="fig"><b>${brl(r.a.tk)}</b><span>ticket médio ${vr(r.a.tk,r.b.tk)}</span></div><div class="fig"><b class="${r.a.luc<0?'bad':'ok'}">${brl(r.a.luc)}</b><span>lucro das vendas <span class="tag est">estimativa</span> (vendas − taxas − custo dos produtos; sem despesas) ${vr(r.a.luc,r.b.luc)}</span></div></div>
  <div class="gcard"><div class="gh"><h3>Vendas por dia</h3><span class="lgd"><i class="l1"></i>${esc(nm(rmSt.mes))}<i class="l2"></i>mês anterior</span></div>${gLinha(r)}</div>
  ${r.pgl.length?`<h2>Bruto e líquido por forma de pagamento</h2><div class="tbl"><table><thead><tr><th>Forma de pagamento</th><th class="n">Bruto</th><th class="n">Tarifas</th><th class="n">Líquido</th></tr></thead><tbody>${r.pgl.map(([n,o])=>`<tr><td>${esc(n)}</td><td class="n">${brl(o.v)}</td><td class="n">${brl(o.tx)}</td><td class="n">${brl(o.v-o.tx)}</td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td class="n">${brl(r.a.v)}</td><td class="n">${brl(r.a.tx)}</td><td class="n">${brl(r.a.v-r.a.tx)}</td></tr></tfoot></table></div>`:''}
  <div class="gg">
  <div class="gcard"><h3>Produtos campeões</h3>${gBarras(r.prod.map(([k,o])=>[(P(k)?.nome||'?')+' · '+nf(o.q,0)+'×',o.v]))}</div>
  <div class="gcard"><h3>Vendas por horário</h3>${gHoras(r.hr)}</div>
  <div class="gcard"><h3>Por canal (tipo de venda)</h3>${gRosca(r.tv)}</div>
  <div class="gcard"><h3>Por forma de pagamento</h3>${gRosca(r.pg)}</div>
  <div class="gcard"><h3>Despesas do mês por grupo</h3>${r.dsp.length?gBarras(r.dsp.map(([g,v])=>[(DRE_G[g]||g).replace(/ \(.*/,''),v]),'d'):'<p class="muted">Nenhuma despesa lançada neste mês.</p>'}<small class="muted">Contas a pagar pelo vencimento (sem compras de mercadoria).</small></div>
  </div>
  <p class="help">Para o resultado completo com despesas, veja o relatório "DRE – resultado do mês" logo abaixo.</p>`}
  <h2>Relatório detalhado</h2>${vRelatorios()}</div>`}
function vRelatorios(){const R=relSt,res=R.res,semPer=!REL[R.tipo][1];
  return `<div class="panel"><div class="f2"><label>Relatório<select id="relTipo">${Object.entries(REL).map(([k,[n]])=>`<option value="${k}" ${k===R.tipo?'selected':''}>${n}</option>`).join('')}</select></label></div>
  ${semPer?'<p class="help" style="margin-top:10px">Este relatório mostra a situação de hoje, sem período.</p>':`<div class="f2" style="margin-top:12px"><label>De<input type="date" id="relDe" value="${R.de}"></label><label>Até<input type="date" id="relAte" value="${R.ate}"></label></div>
  <div class="row" style="margin-top:10px">${[['mes','Este mês'],['mesp','Mês passado'],['30','Últimos 30 dias'],['ano','Este ano']].map(([k,n])=>`<button type="button" class="btn s" data-per="${k}">${n}</button>`).join('')}</div>`}
  <div class="row" style="margin-top:14px"><button class="btn p" id="relGo">${R.load?'Gerando…':'Ver relatório'}</button>${res&&res.rows.length?'<button class="btn" id="relCsv">Baixar planilha</button>':''}</div></div>
  ${res?(res.rows.length?`<div class="tbl"><table><thead><tr>${res.cols.map((c,i)=>`<th class="${i?'n':''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${res.rows.slice(0,300).map(r=>`<tr class="${/^=/.test(String(r[0]))?'sb':''}">${r.map((v,i)=>`<td class="${typeof v==='number'?'n':''}">${celula(v,res.money[i])}</td>`).join('')}</tr>`).join('')}</tbody>${res.tot?`<tfoot><tr>${res.tot.map((v,i)=>`<td class="${i?'n':''}">${v===''?'':celula(v,res.money[i])}</td>`).join('')}</tr></tfoot>`:''}</table></div>${res.rows.length>300?`<p class="help">Mostrando 300 de ${res.rows.length} linhas. A planilha tem todas.</p>`:''}`:'<div class="empty">Nada encontrado neste período.</div>'):''}
  <p class="help">A planilha abre no Excel ou no Google Planilhas.</p>`}
function baixaCsv(){const {cols,rows,tot}=relSt.res;const cel=v=>{if(typeof v==='number')return String(Math.round(v*100)/100).replace('.',',');const t=String(v??'');return /[;"\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t};
  const linhas=[cols,...rows,...(tot?[tot]:[])].map(r=>r.map(cel).join(';')).join('\r\n');
  const nome=`${REL[relSt.tipo][0]}${REL[relSt.tipo][1]?` ${relSt.de} a ${relSt.ate}`:` ${hoje()}`}.csv`.replace(/[\\/:*?"<>|]/g,'-');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+linhas],{type:'text/csv;charset=utf-8'}));a.download=nome;document.body.append(a);a.click();a.remove()}
document.addEventListener('change',e=>{const id=e.target.id;if(id==='relTipo'){relSt.tipo=e.target.value;relSt.res=null;render()}if(id==='relDe'){relSt.de=e.target.value;relSt.res=null}if(id==='relAte'){relSt.ate=e.target.value;relSt.res=null}});
document.addEventListener('click',async e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.per){[relSt.de,relSt.ate]=periodo(t.dataset.per);relSt.res=null;render()}
  if(t.id==='relGo'){if(relSt.de>relSt.ate){toast('A data "De" precisa ser antes da data "Até".');return}relSt.load=true;render();try{relSt.res=await geraRel()}catch(err){console.error(err);toast('Não consegui gerar. Confira a internet e tente de novo.')}relSt.load=false;render()}
  if(t.id==='relCsv')baixaCsv()});

function vAjustes(){const sub=(location.hash.split('/')[1]||'');const c=S.cfg,a=aparencia(),ids=S.ideias||[];
  if(!SUBS[sub])return hero('Configurações','Atualize o app, deixe com a sua cara e tire dúvidas.')+`<div class="wrap"><div class="tiles">${Object.entries(SUBS).filter(([k])=>(k!=='zerar'||adm())&&(adm()||!['relatorios','preco','equipe','cardapio','hist','apps'].includes(k))).map(([k,[n,d,i]])=>`<a class="tile" href="#ajustes/${k}"><span class="ti">${ic(i,22)}</span><span><b>${n}${k==='atualizar'&&temNova?' <i class="pill">nova versão</i>':''}</b><small>${d}</small></span><span class="chev">${ic('<path d="M9 6l6 6-6 6"/>',18)}</span></a>`).join('')}</div>
  <div class="conta"><span>Conectada como <b>${esc(S.email)}</b></span><button class="btn s" id="sair">Sair</button></div></div>`;
  if((!adm()&&['relatorios','preco','equipe','cardapio','hist','apps'].includes(sub))||(sub==='zerar'&&!adm())){location.hash='ajustes';return ''}
  const [n,d]=SUBS[sub];
  const back=`<a class="voltar" href="#ajustes">${ic('<path d="M15 6l-6 6 6 6"/>',16)} Configurações</a>`;
  const corpo={
   atualizar:()=>`<div class="panel"><div class="st ${temNova?'novo':''}"><span class="ti">${ic(SUBS.atualizar[2],22)}</span><div><b>${temNova?'Tem uma versão nova do app':'Você está na versão mais nova'}</b><small>${temNova?'Toque em atualizar para começar a usar as novidades.':'Se algo parecer desatualizado, pode atualizar mesmo assim.'}</small></div></div>
    <div class="row" style="margin-top:16px"><button class="btn p" id="btAtualizar">Atualizar agora</button></div>
    <p class="help" style="margin-top:12px">Quando sair uma versão nova, o botão de Configurações ganha uma bolinha vermelha.</p></div>`,
   cores:()=>`<div class="panel"><h3>Tema</h3><div class="seg">${[['auto','Automático'],['light','Claro'],['dark','Escuro']].map(([k,n])=>`<button type="button" data-tema="${k}" class="${a.tema===k?'on':''}">${n}</button>`).join('')}</div>
    <p class="help" style="margin-top:8px">Automático segue o modo claro ou escuro do computador.</p></div>
    <div class="panel"><h3>Cor de fundo</h3>${cores(FUNDOS,a.fundo,'fundo')}<p class="help" style="margin-top:10px">No tema escuro o fundo fica sempre escuro.</p></div>
    <div class="panel"><h3>Cor de destaque</h3><p class="help">Usada nos botões principais e no item escolhido do menu.</p>${cores(DESTAQUES,a.dest,'dest')}</div>
    <div class="panel"><h3>Tela inicial deste aparelho</h3><p class="help">Ex.: o computador da churrasqueira abre direto na Cozinha; o do caixa, no Balcão.</p><select id="meuIni"><option value="">Usar a da minha conta (${esc((TABS_ALL.find(t=>t[0]===(S.inicioMap?.[S.email]||'inicio'))||[,'Início'])[1])})</option>${TABS.map(([k,n])=>`<option value="${k}" ${localStorage.getItem('sj-inicio')===k?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="row"><button type="button" class="btn" id="apPadrao">Voltar ao padrão</button><span class="help">Vale só para este aparelho. Cada pessoa pode deixar do seu jeito.</span></div>`,
   zerar:()=>`<div class="panel"><p style="margin-top:0">Use isto uma vez, para apagar os testes antes de começar a lançar de verdade.</p>
    <div class="f2"><div><b>Vai ser apagado</b><ul style="margin:6px 0 0;padding-left:20px">${ZERAR.map(([,n])=>`<li>${n}</li>`).join('')}</ul></div>
    <div><b>Fica como está</b><ul style="margin:6px 0 0;padding-left:20px"><li>Produtos, fichas técnicas e fotos</li><li>Todos os cadastros (clientes, fornecedores, formas de pagamento, tipos…)</li><li>Cardápio, horários e configurações</li><li>Ideias de melhoria e equipe</li></ul></div></div>
    <label class="chk" style="margin-top:14px"><input type="checkbox" id="zEst" ${zEstV?'checked':''}> Zerar também a quantidade em estoque dos produtos (os produtos continuam cadastrados; só o número do estoque volta a 0 para você fazer a contagem inicial)</label>
    <p class="help">Antes de apagar, o app baixa uma cópia de segurança de tudo para o seu computador.</p>
    <label style="margin-top:10px">Para confirmar, escreva ZERAR<input id="zConf" autocomplete="off" autocapitalize="characters" value="${esc(zConfV)}" placeholder="ZERAR"></label>
    <div class="row" style="margin-top:12px"><button class="btn d" id="btZerar">Baixar cópia e zerar</button></div><p class="help" id="zMsg">${zRes}</p></div>`,
   hist:vHist,
   apps:vApps,
   impressora:vImpressora,
   medidas:vMedidas,
   buzina:vBuzina,
   duvidas:vDuvidas,
   cardapio:vCardCfg,
   relatorios:()=>{setTimeout(()=>{location.hash='relatorios'},0);return ''},
   preco:()=>`<div class="panel"><p class="muted">O app usa esta regra para sugerir o preço de venda dos produtos acabados e kits.</p>
  <div class="seg"><button data-modo="cmv" class="${c.modo!=='markup'?'on':''}">Meta de custo (%)</button><button data-modo="markup" class="${c.modo==='markup'?'on':''}">Multiplicar o custo</button></div>
  <div class="f2" style="margin-top:12px"><label>Meta de custo (%)<input id="cfgCmv" inputmode="decimal" value="${nf(c.cmv,1)}"><small>O custo deve ser no máximo esta parte do preço. Referência geral: 30% a 40%.</small></label>
  <label>Multiplicador<input id="cfgMk" inputmode="decimal" value="${nf(c.markup,2)}"><small>Preço = custo × este número.</small></label></div>
  <div class="row" style="margin-top:12px"><button class="btn p" id="saveCfg">Salvar preço sugerido</button></div></div>`,
   equipe:()=>`<div class="panel"><p style="margin-top:0">Cada pessoa entra com a própria conta Google e vê os mesmos dados. Escolha o tipo de acesso de cada uma.</p>
    <div class="list" style="margin-top:6px">${Object.entries(NIVEIS).map(([k,[n,dd]])=>`<div class="note" style="margin:0"><b>${n}:</b> ${dd}</div>`).join('')}</div></div>
    <div class="panel"><h3>Liberar uma pessoa</h3><div class="f2" style="margin-top:10px"><label>E-mail Google<input id="novoEmail" type="email" placeholder="email@gmail.com"></label><label>Tipo de acesso<select id="novoNivel"><option value="func">Funcionário</option><option value="total">Total</option></select></label></div>
    <div class="row" style="margin-top:12px"><button class="btn p" id="addMail">Liberar acesso</button></div></div>
    <div class="list"><div class="card"><div class="t"><span><b>Dona</b> <span class="tag">Total</span></span><small class="muted">não pode ser removida</small></div>${S.dona?`<div class="row" style="margin-top:6px"><select data-ini="${esc(S.email)}" aria-label="Tela inicial" style="width:auto;min-height:34px;padding:4px 10px;font-size:14px">${TABS_ALL.map(([k,n])=>`<option value="${k}" ${k===(S.inicioMap?.[S.email]||'inicio')?'selected':''}>Abre em: ${n}</option>`).join('')}</select></div>`:''}</div>
    ${S.acesso.map(e=>{const nv=S.niveis[e]||'func';return `<div class="card"><div class="t"><span>${esc(e)}${e===S.email?' <span class="tag">você</span>':''}</span><span class="row" style="flex:none"><select data-nivel="${esc(e)}" aria-label="Tipo de acesso" style="width:auto;min-height:34px;padding:4px 10px;font-size:14px">${Object.entries(NIVEIS).map(([k,[n]])=>`<option value="${k}" ${k===nv?'selected':''}>${n}</option>`).join('')}</select><select data-ini="${esc(e)}" aria-label="Tela inicial" title="Tela que abre primeiro" style="width:auto;min-height:34px;padding:4px 10px;font-size:14px">${TABS_ALL.filter(([k])=>nv==='total'||!SO_ADM.includes(k)).map(([k,n])=>`<option value="${k}" ${k===(S.inicioMap?.[e]||'inicio')?'selected':''}>Abre em: ${n}</option>`).join('')}</select><button class="btn s x" data-rmail="${esc(e)}">Tirar acesso</button></span></div></div>`}).join('')}</div>`,
   ideias:()=>`<div class="panel"><p class="muted" style="margin-top:0">${S.dona?'Aqui aparecem as ideias de toda a equipe. Dê ok nas que forem aprovadas.':'Anote aqui o que pode melhorar no app ou no restaurante. Só você e a dona veem as suas ideias.'}</p>
    <textarea id="ideiaTxt" rows="3" placeholder="Ex.: mostrar o total vendido na semana"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn p" id="addIdeia">Enviar ideia</button></div></div>
    ${S.dona&&ids.length?`<div class="seg" style="margin-top:0">${[['','Todas'],['nova','Aguardando ok'],['ok','Aprovadas'],['feita','Feitas']].map(([k,n])=>`<button type="button" data-fid="${k}" class="${(filtro.id||'')===k?'on':''}">${n} (${k?ids.filter(i=>stId(i)===k).length:ids.length})</button>`).join('')}</div>`:''}
    <div class="list">${ids.filter(i=>!S.dona||!filtro.id||stId(i)===filtro.id).map(i=>{const st=stId(i);return `<div class="card"><div class="t"><span style="${st==='feita'?'text-decoration:line-through;color:var(--soft)':''}">${esc(i.texto)}</span><span class="tag ${st==='ok'?'okt':''}">${{nova:'Aguardando ok',ok:'Aprovada',feita:'Feita'}[st]}</span></div>
      <div class="t"><small class="muted">${esc(i.porNome||i.por||'')}${S.dona&&i.porNome?' · '+esc(i.por):''} · ${brDia(i.dia)}</small><span class="row" style="flex:none">${S.dona?`${st==='nova'?`<button class="btn s p" data-ideia="ok" data-iid="${esc(i.id)}">Dar ok</button>`:''}${st==='ok'?`<button class="btn s" data-ideia="feita" data-iid="${esc(i.id)}">Marcar como feita</button><button class="btn s" data-ideia="nova" data-iid="${esc(i.id)}">Tirar ok</button>`:''}${st==='feita'?`<button class="btn s" data-ideia="ok" data-iid="${esc(i.id)}">Reabrir</button>`:''}`:''}${S.dona||st==='nova'?`<button class="btn s x" data-ideiadel="${esc(i.id)}">Apagar</button>`:''}</span></div></div>`}).join('')||'<div class="empty">Nenhuma ideia aqui.</div>'}</div>`};
  return `<div class="hero"><div class="wrap">${back}<h1>${n}</h1><p>${d}</p></div></div><div class="wrap sub">${corpo[sub]()}</div>`}

/* ================= cardápio digital (site público) ================= */
const linkCard=()=>LINK_CARDAPIO;
function dispVenda(p){if(p.cardEsc===false)return true;const ch=baixaVenda(p.id,1);return Object.entries(ch).every(([k,c])=>{const x=P(k);return !x||x.tipo!=='acabado'||num(x.estoque)+num(c.d)>=-1e-9})}
let cardT=0,cardSujo=false;function agendaCard(){if(!S.ready||!S.cardOk||!S.cfgOk)return;clearTimeout(cardT);cardT=setTimeout(syncCard,2500)}
function syncCard(){if(!S.ready||!S.cardOk||!S.cfgOk)return;const want={};
  lista(S.prod).filter(p=>(p.tipo==='acabado'||p.tipo==='kit')&&num(p.venda)>0&&p.cardapio!==false).forEach(p=>{want[p.id]={nome:p.nome,preco:r2(num(p.venda)),cat:p.cat||'Outros',desc:p.desc||'',porcao:S.rec[p.id]?.porcao||'',disp:dispVenda(p),foto:S.fotos[p.id]?.img||''}});
  const ci=comLoja(S.cfg.card);want._info={whats:ci.whats||'',end:ci.end||'',horario:ci.horas?resumoHoras(ci.horas):ci.horario||'',horas:ci.horas||null,maps:ci.maps||'',pix:ci.pix||'',pgs:lista(S.cad.pagamentos).map(x=>({id:x.id,nome:x.nome,band:x.band||''})),ens:lista(S.cad.entregas).map(x=>({id:x.id,nome:x.nome,taxa:num(x.taxa)})),aviso:ci.aviso||'',aberto:ci.aberto!==false,ag:{...AGPAD,...(ci.ag||{})},cats:lista(S.cad.categorias).map(c=>c.nome)};
  const strip=o=>{const {id,...r}=o||{};return JSON.stringify(Object.keys(r).sort().map(k=>[k,r[k]]))};
  const bt=batch();let n=0;
  for(const[k,v]of Object.entries(want)){if(!S.card[k]||strip(S.card[k])!==strip(v)){bt.set(ref('cardapio/'+k),v);n++}}
  for(const k of Object.keys(S.card))if(!want[k]){bt.delete(ref('cardapio/'+k));n++}
  if(n&&n<450)bt.commit().catch(e=>console.warn('cardápio',e))}
function vCardapio(){const ps=lista(S.prod).filter(p=>(p.tipo==='acabado'||p.tipo==='kit')&&!ehParte(p)).sort((a,b)=>(a.cat||'').localeCompare(b.cat||'')||a.nome.localeCompare(b.nome));
  const st=p=>!num(p.venda)?['muted','Sem preço de venda: não aparece']:p.cardapio===false?['muted','Escondido por você']:!dispVenda(p)?['warn','Acabou no estoque: escondido']:['ok','Aparecendo'];
  return hero('Cardápio digital','O que os clientes veem no link. Preços vêm dos produtos; o que acaba no estoque some sozinho.',`<div class="row"><button class="btn" data-act="precos">Preços por canal</button><a class="btn p" href="${esc(linkCard())}" target="_blank" rel="noopener">Abrir cardápio</a></div>`)+`<div class="wrap sub">${vCardCfg()}
  <div class="panel"><h3>Produtos no cardápio</h3><p class="muted">Ligue ou desligue cada produto. "Sempre mostrar" serve para o que você não controla no estoque (ex.: espeto feito na hora).</p>
  <div class="list">${ps.map(p=>{const [c,t]=st(p);return `<div class="card"><div class="t"><strong>${esc(p.nome)} <span class="tag">${esc(p.cat||'Sem categoria')}</span></strong><span>${num(p.venda)?brl(p.venda):''}</span></div><div class="t"><small class="${c}">${t}</small><span class="row" style="flex:none">${adm()?`<label class="chk" style="margin:0"><input type="checkbox" data-cshow="${esc(p.id)}" ${p.cardapio!==false?'checked':''}> Mostrar</label><label class="chk" style="margin:0"><input type="checkbox" data-csempre="${esc(p.id)}" ${p.cardEsc===false?'checked':''}> Sempre mostrar</label>`:''}</span></div></div>`}).join('')||'<div class="empty">Nenhum produto acabado ou kit ainda.</div>'}</div></div></div>`}
const DIAS=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],DORD=[1,2,3,4,5,6,0];
const HPAD={0:{on:true,t:[{a:'18:00',f:'23:00'}]},1:{on:false,t:[{a:'18:00',f:'23:00'}]},2:{on:true,t:[{a:'18:00',f:'23:00'}]},3:{on:true,t:[{a:'18:00',f:'23:00'}]},4:{on:true,t:[{a:'18:00',f:'23:00'}]},5:{on:true,t:[{a:'18:00',f:'23:00'}]},6:{on:true,t:[{a:'18:00',f:'23:00'}]}};
function horasEditor(h){h=h||HPAD;return `<div class="hrs">${DORD.map(d=>{const x=h[d]||{on:false,t:[{a:'18:00',f:'23:00'}]};const t=x.t&&x.t.length?x.t:[{a:'18:00',f:'23:00'}];return `<div class="hd ${x.on?'on':''}" data-dia="${d}"><label class="sw"><input type="checkbox" data-hon ${x.on?'checked':''}><i></i><b>${DIAS[d]}</b></label><div class="ht">${t.map((p,k)=>`<span class="tp" data-k="${k}"><input type="time" data-ab value="${p.a}" aria-label="Abre"><em>às</em><input type="time" data-fe value="${p.f}" aria-label="Fecha">${k?'<button type="button" class="btn s x" data-hrm>Tirar</button>':''}</span>`).join('')}${t.length<2?'<button type="button" class="btn s" data-hadd>+ 2º horário</button>':''}<span class="fech">Fechado</span></div></div>`}).join('')}</div><div class="row" style="margin:8px 0 6px"><button type="button" class="btn s" id="hCopia">Usar o horário do 1º dia aberto em todos os dias abertos</button></div>`}
function lerHoras(){const o={};document.querySelectorAll('.hd').forEach(el=>{const d=el.dataset.dia;o[d]={on:el.querySelector('[data-hon]').checked,t:[...el.querySelectorAll('.tp')].map(tp=>({a:tp.querySelector('[data-ab]').value,f:tp.querySelector('[data-fe]').value})).filter(p=>p.a&&p.f)}});return o}
const hTxt=v=>{const [h,m]=v.split(':');return +m?`${+h}h${m}`:`${+h}h`};
function resumoHoras(h){const g=[];DORD.forEach(d=>{const x=h[d];const k=x&&x.on&&x.t?.length?x.t.map(p=>hTxt(p.a)+' às '+hTxt(p.f)).join(' e '):'fechado';const l=g.at(-1);if(l&&l.k===k)l.d.push(d);else g.push({k,d:[d]})});
  const ab=n=>DIAS[n].slice(0,3).toLowerCase();return g.filter(x=>x.k!=='fechado').map(x=>(x.d.length>1?`${ab(x.d[0])} a ${ab(x.d.at(-1))}`:ab(x.d[0]))+', '+x.k).join(' · ')||'Sem horário definido'}
const AGPAD={on:true,int:15,ant:30,fim:15,dias:0};
function vCardCfg(){const ci=comLoja(S.cfg.card);const its=Object.entries(S.card).filter(([k])=>k!=='_info');const on=its.filter(([,v])=>v.disp).length;const ab=ci.aberto!==false;const ag={...AGPAD,...(ci.ag||{})};
  const sel=(id,v,ops)=>`<select id="${id}">${ops.map(([x,t])=>`<option value="${x}" ${+v===x?'selected':''}>${t}</option>`).join('')}</select>`;
  return `<div class="panel lojaSt ${ab?'ok':'off'}"><div class="row" style="justify-content:space-between;align-items:center;gap:14px"><div><h3 style="margin:0">${ab?'Restaurante aberto para pedidos':'Restaurante fechado: cardápio sem pedidos'}</h3><p class="muted" style="margin:4px 0 0">${ab?'Os clientes pedem pelo cardápio dentro do horário de funcionamento. Fora do horário, só dá para agendar (se o agendamento estiver ligado).':'Os clientes veem o cardápio, mas não conseguem pedir nem agendar até você abrir de novo.'}</p></div>${adm()?`<button class="btn ${ab?'d':'p'}" id="lojaTg" style="flex:none">${ab?'Fechar restaurante':'Abrir para pedidos'}</button>`:''}</div></div>
  `+`<div class="panel"><h3>Link do cardápio</h3><p class="muted">Mande este link para os clientes (WhatsApp, Instagram). Os preços vêm dos produtos e o que acabou no estoque some sozinho.</p>
  <div class="row"><input readonly value="${esc(linkCard())}" style="flex:1 1 260px"><button class="btn" id="cpCard">Copiar link</button><a class="btn" href="${esc(linkCard())}" target="_blank" rel="noopener">Abrir</a></div>
  <p class="help" style="margin-top:10px">Agora: ${on} ${on==1?'item aparecendo':'itens aparecendo'}${its.length-on?` · ${its.length-on} escondidos porque acabaram`:''}. Para tirar ou colocar um produto, use a lista "Produtos no cardápio" logo abaixo.</p></div>
  <div class="panel" id="cardInfo"><h3>Informações da loja</h3><div class="fg c2"><label>WhatsApp para pedidos<input id="cd_whats" inputmode="tel" value="${esc(ci.whats?fmtTel(ci.whats):'')}" placeholder="(62) 99999-9999"></label></div>
  <div class="grp" style="margin:14px 0 4px">Horário de funcionamento</div><p class="help" style="margin:0 0 8px">Ligue os dias em que abre e escolha o horário. O cardápio mostra sozinho se está aberto ou fechado. Fechamento depois da meia-noite também funciona (ex.: 18:00 às 01:00).</p>
  ${horasEditor(ci.horas)}<div class="fg c2">
  <label>Endereço para retirada<input id="cd_end" value="${esc(ci.end||'')}" placeholder="Rua, número, bairro"></label>
  <label>Localização no mapa (link do Google Maps)<input id="cd_maps" value="${esc(ci.maps||'')}" placeholder="Cole aqui o link de compartilhar do Google Maps"><small>No Google Maps, ache a loja, toque em Compartilhar e copie o link. O cliente vê o botão "Como chegar".</small></label>
  <label>Chave Pix (opcional)<input id="cd_pix" value="${esc(ci.pix||'')}" placeholder="Aparece para quem escolher pagar com Pix"></label>
  <label>Aviso no topo (opcional)<input id="cd_aviso" value="${esc(ci.aviso||'')}" placeholder="Ex.: hoje tem espeto de cupim!"></label></div>
  <div class="grp" style="margin:18px 0 4px">Agendamento de retirada</div><p class="help" style="margin:0 0 8px">Os horários oferecidos ao cliente seguem o horário de funcionamento acima.</p>
  <label class="chk"><input type="checkbox" id="ag_on" ${ag.on?'checked':''}> Permitir que o cliente agende a retirada</label>
  <div class="fg c2"><label>Intervalo entre horários${sel('ag_int',ag.int,[[15,'De 15 em 15 minutos'],[20,'De 20 em 20 minutos'],[30,'De 30 em 30 minutos'],[60,'De 1 em 1 hora']])}</label>
  <label>Tempo mínimo de preparo${sel('ag_ant',ag.ant,[[15,'15 minutos'],[30,'30 minutos'],[45,'45 minutos'],[60,'1 hora'],[90,'1 hora e meia'],[120,'2 horas']])}<small>O primeiro horário oferecido é a partir de agora + este tempo.</small></label>
  <label>Último horário para retirada${sel('ag_fim',ag.fim,[[0,'Até a hora de fechar'],[15,'15 minutos antes de fechar'],[30,'30 minutos antes de fechar'],[60,'1 hora antes de fechar']])}</label>
  <label>Para quais dias pode agendar${sel('ag_dias',ag.dias,[[0,'Só para hoje'],[1,'Hoje e amanhã'],[3,'Até 3 dias à frente'],[7,'Até 7 dias à frente']])}</label></div>
  <div class="row" style="margin-top:12px"><button class="btn p" id="saveCard">Salvar</button></div></div>`}

let zRes='',zConfV='',zEstV=false;
document.addEventListener('input',e=>{if(e.target.id==='zConf')zConfV=e.target.value;if(e.target.id==='balQ'){BAL.q=e.target.value;render()}if(e.target.id==='balObs')BAL.obs=e.target.value});
document.addEventListener('change',e=>{if(e.target.id==='balCli')BAL.cli=e.target.value;if(e.target.id==='autoPr')ligaAuto(e.target.checked)});
/* ---- sem internet ---- */
function netAviso(){let b=$('#netBar');if(!b){b=document.createElement('div');b.id='netBar';b.setAttribute('role','status');document.body.appendChild(b)}b.hidden=navigator.onLine;const sy=$('#sync');if(sy&&!navigator.onLine)sy.textContent='Sem internet · guardando no aparelho';b.textContent='Sem internet. Pode continuar lançando: tudo fica guardado neste aparelho e sobe sozinho quando a internet voltar.'}
addEventListener('offline',netAviso);addEventListener('online',()=>{netAviso();toast('Internet de volta. Enviando o que ficou guardado…')});setTimeout(netAviso,500);
/* ---- histórico da equipe ---- */
const histSt={lim:200,pes:'',itens:null,load:false};
async function carregaHist(){histSt.load=true;render();try{const q=query(collection(fs,'hist'),orderBy('t','desc'),limit(histSt.lim));histSt.itens=(await getDocs(q)).docs.map(d=>d.data())}catch(e){console.error(e);histSt.itens=[];toast('Não deu para carregar o histórico.')}histSt.load=false;render()}
function vHist(){if(!histSt.itens&&!histSt.load){setTimeout(carregaHist,0);return '<div class="panel"><p class="muted">Carregando…</p></div>'}if(histSt.load&&!histSt.itens)return '<div class="panel"><p class="muted">Carregando…</p></div>';
  const its=histSt.itens||[],pes=[...new Map(its.map(x=>[x.por,x.porNome||x.por])).entries()];const l=its.filter(x=>!histSt.pes||x.por===histSt.pes);
  return `<div class="panel"><p class="muted" style="margin-top:0">Tudo o que a equipe salvou, alterou ou apagou no app, do mais novo para o mais antigo.</p>
  <div class="chips"><button class="chip ${!histSt.pes?'on':''}" data-hpes="">Todos</button>${pes.map(([e,n])=>`<button class="chip ${histSt.pes===e?'on':''}" data-hpes="${esc(e)}">${esc(n)}</button>`).join('')}</div>
  <div class="list" style="margin-top:12px">${l.map(x=>`<div class="card"><div class="t"><span>${esc(x.acao)}</span><small class="muted">${new Date(x.t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></div><small class="muted">${esc(x.porNome||x.por)}</small></div>`).join('')||'<div class="empty">Nada registrado ainda.</div>'}</div>
  ${its.length>=histSt.lim?'<div class="row" style="margin-top:10px"><button class="btn" id="histMais">Carregar mais</button></div>':''}</div>`}document.addEventListener('change',e=>{if(e.target.id==='zEst')zEstV=e.target.checked});
async function zerarTudo(est){const b=$('#btZerar'),m=$('#zMsg');b.disabled=true;const sm=t=>{zRes=t;const x=$('#zMsg');if(x)x.textContent=t};
  try{sm('Baixando a cópia de segurança…');const bk={feito:new Date().toISOString(),por:S.email};
    for(const [c] of [...ZERAR,['produtos'],['receitas']]){const q=await getDocs(collection(fs,c));bk[c]=q.docs.map(d=>({id:d.id,...d.data()}))}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(bk)],{type:'application/json'}));a.download='copia-santa-jantinha-'+hoje()+'.json';document.body.appendChild(a);a.click();a.remove();
    let n=0;for(const [c,nm] of ZERAR){const ds=bk[c];for(let i=0;i<ds.length;i+=400){const bt=writeBatch(fs);ds.slice(i,i+400).forEach(d=>bt.delete(doc(fs,c,d.id)));await bt.commit();n+=Math.min(400,ds.length-i);sm(`Apagando ${nm}… (${n} itens apagados)`)}}
    if(est){const ps=bk.produtos.filter(p=>num(p.estoque)!==0);for(let i=0;i<ps.length;i+=400){const bt=writeBatch(fs);ps.slice(i,i+400).forEach(p=>bt.update(doc(fs,'produtos',p.id),{estoque:0}));await bt.commit()}}
    zConfV='';sm(`Pronto! ${n} lançamentos de teste apagados${est?' e estoque zerado':''}. A cópia foi baixada para o seu computador.`);commit(batch(),'Zerou os lançamentos de teste'+(est?' e o estoque':''));toast('Tudo zerado. Pode começar a lançar!')}
  catch(e){console.error(e);sm('Não deu para terminar: '+(e?.message||e)+'. Tente de novo.');b.disabled=false}}

/* ================= diálogos ================= */
const dlg=$('#dlg');
function openDlg(title,body,onMount){dlg.innerHTML=`<div class="dh"><h3>${title}</h3><button type="button" data-close>Fechar</button></div><form class="db" novalidate>${body}</form>`;dlgSujo=false;if(dlgSair.open)dlgSair.close();if(!dlg.open)dlg.showModal();onMount&&onMount(dlg.querySelector('form'));dlg.scrollTop=0}
/* não perder o que foi digitado: com algo preenchido, só fecha depois de salvar ou de confirmar a saída */
let dlgSujo=false,sairPara='',toqueFora=false;
const dlgSair=document.createElement('dialog');dlgSair.id='dlgSair';dlgSair.setAttribute('aria-labelledby','sairT');
dlgSair.innerHTML='<div class="db"><h3 id="sairT" style="margin:0">Sair sem salvar?</h3><p style="margin:0">O que você preencheu ainda não foi salvo. Se sair agora, vai perder tudo desta tela.</p><div class="row"><button type="button" class="btn p" id="sairNao" autofocus>Continuar preenchendo</button><button type="button" class="btn x" id="sairSim">Sair sem salvar</button></div></div>';
document.body.append(dlgSair);
const fechaDlg=dlg.close.bind(dlg);dlg.close=()=>{dlgSujo=false;fechaDlg()};
function pedeSair(href){if(!dlgSujo){dlg.close();if(href)location.hash=href;return}sairPara=href||'';if(!dlgSair.open)dlgSair.showModal()}
const marcaSujo=e=>{if(dlg.open&&e.target.type!=='search'&&dlg.querySelector('form [type=submit]'))dlgSujo=true};
dlg.addEventListener('input',marcaSujo);dlg.addEventListener('change',marcaSujo);
dlg.addEventListener('pointerdown',e=>{toqueFora=e.target===dlg});
dlg.addEventListener('click',e=>{const c=e.target.closest('[data-close]');
  if(c){if(dlgSujo){e.preventDefault();pedeSair(c.getAttribute('href'))}else dlg.close();return}
  if(e.target===dlg){if(toqueFora&&!dlgSujo)dlg.close();return}
  if(e.target.closest('form button[type=button]'))marcaSujo(e)});
/* tecla Esc e botão voltar do celular */
dlg.addEventListener('cancel',e=>{if(e.target===dlg&&dlgSujo){e.preventDefault();pedeSair()}});
dlg.addEventListener('close',e=>{if(e.target!==dlg||dlg.open)return;if(dlgSujo){dlg.showModal();pedeSair();return}dlg.innerHTML=''});
dlgSair.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;dlgSair.close();if(b.id==='sairSim'){dlg.close();if(sairPara)location.hash=sairPara}});
addEventListener('beforeunload',e=>{if(dlg.open&&dlgSujo){e.preventDefault();e.returnValue=''}});

/* ---- buzina: toca sem parar enquanto houver pedido online esperando ----
   Vale por aparelho. Para em todos quando alguém aceita ou recusa; "Silenciar" cala só este aparelho e só
   os pedidos que já chegaram. Com o app aberto em duas janelas, uma só toca (trava do navegador).
   Pedido do iFood e do 99Food fica de fora: quem toca é o Gestor de Pedidos. */
const bzLigada=()=>localStorage.getItem('sj-buzina')!=='0';
let bzTrat='',bzVez=null,bzMinha=false;const tituloApp=document.title;
const bzBar=document.createElement('div');bzBar.id='buz';bzBar.setAttribute('role','alert');bzBar.hidden=true;
function bzLarga(){paraBuzina();bzVez?.abort();bzVez=null;bzMinha=false}
function bzPega(){if(bzVez)return;const ab=bzVez=new AbortController();
  navigator.locks.request('sj-buzina',{signal:ab.signal},()=>new Promise(ok=>{if(ab.signal.aborted)return ok();ab.signal.addEventListener('abort',ok);bzMinha=true;buzina()})).catch(()=>{})}
function buzina(){const on=S.on&&bzLigada();if(on)preparaSom(buzina);
  const mudos=lsj('sj-bz-mudos',[]),esp=on&&S.nuvem.has('encomendas')?encNovos():[],soa=esp.filter(e=>!mudos.includes(e.id)),livre=somLiberado();
  if(soa.length&&livre){bzPega();if(bzMinha){if(soa.some(e=>e.id!==bzTrat))tocaBuzina(true);else paraBuzina()}}else bzLarga();
  document.title=esp.length?`(${esp.length}) Pedido esperando · ${tituloApp}`:tituloApp;
  const vis=soa.filter(e=>e.id!==bzTrat),pai=dlg.open?dlg:document.body;
  const h=vis.length?`<div><b>${vis.length===1?`Pedido online de ${esc(vis[0].nome||'cliente')}`:`${vis.length} pedidos online esperando`}</b><small>${livre?'A buzina para quando alguém aceitar ou recusar.':'O navegador bloqueou o som. Toque em qualquer lugar para liberar.'}</small></div><span class="row"><button type="button" class="btn s" data-bz="ver">Ver pedido</button><button type="button" class="btn s" data-bz="mudo">Silenciar</button></span>`
    :on&&S.ready&&!livre?'<div><b>A buzina dos pedidos está sem som</b><small>Toque em qualquer lugar da tela para ligar.</small></div>':'';
  if(bzBar.dataset.h!==h){bzBar.dataset.h=h;bzBar.innerHTML=h}bzBar.classList.toggle('ped',!!vis.length);bzBar.hidden=!h;
  if(h&&bzBar.parentNode!==pai)pai.prepend(bzBar)}
/* a janela aberta cobre a página: o aviso muda para dentro dela, e volta quando ela fecha */
new MutationObserver(()=>{if(dlg.open?bzBar.parentNode!==dlg:bzBar.parentNode!==document.body)buzina()}).observe(dlg,{childList:true,attributes:true,attributeFilter:['open']});
dlg.addEventListener('close',e=>{if(e.target===dlg&&!dlg.open){bzTrat='';buzina()}});
bzBar.addEventListener('click',e=>{const b=e.target.closest('[data-bz]');if(!b)return;e.stopPropagation();
  if(b.dataset.bz==='mudo'){localStorage.setItem('sj-bz-mudos',JSON.stringify([...lsj('sj-bz-mudos',[]),...encNovos().map(x=>x.id)].slice(-200)));buzina();toast('Buzina silenciada neste aparelho. O pedido continua esperando em Vendas.')}
  else{if(dlg.open){pedeSair('#vendas');return}location.hash='vendas';setTimeout(()=>$('.card.enc.novo')?.scrollIntoView({block:'center'}),150)}});
['pointerup','keydown'].forEach(n=>addEventListener(n,()=>{if(S.on&&bzLigada()&&!somLiberado())preparaSom(buzina)},true));
addEventListener('storage',e=>{if(e.key==='sj-bz-mudos'||e.key==='sj-buzina')buzina()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)buzina()});
document.addEventListener('change',e=>{if(e.target.id!=='bzOn')return;localStorage.setItem('sj-buzina',e.target.checked?'1':'0');buzina();toast(e.target.checked?'Buzina ligada neste aparelho.':'Buzina desligada neste aparelho.')});
document.addEventListener('click',e=>{if(!e.target.closest('#bzTeste'))return;preparaSom(buzina);if(!somTocando())tocaBuzina(false)});
function vBuzina(){return `<div class="panel"><label class="chk" style="margin-top:0"><input type="checkbox" id="bzOn" ${bzLigada()?'checked':''}> Tocar a buzina quando chegar pedido do cardápio online (neste aparelho)</label>
  <p class="help">Ela toca sem parar até alguém da equipe aceitar ou recusar o pedido, em qualquer aparelho.</p>
  <div class="row" style="margin-top:12px"><button type="button" class="btn p" id="bzTeste">Testar buzina</button></div></div>
  <div class="panel"><h3>Para ela não falhar</h3><ul style="margin:8px 0 0;padding-left:20px;display:grid;gap:6px"><li>Deixe o app aberto. Pode ficar atrás de outras janelas, mas não fechado.</li><li>Depois de abrir o app, toque uma vez em qualquer lugar da tela. O navegador só libera o som assim.</li><li>Deixe o volume alto e não deixe o computador ou o celular dormir. No celular, a tela precisa ficar acesa no app.</li></ul>
  <p class="help" style="margin-top:12px">Pedidos do iFood continuam tocando no Gestor de Pedidos do iFood, para não tocar duas vezes.</p></div>`}

/* campos obrigatórios: asterisco e bloqueio do salvar */
const marcaObrig=()=>dlg.querySelectorAll('[required]').forEach(el=>{const lb=el.closest('label');if(lb&&!lb.querySelector('.ast')){const tn=[...lb.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());const w=document.createElement('span');w.textContent=tn?tn.textContent:'';const sp=document.createElement('span');sp.className='ast';sp.textContent=' *';sp.setAttribute('aria-hidden','true');w.append(sp);if(tn)tn.replaceWith(w);else lb.prepend(w)}});
new MutationObserver(marcaObrig).observe(dlg,{childList:true,subtree:true});
const vazio=el=>!String(el.value||'').trim();
dlg.addEventListener('submit',e=>{const f=e.target;const faltam=[...f.querySelectorAll('[required]')].filter(el=>!el.disabled&&el.offsetParent!==null&&vazio(el));
  f.querySelectorAll('.erro').forEach(el=>el.classList.remove('erro'));
  if(faltam.length){e.preventDefault();e.stopImmediatePropagation();faltam.forEach(el=>el.classList.add('erro'));faltam[0].focus();
    const nomes=faltam.map(el=>(el.closest('label')?.firstChild?.textContent||'').replace('*','').trim()).filter(Boolean);toast(`Preencha ${nomes.length===1?'o campo':'os campos'} em vermelho: ${nomes.join(', ')}.`)}},true);
dlg.addEventListener('input',e=>{if(e.target.classList?.contains('erro')&&!vazio(e.target))e.target.classList.remove('erro')});
dlg.addEventListener('change',e=>{if(e.target.classList?.contains('erro')&&!vazio(e.target))e.target.classList.remove('erro')});
const unitOpts=(base,sel)=>(UN[base]||UN.un).map(([u])=>`<option ${u===sel?'selected':''}>${u}</option>`).join('');
const opts=(arr,sel,vazio)=>(vazio!=null?`<option value="">${vazio}</option>`:'')+arr.map(x=>`<option value="${esc(x.id)}" ${x.id===sel?'selected':''}>${esc(x.nome)}</option>`).join('');
const prodOpts=(filtroF,sel,vazio='Escolha…')=>{const g={};lista(S.prod).filter(filtroF).forEach(p=>(g[TIPOP[p.tipo]]??=[]).push(p));return `<option value="">${vazio}</option>`+Object.entries(g).map(([k,ps])=>`<optgroup label="${k}">${ps.map(p=>`<option value="${esc(p.id)}" ${p.id===sel?'selected':''}>${esc(p.nome)}</option>`).join('')}</optgroup>`).join('')};
const qInput=(it,un)=>{const showU=it.u||(un==='kg'&&num(it.q)<1?'g':un==='L'&&num(it.q)<1?'ml':un);return {showU,val:it.r&&num(it.q)?nf(num(it.q)/fac(showU),3):''}};
function pesosList(t){return String(t||'').replace(/,\s+/g,' ').split(/[\s;]+/).map(num).filter(x=>x>0)}
function pesoInfo(t){const p=pesosList(t);if(!p.length)return 'Digite os pesos para ver a média.';const m=p.reduce((a,b)=>a+b,0)/p.length,mn=Math.min(...p),mx=Math.max(...p);return `${p.length} unidades · média ${nf(m,1)} · menor ${nf(mn,1)} · maior ${nf(mx,1)} · diferença de ${nf((mx-mn)/m*100,0)}%`}

/* ---- produto + ficha técnica ---- */
let F=null;
function ingRow(it,n){const p=P(it.r),un=p?.un||'un',{showU,val}=qInput(it,un);
  return `<div class="ing" data-n="${n}"><label>Item<select data-k="r">${prodOpts(x=>x.id!==F.id&&x.tipo!=='kit',it.r)}</select></label>
  <div class="f3"><label>Quantidade<input data-k="q" inputmode="decimal" value="${val}"></label><label>Medida<select data-k="u">${unitOpts(un,showU)}</select></label>
  <label>Fator de correção<input data-k="fc" inputmode="decimal" value="${nf(num(it.fc)||1,2)}"></label><button type="button" class="btn s x del" data-rm="${n}">Remover</button></div>
  ${un!=='un'?`<details class="pesos" ${it.pesos?'open':''}><summary>Pesei várias unidades (usar o peso médio)</summary><label>Pesos, separados por vírgula e espaço<input data-k="pesos" value="${esc(it.pesos||'')}" placeholder="Ex.: 173, 158, 186, 195"></label><p class="help" data-pm>${pesoInfo(it.pesos)}</p><button type="button" class="btn s" data-usepeso="${n}">Usar a média na quantidade</button></details>`:''}
  <small class="muted" data-c>Custo: ${brl(itemCusto(it))}</small></div>`}
function readIng(f){F.itens=[...f.querySelectorAll('.ing')].map(el=>{const r=el.querySelector('[data-k=r]').value,u=el.querySelector('[data-k=u]').value;return {r,u,q:r6(num(el.querySelector('[data-k=q]').value)*fac(u)),fc:num(el.querySelector('[data-k=fc]').value)||1,pesos:el.querySelector('[data-k=pesos]')?.value||''}})}
function custoF(){if(F.tipo==='insumo'||!(F.itens||[]).filter(i=>i.r).length)return num(F.custo);return F.itens.reduce((s,it)=>s+itemCusto(it),0)/(num(F.rend)||1)}
function sumBox(){const ins=F.tipo==='insumo',c=custoF(),v=ins?0:num(F.venda),pc=pct(c,v),sg=sugerido(c),comRec=F.tipo!=='insumo'&&(F.itens||[]).some(i=>i.r);
  return `${comRec?`<div class="l"><span>Custo total da receita</span><b>${brl(F.itens.reduce((s,it)=>s+itemCusto(it),0))}</b></div><div class="l"><span>Rende</span><b>${nf(num(F.rend)||1,2)} ${esc(F.un)}</b></div>`:''}
  <div class="l big"><span>Custo por ${F.tipo==='insumo'?esc(F.un):'unidade'}</span><span>${brl(c)}</span></div>
  ${v?`<div class="l"><span>Preço de venda</span><b>${brl(v)}</b></div><div class="l"><span>Custo representa</span><b class="${pctCls(pc)}">${nf(pc,1)}% do preço</b></div><div class="l"><span>Sobra por unidade (antes de outras despesas)</span><b>${brl(v-c)}</b></div>`:''}
  ${c>0&&!ins?`<div class="l"><span>Preço sugerido ${S.cfg.modo==='markup'?`(custo × ${nf(S.cfg.markup,2)})`:`(meta de ${nf(S.cfg.cmv,0)}%)`}</span><b>${brl(sg)}</b></div><div class="row"><button type="button" class="btn s" id="useSg">Usar preço sugerido</button></div>`:''}`}
async function reduzFoto(file){const url=URL.createObjectURL(file);try{const img=await new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=er;i.src=url});
  const L=Math.min(img.naturalWidth,img.naturalHeight),T=560,c=document.createElement('canvas');c.width=c.height=T;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,T,T);
  x.drawImage(img,(img.naturalWidth-L)/2,(img.naturalHeight-L)/2,L,L,0,0,T,T);
  let q=.78,d=c.toDataURL('image/webp',q);if(!d.startsWith('data:image/webp'))d=c.toDataURL('image/jpeg',q);while(d.length>140000&&q>.35){q-=.1;d=c.toDataURL(d.startsWith('data:image/webp')?'image/webp':'image/jpeg',q)}return d}finally{URL.revokeObjectURL(url)}}
function editProd(id,tipoNovo){
  const p=id?{...P(id)}:{nome:'',tipo:tipoNovo||'insumo',cat:'',un:'un',pago:'',qtdc:1,custo:0,estoque:0,min:0,venda:0,est:false};
  const r=id&&S.rec[id]?clean(S.rec[id]):{rend:1,porcao:'',modo:'',itens:[]};
  F={...p,foto:id?S.fotos[id]?.img||'':'',fotoMudou:false,rend:r.rend,porcao:r.porcao||'',modo:r.modo||'',itens:r.itens||[]};if(F.tipo!=='insumo'&&!F.itens.length)F.itens=[{r:'',q:0,fc:1}];
  const body=()=>{const t=F.tipo;return `
  <div class="seg">${['insumo','acabado','kit'].map(k=>`<button type="button" data-tp="${k}" class="${t===k?'on':''}">${TIPOP[k]}</button>`).join('')}</div>
  <p class="help">${{insumo:'Insumo: o que você compra para usar na produção (carne, arroz, embalagem).',acabado:'Produto acabado: o que você produz a partir dos insumos (espeto montado, arroz pronto) ou compra pronto para revender (refrigerante). Tem estoque.',kit:'Kit: combinação vendida junto, como a jantinha. Não tem estoque próprio; na venda, sai do estoque de cada item.'}[t]}</p>
  <label>Nome<input name="nome" required value="${esc(F.nome)}" placeholder="Ex.: ${t==='insumo'?'Alcatra':t==='acabado'?'Espeto de medalhão':'Jantinha simples'}"></label>
  <div class="f2"><label>Categoria<select name="cat" required>${optsLista(lista(S.cad.categorias).filter(c=>c.tipo===t).map(c=>c.nome),F.cat)}</select><small><a href="#cadastros" data-close>Cadastrar categoria</a></small></label>
  ${t!=='kit'?`<label>Unidade de controle<select name="un">${['kg','L','un'].map(u=>`<option value="${u}" ${u===F.un?'selected':''}>${({kg:'Quilo (kg)',L:'Litro (L)',un:'Unidade (un)'})[u]}</option>`).join('')}</select></label>`:''}</div>
  ${t==='insumo'||(t==='acabado'&&!F.itens.some(i=>i.r))?`<div class="f2"><label>Paguei (R$)<input name="pago" ${t==='insumo'?'required':''} inputmode="decimal" value="${num(F.pago??F.custo)?nf(num(F.pago??F.custo)):''}"></label><label>Por quantos ${esc(F.un)}<input name="qtdc" required inputmode="decimal" value="${nf(num(F.qtdc)||1,3)}"></label></div>${t==='acabado'?'<p class="help">Use isto só se você compra pronto. Se você produz, preencha a ficha técnica abaixo.</p>':''}`:''}
  ${t!=='kit'?`<div class="f2"><label>Estoque atual (${esc(F.un)})<input name="estoque" inputmode="decimal" value="${nf(F.estoque,3)}"></label><label>Estoque mínimo (${esc(F.un)})<input name="min" inputmode="decimal" value="${nf(F.min,3)}"><small>Abaixo disso, avisa no Início.</small></label></div>`:''}
  ${t!=='insumo'?`<label>Preço de venda (R$)<input name="venda" ${t==='kit'?'required':''} inputmode="decimal" value="${num(F.venda)?nf(F.venda):''}" placeholder="Vazio se não vende sozinho"><small>Preço normal: balcão, WhatsApp e cardápio digital.</small></label>`:''}
  ${t!=='insumo'&&lista(S.cad.tabelas).length?`<div class="grp" style="margin:6px 0 -4px">Preço em outros canais</div><div class="f2">${lista(S.cad.tabelas).map(tb=>{const sg=num(F.venda)?sugCanal(num(F.venda),tb.id):0;return `<label>${esc(tb.nome)} (R$)<input name="pt_${esc(tb.id)}" inputmode="decimal" value="${num(F.precos?.[tb.id])?nf(F.precos[tb.id]):''}" placeholder="${sg?'Sugestão: '+nf(sg):'Vazio = preço normal'}"><small>${num(tb.acr)?`Retirada + ${nf(tb.acr,1)}%${sg?': '+brl(sg):''}. Vazio = usa o preço normal.`:num(tb.taxa)?`Comissão ${nf(tb.taxa,1)}%. `:''}${num(tb.acr)?'':sg&&num(tb.taxa)?`Para sobrar o mesmo que no balcão: ${brl(sg)}.`:'Vazio = usa o preço normal.'}</small></label>`}).join('')}</div>`:''}
  ${t!=='insumo'?`<div class="fotoBox"><div class="fprev" id="fPrev">${F.foto?`<img src="${F.foto}" alt="">`:'<span>Sem foto</span>'}</div><div><b style="font-size:14px">Foto do produto</b><p class="help" style="margin:2px 0 8px">Aparece no cardápio digital. Tire do celular ou escolha um arquivo; o app diminui a foto sozinho.</p><div class="row"><label class="btn s" style="margin:0;cursor:pointer">${F.foto?'Trocar foto':'Escolher foto'}<input type="file" accept="image/*" id="fFoto" hidden></label>${F.foto?'<button type="button" class="btn s x" id="fTira">Tirar foto</button>':''}</div></div></div>`:''}
  ${t!=='insumo'?`<label class="chk"><input type="checkbox" name="card" ${F.cardapio!==false?'checked':''}> Mostrar no cardápio digital (quando tiver preço de venda)</label><label class="chk"><input type="checkbox" name="cardesc" ${F.cardEsc!==false?'checked':''}> Esconder do cardápio quando acabar no estoque</label><label>Descrição no cardápio (opcional)<input name="desc" value="${esc(F.desc||'')}" placeholder="Ex.: alcatra macia com farofa da casa"></label>`:''}
  ${t!=='kit'?`<label>Validade (dias depois de comprar ou produzir)<input name="vdias" inputmode="numeric" value="${num(F.vdias)||''}" placeholder="Deixe vazio se não vence"><small>Usado para sugerir a data de validade dos lotes.</small></label>`:''}
  ${t!=='insumo'?`<div class="grp" style="margin:4px 0 0">${t==='kit'?'Itens do kit':'Ficha técnica (conversão dos insumos)'}</div>
  <div class="f2"><label>${t==='kit'?'Rende (kits)':'Rende quantos '+esc(F.un)}<input name="rend" inputmode="decimal" value="${nf(num(F.rend)||1,3)}"><small>${t==='kit'?'Normalmente 1.':'Quanto do produto sai desta receita.'}</small></label><label>Tamanho da porção<input name="porcao" value="${esc(F.porcao)}" placeholder="Ex.: 150 g"></label></div>
  <p class="help">Quantidade limpa, pronta para usar. Fator de correção cobre perdas (casca, osso, gordura): 1 = sem perda.</p>
  <div id="ings" class="list">${F.itens.map(ingRow).join('')}</div><div class="row"><button type="button" class="btn" id="addIng">+ Item</button></div>`:''}
  <div class="sum" id="sum">${sumBox()}</div>
  ${t==='acabado'?`<label>Modo de preparo (opcional)<textarea name="modo">${esc(F.modo)}</textarea></label>`:''}
  <label class="chk"><input type="checkbox" name="est" ${F.est?'checked':''}> Valores estimados (ainda não são os reais)</label>
  <div class="row"><button class="btn p" type="submit">Salvar</button>${id?`<button type="button" class="btn" id="dupP">Duplicar</button><button class="btn x" type="button" id="delP">Excluir</button>`:''}</div>`};
  const head=f=>{F.nome=f.nome.value;F.cat=f.cat.value;if(f.un)F.un=f.un.value;if(f.pago){F.pago=num(f.pago.value);F.qtdc=num(f.qtdc.value)||1}if(f.estoque){F.estoque=num(f.estoque.value);F.min=num(f.min.value)}F.venda=f.venda?num(f.venda.value):0;F.precos={...(F.precos||{})};f.querySelectorAll('[name^=pt_]').forEach(el=>{const k=el.name.slice(3);if(num(el.value)>0)F.precos[k]=num(el.value);else delete F.precos[k]});if(f.rend){F.rend=num(f.rend.value)||1;F.porcao=f.porcao.value}if(f.modo)F.modo=f.modo.value;F.est=f.est.checked;if(f.card)F.cardapio=f.card.checked;if(f.cardesc)F.cardEsc=f.cardesc.checked;if(f.desc)F.desc=f.desc.value;if(f.vdias)F.vdias=Math.max(0,Math.round(num(f.vdias.value)));if(F.pago!=null&&(F.tipo==='insumo'||!F.itens.some(i=>i.r)))F.custo=num(F.pago)/(num(F.qtdc)||1)};
  const mount=f=>{
    const refresh=()=>{head(f);if(f.querySelector('#ings'))readIng(f);f.querySelectorAll('.ing').forEach((el,n)=>{el.querySelector('[data-c]').textContent='Custo: '+brl(itemCusto(F.itens[n]));const pm=el.querySelector('[data-pm]');if(pm)pm.textContent=pesoInfo(F.itens[n].pesos)});$('#sum').innerHTML=sumBox()};
    const redraw=()=>{refresh();f.innerHTML=body()};
    f.addEventListener('input',e=>{if(e.target.dataset.k==='r')return;refresh()});
    f.addEventListener('change',async e=>{if(e.target.id==='fFoto'&&e.target.files[0]){refresh();try{F.foto=await reduzFoto(e.target.files[0]);F.fotoMudou=true;f.innerHTML=body();toast('Foto pronta. Toque em Salvar.')}catch(_){toast('Não deu para ler essa imagem.')}return}})
    f.addEventListener('change',e=>{if(e.target.id==='fFoto')return;if(e.target.dataset.k==='r'){refresh();const n=+e.target.closest('.ing').dataset.n;F.itens[n].u='';F.itens[n].q=0;e.target.closest('.ing').outerHTML=ingRow(F.itens[n],n);refresh()}else if(e.target.name==='un'){redraw()}});
    f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.tp){refresh();F.tipo=b.dataset.tp;if(F.tipo==='kit')F.un='un';if(F.tipo!=='insumo'&&!F.itens.length)F.itens=[{r:'',q:0,fc:1}];f.innerHTML=body()}
      else if(b.dataset.rm!=null){refresh();F.itens.splice(+b.dataset.rm,1);$('#ings').innerHTML=F.itens.map(ingRow).join('');refresh()}
      else if(b.id==='addIng'){refresh();F.itens.push({r:'',q:0,fc:1});$('#ings').insertAdjacentHTML('beforeend',ingRow(F.itens.at(-1),F.itens.length-1));$('#ings .ing:last-child select').focus()}
      else if(b.dataset.usepeso!=null){const el=b.closest('.ing'),p=pesosList(el.querySelector('[data-k=pesos]').value);if(!p.length){toast('Digite os pesos primeiro.');return}el.querySelector('[data-k=q]').value=nf(p.reduce((a,c)=>a+c,0)/p.length,1);refresh();toast('Média colocada na quantidade.')}
      else if(b.id==='fTira'){refresh();F.foto='';F.fotoMudou=true;f.innerHTML=body()}
      else if(b.id==='useSg'){refresh();f.venda.value=nf(sugerido(custoF()));refresh()}
      else if(b.id==='dupP'){refresh();const c=clean(F);c.id='';c.nome=F.nome+' (cópia)';c.estoque=0;dlg.close();F=c;openDlg('Novo produto',body(),mount);dlgSujo=true}
      else if(b.id==='delP'){const usado=lista(S.prod).filter(x=>(S.rec[x.id]?.itens||[]).some(i=>i.r===id));if(usado.length){toast('Usado em: '+usado.map(x=>x.nome).join(', ')+'. Tire de lá antes.');return}confirmBtn(b,()=>{const bt=batch();bt.delete(ref('produtos/'+id));bt.delete(ref('receitas/'+id));commit(bt,'Produto excluído.');dlg.close()})}});
    f.addEventListener('submit',e=>{e.preventDefault();refresh();if(!F.nome.trim()){f.nome.focus();toast('Dê um nome ao produto.');return}
      const k=F.id||newId('produtos');const comRec=F.tipo!=='insumo'&&F.itens.some(i=>i.r);
      const pd={id:k,nome:F.nome.trim(),tipo:F.tipo,cat:F.cat.trim(),un:F.tipo==='kit'?'un':F.un,pago:num(F.pago),qtdc:num(F.qtdc)||1,custo:comRec?r2(custoF()*1e4)/1e4:num(F.custo),estoque:F.tipo==='kit'?0:num(F.estoque),min:F.tipo==='kit'?0:num(F.min),venda:F.tipo==='insumo'?0:num(F.venda),est:!!F.est,cardapio:F.cardapio!==false,cardEsc:F.cardEsc!==false,desc:String(F.desc||'').trim(),vdias:F.tipo==='kit'?0:num(F.vdias),precos:F.tipo==='insumo'?{}:(F.precos||{})};
      const bt=batch();bSet(bt,'produtos/'+k,pd);if(F.fotoMudou){if(F.foto)bSet(bt,'fotos/'+k,{id:k,img:F.foto,t:Date.now()});else if(S.fotos[k])bt.delete(ref('fotos/'+k))}
      if(F.tipo!=='insumo')bSet(bt,'receitas/'+k,{id:k,rend:num(F.rend)||1,porcao:F.porcao||'',modo:F.modo||'',itens:F.itens.filter(i=>i.r)});else if(S.rec[k])bt.delete(ref('receitas/'+k));
      commit(bt,'Produto salvo.');dlg.close()});
  };
  openDlg(id?'Produto':'Novo produto',body(),mount);
}

/* ---- preços por canal (retirada, iFood, 99Food lado a lado) ---- */
const ACR_PAD={ifood:27,'99food':12};
function openPrecos(){if(!['produtos','tabelas','tiposvenda'].every(k=>S.nuvem.has(k))){toast('Ainda carregando os dados. Confira a internet e tente de novo.');return}
  const tabs=lista(S.cad.tabelas),canalDe=t=>Object.keys(CANAL_RE).find(k=>CANAL_RE[k].test(t.nome));
  const cols=tabs.map(t=>({id:t.id,nome:t.nome,canal:canalDe(t),acr:num(t.acr)||(num(t.taxa)?0:ACR_PAD[canalDe(t)]||0)}));
  Object.keys(CANAL).filter(k=>!cols.some(c=>c.canal===k)).forEach(k=>cols.push({id:S.cad.tabelas[k]?newId('tabelas'):k,nome:CANAL[k],canal:k,acr:ACR_PAD[k],novo:true}));
  const ps=lista(S.prod).filter(p=>p.tipo!=='insumo'&&!ehParte(p)),g={};ps.forEach(p=>(g[p.cat||'Outros']??=[]).push(p));
  if(!ps.length){toast('Cadastre primeiro os produtos que você vende.');return}
  const fx=v=>num(v)?num(v).toFixed(2).replace('.',','):'';
  const cel=(p,k,nome,v)=>`<label><span>${esc(nome)}</span><input data-pc="${esc(k)}" inputmode="decimal" autocomplete="off" aria-label="${esc(nome+': '+p.nome)}" value="${fx(v)}"></label>`;
  openDlg('Preços por canal',`<p class="help">Retirada é o preço normal: balcão, WhatsApp e cardápio digital. Em cinza aparece o preço sugerido; ele só vale depois de preenchido e salvo. Canal vazio usa o preço de retirada. Partes de outro produto (ex.: o arroz da jantinha) não aparecem aqui.</p>
  <div class="f2">${cols.map(c=>`<label>${esc(c.nome)}: acréscimo sobre a retirada (%)<input data-acr="${esc(c.id)}" inputmode="decimal" value="${c.acr?nf(c.acr):''}" placeholder="0"></label>`).join('')}</div>
  <div class="row"><button type="button" class="btn" id="pcVaz">Preencher os vazios</button><button type="button" class="btn" id="pcTudo">Recalcular todos</button></div>
  <p class="help">Conta: retirada + acréscimo, arredondado para cima e terminando em ,90.</p>
  <div class="pcs" style="--n:${cols.length+1}"><div class="pch" aria-hidden="true"><span>Produto</span><span>Retirada</span>${cols.map(c=>`<span>${esc(c.nome)}</span>`).join('')}</div>
  ${Object.keys(g).sort((a,b)=>a.localeCompare(b,'pt-BR')).map(k=>`<div class="grp">${esc(k)}</div>${g[k].map(p=>`<div class="pcr" data-pp="${esc(p.id)}"><b>${esc(p.nome)}</b>${cel(p,'',"Retirada",p.venda)}${cols.map(c=>cel(p,c.id,c.nome,p.precos?.[c.id])).join('')}<small class="warn" hidden></small></div>`).join('')}`).join('')}</div>
  <p class="note" style="margin:0">Mudar o preço aqui não muda no portal do iFood nem no do 99Food. Altere lá também.</p>
  <div class="row pcf"><button class="btn p" type="submit">Salvar preços</button><small class="muted" id="pcN"></small></div>`,f=>{
    const acr=id=>num([...f.querySelectorAll('[data-acr]')].find(e=>e.dataset.acr===id).value),linhas=[...f.querySelectorAll('.pcr')],inp=(l,k)=>[...l.querySelectorAll('[data-pc]')].find(e=>e.dataset.pc===k);
    const sug=(l,c)=>acr(c.id)>0?comAcr(num(inp(l,'').value),acr(c.id)):0;
    const pinta=()=>{let vz=0;linhas.forEach(l=>{const v=num(inp(l,'').value),ab=[];cols.forEach(c=>{const e=inp(l,c.id),s=sug(l,c);e.placeholder=s?fx(s):'';if(v&&!num(e.value))vz++;if(v&&num(e.value)&&num(e.value)<v)ab.push(c.nome)});
      const w=l.querySelector('small.warn');w.hidden=!ab.length;w.textContent=ab.length?`Mais barato que a retirada: ${ab.join(', ')}.`:''});
      $('#pcN').textContent=vz?`${vz} ${vz===1?'preço vazio usa':'preços vazios usam'} o valor de retirada.`:'Todos os canais com preço.'};
    const enche=tudo=>{let n=0;linhas.forEach(l=>cols.forEach(c=>{const e=inp(l,c.id),s=sug(l,c);if(s&&(tudo||!num(e.value))&&num(e.value)!==s){e.value=fx(s);n++}}));pinta();toast(n?`${n} ${n===1?'preço calculado':'preços calculados'}. Confira e toque em Salvar.`:'Nada para preencher.')};
    pinta();f.addEventListener('input',pinta);
    f.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.id==='pcVaz')enche(false);else if(b?.id==='pcTudo')enche(true)});
    /* Enter passa para o próximo campo, para não salvar sem querer */
    f.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;e.preventDefault();const a=[...f.querySelectorAll('input')];a[a.indexOf(e.target)+1]?.focus()});
    f.addEventListener('submit',e=>{e.preventDefault();const bt=batch();let n=0;
      cols.forEach(c=>{const a=acr(c.id);if(c.novo)bSet(bt,'tabelas/'+c.id,{id:c.id,nome:c.nome,acr:a});else if(a!==num(S.cad.tabelas[c.id]?.acr))bt.update(ref('tabelas/'+c.id),{acr:a});
        /* tipo de venda do canal: sem ele, o pedido lançado à mão não puxa a tabela */
        if(c.canal&&!lista(S.cad.tiposvenda).some(t=>t.tabela===c.id)){const t=lista(S.cad.tiposvenda).find(t=>CANAL_RE[c.canal].test(t.nome));
          if(!t){const k=S.cad.tiposvenda[c.canal]?newId('tiposvenda'):c.canal;bSet(bt,'tiposvenda/'+k,{id:k,nome:c.nome,efeito:'normal',tabela:c.id})}else if(!S.cad.tabelas[t.tabela])bt.update(ref('tiposvenda/'+t.id),{tabela:c.id})}});
      linhas.forEach(l=>{const p=P(l.dataset.pp);if(!p)return;const v=num(inp(l,'').value),pr={...(p.precos||{})};cols.forEach(c=>{const x=num(inp(l,c.id).value);if(x>0)pr[c.id]=x;else delete pr[c.id]});
        const u={};if(v!==num(p.venda))u.venda=v;if(cols.some(c=>num(pr[c.id])!==num(p.precos?.[c.id])))u.precos=pr;if(Object.keys(u).length){bt.update(ref('produtos/'+p.id),u);n++}});
      commit(bt,n?`Preços salvos em ${n} ${n===1?'produto':'produtos'}.`:'Preços por canal salvos.');dlg.close()})})}

/* ---- ordem de produção, perda, contagem ---- */
const peq=u=>u==='kg'?['g',1000]:u==='L'?['ml',1000]:[u,1];
function openOP(pre){const acs=lista(S.prod).filter(p=>p.tipo==='acabado'&&temRec(p));
  if(!acs.length){toast('Cadastre um produto acabado com ficha técnica primeiro.');return}
  let real={},ult='';
  openDlg('Ordem de produção',`<label>Produto acabado<select name="r">${opts(acs,pre||acs[0].id)}</select></label>
  <div class="f2"><label>Quantidade produzida<input name="q" inputmode="decimal" placeholder="0" required></label><label>Medida<input name="un" disabled></label></div>
  <div id="ins"></div><div class="f2"><label>Validade do que foi produzido (opcional)<input type="date" name="val"><small>Vem sugerida pela validade do produto.</small></label><label>Lote<input disabled value="Automático (nº da OP)"></label></div><div class="sum" id="prev"></div><label>Observação (opcional)<input name="obs" placeholder="Ex.: frango veio com mais gordura"></label>
  <div class="row"><button class="btn p" type="submit">Confirmar produção</button></div>`,f=>{
    const prevista=()=>{const p=P(f.r.value),q=num(f.q.value);const ch=q>0?baixaOP(p.id,q):{};const o={};Object.entries(ch).forEach(([k,c])=>{if(c.d<0&&P(k))o[k]=-c.d});return o};
    const montaIns=()=>{const pv=prevista(),ks=Object.keys(pv);const chave=f.r.value+'|'+f.q.value;if(chave===ult)return;ult=chave;
      if(!ks.length){$('#ins').innerHTML='';return}
      $('#ins').innerHTML=`${(()=>{const p=P(f.r.value),q=num(f.q.value);return `<div class="grp" style="margin:0 0 6px">Insumos para ${fmtQ(q,p.un)} de ${esc(p.nome)}</div><p class="help" style="margin-bottom:8px">Os valores abaixo já são o <b>total</b> para toda a produção (não é por unidade), calculado pela ficha técnica. Só mude se usou uma quantidade diferente. Exemplo: a ficha prevê 1 kg de frango e sobraram 118 g, então coloque 0,882 kg. Até 1.000 g fica em gramas; acima disso, em kg. A sobra continua no estoque.</p>`})()}
      <div class="opins">${ks.map(k=>{const pr=P(k),[uu,fa]=(pr.un==='kg'||pr.un==='L')&&pv[k]>=1?[pr.un,1]:peq(pr.un);const v=real[k]!=null?real[k]:pv[k];return `<div class="opi"><span><b>${esc(pr.nome)}</b><small>Total previsto pela ficha: ${fmtQ(pv[k],pr.un)}</small></span><label>Total usado (${uu})<input data-real="${esc(k)}" data-fa="${fa}" inputmode="decimal" required value="${String(+(v*fa).toFixed(fa>1?1:3)).replace(".",",")}"></label><small class="dif" data-dif="${esc(k)}"></small></div>`}).join('')}</div>`};
    const lerReal=()=>{f.querySelectorAll('[data-real]').forEach(el=>{const k=el.dataset.real,fa=+el.dataset.fa;real[k]=el.value.trim()===''?null:num(el.value)/fa})};
    const prev=()=>{const p=P(f.r.value);f.un.value=p?.un||'';const q=num(f.q.value);montaIns();lerReal();const pv=prevista();
      f.querySelectorAll('[data-dif]').forEach(el=>{const k=el.dataset.dif,d=num(real[k])-pv[k];el.innerHTML=Math.abs(d)<1e-9?'<span class="muted">igual à ficha</span>':`<span class="${d>0?'bad':'ok'}">${d>0?'+':'−'} ${fmtQ(Math.abs(d),P(k).un)} ${d>0?'a mais':'a menos'} que a ficha</span>`});
      const ct=Object.keys(pv).reduce((a,k)=>a+num(real[k])*custo(P(k)),0),cp=custo(p)*q;
      const falta=Object.keys(pv).filter(k=>num(P(k)?.estoque)-num(real[k])<0);
      $('#prev').innerHTML=q>0?`<div class="l"><span>Entra no estoque</span><b>${esc(p.nome)} +${fmtQ(q,p.un)}</b></div>${adm()?`<div class="l"><span>Custo real desta produção</span><b>${brl(ct)}</b></div><div class="l"><span>Custo unitário real</span><b>${brl(q?ct/q:0)} / ${esc(p.un)}</b></div>${Math.abs(ct-cp)>.005?`<div class="l"><span>Pela ficha seria</span><b class="${ct>cp?'bad':'ok'}">${brl(cp)} (${brl(q?cp/q:0)} / ${esc(p.un)})</b></div>`:''}`:''}${falta.length?`<p class="bad">Atenção: estoque insuficiente de ${esc(falta.map(k=>P(k).nome).join(', '))}. O estoque vai ficar negativo.</p>`:''}`:'<p class="help">Informe a quantidade para ver os insumos.</p>'};
    const sugVal=()=>{const vd=num(P(f.r.value)?.vdias);f.val.value=vd?addDias(hoje(),vd):''};sugVal();
    prev();f.addEventListener('input',prev);f.addEventListener('change',e=>{if(e.target.name==='r'){real={};ult='';sugVal()}prev()});
    f.addEventListener('submit',e=>{e.preventDefault();const p=P(f.r.value),q=num(f.q.value);if(!(q>0)){f.q.focus();toast('Informe a quantidade.');return}
      lerReal();const pv=prevista(),ch={};Object.keys(pv).forEach(k=>{ch[k]={d:-r6(num(real[k]))}});ch[p.id]={d:q};
      const cu=Object.fromEntries(Object.keys(ch).filter(x=>P(x)).map(x=>[x,r6(custo(P(x)))]));const ct=r2(Object.keys(pv).reduce((a,k)=>a+num(real[k])*cu[k],0));
      const bt=batch();bStock(bt,ch);const k=newId('movs');const opNum=Math.max(0,...S.movs.map(m=>num(m.opNum)))+1;
      const md=movDoc('producao',`${p.nome} +${fmtQ(q,p.un)} (consumiu ${chTxt(Object.fromEntries(Object.entries(ch).filter(([,c])=>c.d<0)))})`,ch,{obs:f.obs.value.trim(),id:k,opNum,custo:ct,custoFicha:r2(custo(p)*q),prev:Object.fromEntries(Object.entries(pv).map(([a,b])=>[a,r6(b)])),cu,qtd:q,prod:p.id,val:f.val.value||''});
      {const [lk,ld]=loteDoc(p.id,q,'OP nº '+opNum,f.val.value,'op',k);bSet(bt,'lotes/'+lk,ld)}
      bSet(bt,'movs/'+k,md);commit(bt,'');
      openDlg('Produção confirmada',`<div class="okbox"><span class="okic">✓</span><div><b>OP nº ${opNum} registrada</b><small>O estoque já foi atualizado com o que foi usado de verdade.</small></div></div>${cardOP(md,true)}<div class="row"><button type="button" class="btn p" id="outraOP">Fazer outra produção</button><button type="button" class="btn" data-close>Fechar</button></div>`,g=>g.querySelector('#outraOP').addEventListener('click',()=>openOP(p.id)))})})}
function openAjuste(tipo,pre){const ps=lista(S.prod).filter(p=>p.tipo!=='kit');
  openDlg(tipo==='perda'?'Registrar perda':'Contagem do estoque',`<label>Produto<select name="r">${opts(ps,pre||ps[0]?.id)}</select></label>
  <div class="f2"><label>${tipo==='contagem'?'Quanto tem agora':'Quantidade perdida'}<input name="q" inputmode="decimal" placeholder="0"></label><label>Medida<select name="u"></select></label></div>
  <p class="help" id="prev"></p><label>Observação (opcional)<input name="obs" placeholder="${tipo==='perda'?'Ex.: passou do ponto':''}"></label>
  <div class="row"><button class="btn p" type="submit">Confirmar</button></div>`,f=>{
    const upU=()=>{const p=P(f.r.value);if(p)f.u.innerHTML=unitOpts(p.un,p.un)};
    const prev=()=>{const p=P(f.r.value);if(!p)return;const q=num(f.q.value)*fac(f.u.value);$('#prev').textContent=tipo==='contagem'?`No sistema: ${fmtQ(p.estoque,p.un)}. Diferença: ${fmtQ(q-num(p.estoque),p.un)}`:`Estoque passa para ${fmtQ(num(p.estoque)-q,p.un)}`};
    upU();prev();f.addEventListener('input',prev);f.r.addEventListener('change',()=>{upU();prev()});
    f.addEventListener('submit',e=>{e.preventDefault();const p=P(f.r.value);const qs=f.q.value.trim();const q=num(qs)*fac(f.u.value);if(tipo==='perda'?!(q>0):qs===''){f.q.focus();toast('Informe a quantidade.');return}
      const ch={};add(ch,p.id,tipo==='perda'?-q:r6(q-num(p.estoque)));const bt=batch();if(Object.keys(ch).length)bStock(bt,ch);const k=newId('movs');
      bSet(bt,'movs/'+k,movDoc(tipo,tipo==='perda'?`${p.nome} −${fmtQ(q,p.un)}`:`${p.nome}: era ${fmtQ(p.estoque,p.un)}, contado ${fmtQ(q,p.un)}`,ch,{obs:f.obs.value.trim(),id:k}));commit(bt,'Registrado.');dlg.close()})})}

/* ---- compra ---- */
const optsFin=v=>`<option value="">Não informar</option>${lista(S.cad.contasfin).map(o=>`<option value="${esc(o.id)}" ${o.id===v?'selected':''}>${esc(o.nome)}</option>`).join('')}`;
/* compra paga na hora: entra no Financeiro já paga e, se a conta foi informada, sai do saldo dela */
function contaVista(bt,c,cf,valor=r2(num(c.total)),dt=c.data){const k=newId('contas'),desc=`${cadNome('fornecedores',c.fornecedor)||'Compra'}${c.nota?' · nota '+c.nota:''}`;
  const ct={id:k,tipo:'pagar',forma:c.forma||'',desc,fornecedor:c.fornecedor||'',valor,venc:dt,pago:true,pagoEm:dt,valorPago:valor,pagoPor:S.email,contaFin:cf||'',compra:c.id,criado:Date.now()};
  bSet(bt,'contas/'+k,ct);if(cf)extPago(bt,ct);return k}
const extPago=(bt,c)=>bSet(bt,'extrato/ct_'+c.id,{id:'ct_'+c.id,conta:c.contaFin,tipo:tipoC(c)==='receber'?'ent':'sai',valor:r2(num(c.valorPago)),data:c.pagoEm,desc:(tipoC(c)==='receber'?'Recebido: ':'Pago: ')+c.desc,origem:'conta',ref:c.id,t:Date.now(),por:S.email,porNome:S.nome||S.email});
/* compra a prazo: uma conta a pagar por mês (ja = parcelas anteriores já pagas) */
function contasPrazo(bt,c,valor,n,venc,ja=0){const ks=[],fn=cadNome('fornecedores',c.fornecedor)||'Compra';let resto=valor;
  for(let i=0;i<n;i++){const v=i===n-1?r2(resto):r2(valor/n);resto-=v;const k=newId('contas');ks.push(k);bSet(bt,'contas/'+k,{id:k,tipo:'pagar',forma:c.forma||'',desc:`${fn}${n+ja>1?` (${i+1+ja}/${n+ja})`:''}${c.nota?' · nota '+c.nota:''}`,fornecedor:c.fornecedor||'',valor:v,venc:addMes(venc,i),pago:false,compra:c.id,criado:Date.now()})}
  return ks}
/* na compra paga na hora, a última conta é a do pagamento à vista; as outras pagas são parcelas já quitadas */
const contaAv=c=>{const x=c.pago&&S.contas[(c.contas||[]).at(-1)];return x&&x.pago?x:null};
const parcPagas=c=>contasDe(c).filter(x=>x.pago&&x!==contaAv(c));
function delConta(bt,k){bt.delete(ref('contas/'+k));if(S.contas[k]?.contaFin)bt.delete(ref('extrato/ct_'+k))}
const contasDe=c=>(c.contas||[]).map(k=>S.contas[k]).filter(Boolean);
const semFin=()=>S.compras.filter(c=>c.pago&&num(c.total)>0&&!(c.contas||[]).length);
function sitCompra(c){if(!(num(c.total)>0))return selo('bad','Sem valor')+' não foi para o Financeiro';const cs=contasDe(c);if(!cs.length)return selo('bad','Falta levar')+' ainda não está no Financeiro';
  const ab=cs.filter(x=>!x.pago).sort((a,b)=>a.venc.localeCompare(b.venc));return ab.length?selo(ab[0].venc<hoje()?'bad':ab[0].venc===hoje()?'warn':'inf',ab[0].venc<hoje()?'Vencida':ab[0].venc===hoje()?'Vence hoje':'A pagar')+` ${brl(ab.reduce((s,x)=>s+num(x.valor),0))} · ${ab.length} ${ab.length==1?'parcela':'parcelas'}, ${ab.length==1?'vence':'próxima vence'} ${brDia(ab[0].venc)}`:selo('ok','Paga')+' no Financeiro'}
function verNoFin(pago){filtro.ctipo='pagar';filtro.contas=pago?'pago':'aberto';if(view==='financeiro')render();else location.hash='financeiro'}
function openTrazer(){const cs=semFin();if(!cs.length)return;
  openDlg('Levar compras para o Financeiro',`<p class="help">Estas compras foram pagas na hora e ainda não aparecem no Financeiro. Elas vão entrar em "Pagas", com a data de cada compra. O estoque não muda.</p>
  <div class="sum">${cs.map(c=>`<div class="l"><span>${esc(cadNome('fornecedores',c.fornecedor)||'Sem fornecedor')} · ${brDia(c.data)}</span><b>${brl(c.total)}</b></div>`).join('')}<div class="l big"><span>Total</span><span>${brl(cs.reduce((a,c)=>a+num(c.total),0))}</span></div></div>
  <label>Saiu de qual conta<select name="cfin">${optsFin('')}</select><small>Se escolher uma conta, o total sai do saldo dela. Se o saldo de hoje já está certo, deixe "Não informar".</small></label>
  <div class="row"><button class="btn p" type="submit">Levar para o Financeiro</button></div>`,f=>f.addEventListener('submit',e=>{e.preventDefault();const bt=batch();cs.forEach(c=>bt.update(ref('compras/'+c.id),{contas:[contaVista(bt,c,f.cfin.value)]}));commit(bt,'Compras levadas para o Financeiro.');dlg.close();verNoFin(true)}))}
function openCompra(pre,fornPre){let itens=[{r:pre||'',q:0,u:'',v:0}];const forn=lista(S.cad.fornecedores),falta=Object.values(listaCompras()).flat().sort((a,b)=>a.p.nome.localeCompare(b.p.nome));
  const row=(it,n)=>{const p=P(it.r),un=p?.un||'un';return `<div class="ing" data-n="${n}"><label>Produto<select data-k="r">${prodOpts(x=>x.tipo!=='kit',it.r)}</select></label><div class="f3"><label>Quantidade<input data-k="q" inputmode="decimal" value="${it.q?nf(it.q/fac(it.u||un),3):''}"></label><label>Medida<select data-k="u">${unitOpts(un,it.u||un)}</select></label><label>Valor total (R$)<input data-k="v" inputmode="decimal" value="${it.v?nf(it.v):''}"></label><button type="button" class="btn s x del" data-rm="${n}">Remover</button></div><details class="lt" ${it.lote||it.val?'open':''}><summary>Lote e validade (opcional)</summary><div class="f2"><label>Lote (opcional)<input data-k="lote" value="${esc(it.lote||'')}" placeholder="Número do lote na embalagem"></label><label>Validade (opcional)<input type="date" data-k="val" value="${esc(it.val||'')}"></label></div></details><small class="muted" data-c></small></div>`};
  openDlg('Nova compra',`<section class="passo"><h4><i>1</i>De quem você comprou</h4><div class="f2 f3c"><label>Fornecedor<select name="forn" required>${opts(forn,'','Escolha…')}</select><small><a href="#cadastros" data-close>Cadastrar fornecedor</a></small></label><label>Data<input type="date" name="data" required value="${hoje()}"></label>
  <label>Nº da nota<input name="nota" required placeholder="ou: sem nota"></label></div></section>
  <section class="passo"><h4><i>2</i>O que você comprou</h4><div id="its" class="list">${itens.map(row).join('')}</div><div class="row"><button type="button" class="btn" id="addIt">+ Item</button></div>
  ${falta.length?`<details class="falta"><summary>Itens em falta no estoque (${falta.length})</summary><p class="help">Toque só nos que você comprou. Cada um entra na lista de itens acima.</p><div class="row">${falta.map(x=>`<button type="button" class="btn s" data-falta="${esc(x.p.id)}">+ ${esc(x.p.nome)}</button>`).join('')}</div></details>`:''}
  <label class="chk"><input type="checkbox" name="up" checked> Atualizar o custo dos produtos com os preços desta compra</label></section>
  <section class="passo"><h4><i>3</i>Como você pagou</h4>
  <div class="seg"><button type="button" data-pg="prazo" class="on">Vou pagar depois</button><button type="button" data-pg="vista">Já paguei</button></div>
  <label>Forma de pagamento<select name="forma" required>${optsLista(formasCad(),'')}</select><small><a href="#cadastros" data-close>Cadastrar forma de pagamento</a></small></label>
  <div class="f2" id="prz"><label>1º vencimento<input type="date" name="venc" value="${addMes(hoje(),1)}"></label><label>Parcelas (mensais)<input name="parc" inputmode="numeric" value="1"></label></div>
  <label id="pgSaiu" hidden>Saiu de qual conta<select name="cfin">${optsFin(contaTipo('banco')?.id)}</select><small>O valor sai do saldo e aparece no extrato desta conta.</small></label></section>
  <div class="rodape"><div id="tot"></div><button class="btn p big" type="submit">Salvar compra</button></div>`,f=>{if(fornPre&&S.cad.fornecedores[fornPre])f.forn.value=fornPre;
    let pg='prazo';
    const read=()=>{itens=[...f.querySelectorAll('#its .ing')].map(el=>{const u=el.querySelector('[data-k=u]').value;return {r:el.querySelector('[data-k=r]').value,u,q:r6(num(el.querySelector('[data-k=q]').value)*fac(u)),v:num(el.querySelector('[data-k=v]').value),lote:el.querySelector('[data-k=lote]').value.trim(),val:el.querySelector('[data-k=val]').value}})};
    const tot=()=>{read();f.querySelectorAll('#its .ing').forEach((el,n)=>{const it=itens[n],p=P(it.r);el.querySelector('[data-c]').textContent=p&&it.q&&it.v?`Preço por ${p.un}: ${brl(it.v/it.q)} (antes ${brl(custo(p))})`:''});const t=itens.reduce((s,i)=>s+i.v,0),n=Math.max(1,Math.round(num(f.parc.value)||1));
      const cfN=S.cad.contasfin[f.cfin.value]?.nome,ni=itens.filter(i=>i.r&&i.q>0).length;
      $('#tot').innerHTML=`<b>Total ${brl(t)}</b><small>Ao salvar: ${ni?`${ni} ${ni==1?'item entra':'itens entram'} no estoque`:'os itens entram no estoque'} e o valor ${pg==='prazo'?`vai para <b>Financeiro › A pagar</b>${n>1?` (${n} parcelas de ${brl(t/n)})`:''}`:`${cfN?`sai de <b>${esc(cfN)}</b>`:'aparece em <b>Financeiro › Pagas</b>'}`}</small>`};
    const marcaFalta=()=>f.querySelectorAll('[data-falta]').forEach(b=>b.hidden=itens.some(i=>i.r===b.dataset.falta));
    tot();marcaFalta();f.addEventListener('input',tot);
    f.forma.addEventListener('change',()=>{const fp=lista(S.cad.pagamentos).find(x=>x.nome===f.forma.value);if(fp)f.cfin.value=destFp(fp)});
    f.addEventListener('change',e=>{if(e.target.dataset.k==='r'){read();const el=e.target.closest('.ing'),n=+el.dataset.n;itens[n].u='';const vd=num(P(itens[n].r)?.vdias);itens[n].val=vd?addDias(f.data.value||hoje(),vd):'';el.outerHTML=row(itens[n],n);marcaFalta()}tot()});
    f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.falta){read();const vd=num(P(b.dataset.falta)?.vdias),it={r:b.dataset.falta,q:0,u:'',v:0,val:vd?addDias(f.data.value||hoje(),vd):''},n=itens.findIndex(i=>!i.r);if(n>=0)itens[n]={...itens[n],r:it.r,u:'',val:it.val};else itens.push(it);$('#its').innerHTML=itens.map(row).join('');dlgSujo=true;marcaFalta();tot()}
      else if(b.id==='addIt'){read();itens.push({r:'',q:0,u:'',v:0});$('#its').insertAdjacentHTML('beforeend',row(itens.at(-1),itens.length-1))}
      else if(b.dataset.rm!=null){read();itens.splice(+b.dataset.rm,1);$('#its').innerHTML=itens.map(row).join('');marcaFalta();tot()}
      else if(b.dataset.pg){pg=b.dataset.pg;f.querySelectorAll('[data-pg]').forEach(x=>x.classList.toggle('on',x===b));$('#prz').hidden=pg!=='prazo';$('#pgSaiu').hidden=pg!=='vista';tot()}});
    f.addEventListener('submit',e=>{e.preventDefault();read();const its=itens.filter(i=>i.r&&i.q>0);if(!its.length){toast('Adicione pelo menos um item com quantidade.');return}
      const total=r2(its.reduce((s,i)=>s+i.v,0));if(!(total>0)){toast('Informe o valor dos itens. É ele que vai para o Financeiro.');f.querySelector('#its [data-k=v]')?.focus();return}
      const cid=newId('compras'),fornId=f.forn.value,bt=batch(),ch={};
      for(const i of its){add(ch,i.r,i.q);if(f.up.checked&&i.v>0){ch[i.r].p0=num(P(i.r).custo);ch[i.r].p1=r6(i.v/i.q)}}
      for(const[k,c]of Object.entries(ch)){const u={estoque:increment(r6(c.d))};if(c.p1!=null){u.custo=c.p1;u.pago=c.p1;u.qtdc=1}bt.update(ref('produtos/'+k),u)}
      const contas=[];const fn=cadNome('fornecedores',fornId)||'Compra';
      if(pg==='prazo')contas.push(...contasPrazo(bt,{id:cid,fornecedor:fornId,nota:f.nota.value.trim(),forma:f.forma.value},total,Math.max(1,Math.round(num(f.parc.value)||1)),f.venc.value||hoje()));
      const mid=newId('movs'),cp={id:cid,t:Date.now(),data:f.data.value||hoje(),fornecedor:fornId,nota:f.nota.value.trim(),forma:f.forma.value,itens:its,total,pago:pg==='vista',contas,mov:mid,por:S.email},cf=f.cfin.value;
      if(cp.pago)contas.push(contaVista(bt,cp,cf));bSet(bt,'compras/'+cid,cp);
      its.forEach(i=>{const [lk,ld]=loteDoc(i.r,i.q,i.lote||(f.nota.value.trim()?'Nota '+f.nota.value.trim():'Compra'),i.val,'compra',cid);bSet(bt,'lotes/'+lk,ld)});
      bSet(bt,'movs/'+mid,movDoc('compra',`${fn}: ${chTxt(ch)} · ${brl(total)}`,ch,{id:mid,compra:cid}));
      const nP=contas.length,v1=f.venc.value||hoje();commit(bt,'Compra registrada.');dlg.close();
      openDlg('Compra registrada',`<div class="sum"><div class="l"><span>${esc(fn)}</span><b>${brl(total)}</b></div><div class="l"><span>Estoque</span><b>${its.length} ${its.length==1?'item atualizado':'itens atualizados'}</b></div>
      <div class="l"><span>Financeiro</span><b>${cp.pago?`Paga${cf?' · saiu de '+esc(S.cad.contasfin[cf]?.nome||''):''}`:`A pagar · ${nP} ${nP==1?'parcela, vence':'parcelas, a 1ª vence'} ${brDia(v1)}`}</b></div></div>
      <div class="row"><button type="button" class="btn p" id="irFin">Ver no Financeiro</button><button type="button" class="btn" data-close>Fechar</button></div>`,g=>g.querySelector('#irFin').addEventListener('click',()=>{dlg.close();verNoFin(cp.pago)}))})})}
function verCompra(id){const c=S.compras.find(x=>x.id===id);if(!c){toast('Compra antiga: use a Busca para encontrar.');return}const cs=contasDe(c);
  openDlg('Compra',`<div class="sum"><div class="l"><span>Fornecedor</span><b>${esc(cadNome('fornecedores',c.fornecedor)||'Sem fornecedor')}</b></div>${S.cad.fornecedores?.[c.fornecedor]?.razao?`<div class="l"><span>Razão social</span><b>${esc(S.cad.fornecedores[c.fornecedor].razao)}</b></div>`:''}<div class="l"><span>Data</span><b>${brDia(c.data)}</b></div>${c.nota?`<div class="l"><span>Nota</span><b>${esc(c.nota)}</b></div>`:''}
  ${(c.itens||[]).map(i=>{const p=P(i.r);return `<div class="l"><span>${esc(p?.nome||'?')} · ${fmtQ(i.q,p?.un||'')}</span><b>${brl(i.v)}</b></div>`}).join('')}<div class="l big"><span>Total</span><span>${brl(c.total)}</span></div></div>
  ${cs.length?`<div class="grp" style="margin:0">No Financeiro</div><div class="list">${cs.map(x=>cardConta(x,-1)).join('')}</div>`:''}
  <div class="row"><button type="button" class="btn p" id="edPg">Editar pagamento da compra</button><button type="button" class="btn x" id="delC">Excluir compra (desfaz o estoque)</button></div>`,f=>{
    f.querySelector('#edPg').addEventListener('click',()=>{dlg.close();editPagCompra(id)});
    f.querySelector('#delC').addEventListener('click',e=>{if(parcPagas(c).length){toast('Há parcela paga. Desfaça o pagamento antes.');return}confirmBtn(e.target,()=>{const m=S.movs.find(x=>x.id===c.mov);const ch={};(c.itens||[]).forEach(i=>add(ch,i.r,i.q));const bt=batch();bStock(bt,m?.ch||ch,-1,true);(c.contas||[]).forEach(k=>delConta(bt,k));bt.delete(ref('compras/'+c.id));if(c.mov)bt.delete(ref('movs/'+c.mov));commit(bt,'Compra excluída.');dlg.close()})})})}

/* muda só o pagamento: itens, valores, estoque e parcelas já pagas ficam como estão */
function editPagCompra(id){const c=S.compras.find(x=>x.id===id);if(!c)return;const av=contaAv(c),pagas=parcPagas(c),ab=contasDe(c).filter(x=>!x.pago).sort((a,b)=>a.venc.localeCompare(b.venc));
  const jaPg=r2(pagas.reduce((a,x)=>a+num(x.valor),0)),resta=r2(num(c.total)-jaPg);
  if(!(resta>0)){toast(num(c.total)>0?'Todas as parcelas já foram pagas. Toque em "Editar pagamento" ou "Desfazer" na parcela.':'Esta compra está sem valor, não há pagamento para editar.');return}
  let pg=av||(c.pago&&!ab.length)?'vista':'prazo';const cf0=av?av.contaFin||'':contaTipo('banco')?.id;
  openDlg('Editar pagamento da compra',`<div class="sum"><div class="l"><span>${esc(cadNome('fornecedores',c.fornecedor)||'Sem fornecedor')}${c.nota?' · nota '+esc(c.nota):''}</span><b>${brl(c.total)}</b></div>${jaPg?`<div class="l"><span>${pagas.length} ${pagas.length==1?'parcela já paga (não muda)':'parcelas já pagas (não mudam)'}</span><b>${brl(jaPg)}</b></div><div class="l big"><span>Falta pagar</span><span>${brl(resta)}</span></div>`:''}</div>
  <p class="help">Aqui muda só o pagamento. Os itens, os valores e o estoque continuam iguais.</p>
  <div class="seg"><button type="button" data-pg="prazo" class="${pg==='prazo'?'on':''}">A prazo (gera contas a pagar)</button><button type="button" data-pg="vista" class="${pg==='vista'?'on':''}">Já está paga</button></div>
  <label>Forma de pagamento<select name="forma" required>${optsLista(formasCad(),(av||ab[0])?.forma||c.forma||'')}</select></label>
  <div class="f2" id="prz"><label>1º vencimento<input type="date" name="venc" value="${esc(ab[0]?.venc||addMes(hoje(),1))}"></label><label>Parcelas (mensais)<input name="parc" inputmode="numeric" value="${ab.length||1}"></label></div>
  <div class="f2" id="avs"><label>Data do pagamento<input type="date" name="dt" value="${esc(av?.pagoEm||(c.pago?c.data:hoje()))}"></label><label>Saiu de qual conta<select name="cfin">${optsFin(cf0)}</select><small>O valor sai do saldo e aparece no extrato desta conta.</small></label></div>
  <div class="sum" id="tot"></div>
  <div class="row"><button class="btn p" type="submit">Salvar pagamento</button></div>`,f=>{
    const nParc=()=>Math.max(1,Math.min(60,Math.round(num(f.parc.value)||1)));
    const mostra=()=>{f.querySelector('#prz').hidden=pg!=='prazo';f.querySelector('#avs').hidden=pg!=='vista';const n=nParc();f.querySelector('#tot').innerHTML=pg==='prazo'?`<div class="l"><span>${n} ${n==1?'parcela':'parcelas'} de</span><b>${brl(resta/n)}</b></div>`:`<div class="l"><span>Pago</span><b>${brl(av?av.valorPago:resta)}</b></div>`};
    mostra();f.addEventListener('input',mostra);
    f.forma.addEventListener('change',()=>{const fp=lista(S.cad.pagamentos).find(x=>x.nome===f.forma.value);if(fp)f.cfin.value=destFp(fp)});
    f.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b)return;pg=b.dataset.pg;dlgSujo=true;f.querySelectorAll('[data-pg]').forEach(x=>x.classList.toggle('on',x===b));mostra()});
    f.addEventListener('submit',e=>{e.preventDefault();const campo=pg==='prazo'?f.venc:f.dt;if(!campo.value){campo.focus();toast('Informe a data.');return}
      const bt=batch(),c2={...c,forma:f.forma.value},cf=f.cfin.value,manter=pagas.map(x=>x.id);let novas;
      if(pg==='vista'&&av){const ct={...av,forma:c2.forma,pagoEm:f.dt.value,contaFin:cf,pagoPor:S.email};bSet(bt,'contas/'+av.id,ct);if(cf)extPago(bt,ct);else if(av.contaFin)bt.delete(ref('extrato/ct_'+av.id));novas=[av.id]}
      else{(c.contas||[]).filter(k=>!manter.includes(k)).forEach(k=>delConta(bt,k));novas=pg==='vista'?[contaVista(bt,c2,cf,resta,f.dt.value)]:contasPrazo(bt,c2,resta,nParc(),f.venc.value,pagas.length)}
      bt.update(ref('compras/'+c.id),{forma:c2.forma,pago:pg==='vista',contas:[...manter,...novas],pagEdit:Date.now(),pagEditPor:S.email});
      commit(bt,'Pagamento da compra alterado.');dlg.close()})})}

/* ---- conta avulsa ---- */
const EFEITOS={normal:'Venda normal (entra dinheiro)',brinde:'Brinde / cortesia (sai do estoque, sem valor)',devolucao:'Devolução (dinheiro volta ao cliente, entra negativo)'};
const efeitoTV=id=>{const t=S.cad.tiposvenda?.[id];if(!t)return 'normal';return EFEITOS[t.efeito]?t.efeito:/brinde|cortesia/i.test(t.nome)?'brinde':/devolu/i.test(t.nome)?'devolucao':'normal'};
const efeitoP=p=>p.efeito||'normal';
const DRE_G={imp:'Impostos sobre vendas (Simples/DAS)',pessoal:'Pessoal (salários, encargos, diárias)',ocup:'Ocupação (aluguel, energia, água)',oper:'Operacionais (carvão, gás, limpeza, manutenção)',adm:'Administrativas (internet, telefone, contador, sistemas)',mkt:'Marketing e propaganda',fin:'Financeiras (juros, tarifas do banco)',outras:'Outras despesas'};
const DRE_PAD={'Carvão':'oper','Gás':'oper','Aluguel':'ocup','Energia':'ocup','Água':'ocup','Internet e telefone':'adm','Funcionários':'pessoal','Manutenção':'oper','Limpeza':'oper','Impostos e taxas':'imp','Propaganda':'mkt'};
const grupoDe=nome=>{const t=lista(S.cad.tiposdespesa).find(x=>x.nome===nome);return (t&&DRE_G[t.grupo]&&t.grupo)||DRE_PAD[nome]||'outras'};
const CATD=['Carvão','Gás','Aluguel','Energia','Água','Internet e telefone','Funcionários','Manutenção','Limpeza','Impostos e taxas','Propaganda','Outros'];
const catConta=c=>c.cat||(c.compra?'Compras de mercadoria':tipoC(c)==='pagar'?'Outros':'');
function editConta(id){const c=id?{...S.contas[id]}:{tipo:filtro.ctipo,desc:'',cat:'',fornecedor:'',cliente:'',valor:'',venc:hoje()};let tp=tipoC(c);
  const usadas=[...new Set([...CATD,...Object.values(S.contas).map(x=>x.cat).filter(Boolean)])];
  const dicaCf=()=>c.jap?`O valor ${tp==='pagar'?'sai do':'entra no'} saldo deste caixa ao salvar.`:`O saldo só muda quando você marcar como ${tp==='pagar'?'paga':'recebida'}.`;
  const body=()=>`<div class="seg"><button type="button" data-tc="pagar" class="${tp==='pagar'?'on':''}">Despesa (a pagar)</button><button type="button" data-tc="receber" class="${tp==='receber'?'on':''}">A receber</button></div>
  ${tp==='pagar'?`<p class="help">Use para gastos que não entram no estoque: carvão, gás, aluguel, luz, funcionários.</p><label>Tipo de despesa<select name="cat" required>${optsLista(lista(S.cad.tiposdespesa).map(x=>x.nome),c.cat)}</select><small><a href="#cadastros" data-close>Cadastrar tipo de despesa</a></small></label>`:''}
  <label>Descrição${tp==='pagar'?' (opcional)':''}<input name="desc" ${tp==='receber'?'required':''} value="${esc(c.desc)}" placeholder="${tp==='pagar'?'Ex.: 3 sacos de 5 kg':'Ex.: Encomenda de evento'}"></label>
  <div class="f2"><label>Valor (R$)<input name="valor" required inputmode="decimal" value="${c.valor?nf(c.valor):''}"></label><label>${tp==='pagar'?'Vencimento ou data do gasto':'Vencimento'}<input type="date" name="venc" required value="${esc(c.venc)}"></label></div>
  ${tp==='pagar'?`<div class="f2"><label>Fornecedor (opcional)<select name="quem">${opts(lista(S.cad.fornecedores),c.fornecedor,'—')}</select></label><label>Forma de pagamento<select name="forma">${optsLista(formasCad(),c.forma||'','—')}</select></label></div>`:`<label>Cliente (opcional)<select name="quem">${opts(lista(S.cad.clientes),c.cliente,'—')}</select></label>`}
  ${c.pago?'':`<label>${tp==='pagar'?'Sai de qual caixa':'Entra em qual caixa (opcional)'}<select name="cfin" ${tp==='pagar'?'required':''}><option value="">Escolha…</option>${lista(S.cad.contasfin).map(o=>`<option value="${esc(o.id)}" ${o.id===c.contaPrev?'selected':''}>${esc(o.nome)}</option>`).join('')}</select><small id="cfDica">${dicaCf()}</small></label>`}
  ${!id?`<div class="f2"><label class="chk"><input type="checkbox" name="jap" ${c.jap?'checked':''}> ${tp==='pagar'?'Já está paga':'Já recebi'}</label>${tp==='pagar'?`<label>Repetir por quantos meses<input name="rep" inputmode="numeric" value="${c.rep||1}"><small>Ex.: aluguel, 12 meses. Deixe 1 para não repetir.</small></label>`:''}</div><label id="pgEm" ${c.jap?'':'hidden'}>${tp==='pagar'?'Paga em':'Recebida em'}<input type="date" name="pgem" value="${esc(c.pgem||hoje())}"></label>`:''}
  <div class="row"><button class="btn p" type="submit">Salvar</button>${id?'<button type="button" class="btn x" id="delK">Excluir</button>':''}</div>`;
  const guarda=f=>{c.desc=f.desc.value;c.valor=num(f.valor.value);c.venc=f.venc.value;if(f.cat)c.cat=f.cat.value;if(f.forma)c.forma=f.forma.value;if(f.jap)c.jap=f.jap.checked;if(f.rep)c.rep=f.rep.value;if(f.cfin)c.contaPrev=f.cfin.value;if(f.pgem)c.pgem=f.pgem.value};
  openDlg(id?(tp==='pagar'?'Editar despesa':'Editar conta'):'Nova despesa ou conta',body(),f=>{
    f.addEventListener('click',e=>{const b=e.target.closest('[data-tc]');if(b){guarda(f);tp=b.dataset.tc;f.innerHTML=body()}
      if(e.target.id==='delK')confirmBtn(e.target,()=>{const bt=batch();delConta(bt,id);commit(bt,'Excluído.');dlg.close()})});
    f.addEventListener('change',e=>{if(e.target.name==='jap'){c.jap=e.target.checked;f.querySelector('#pgEm').hidden=!c.jap;f.querySelector('#cfDica').textContent=dicaCf()}});
    f.addEventListener('submit',e=>{e.preventDefault();guarda(f);const cat=tp==='pagar'?String(c.cat||'').trim():'';const desc=String(c.desc||'').trim()||cat;
      if(!desc||!(num(c.valor)>0)){toast(tp==='pagar'?'Preencha o tipo de despesa e o valor.':'Preencha a descrição e o valor.');return}
      if(tp==='pagar'&&!c.pago&&!c.contaPrev){f.cfin.focus();toast('Escolha de qual caixa sai o dinheiro.');return}
      const bt=batch();const base={tipo:tp,contaPrev:c.contaPrev||'',cat,desc,valor:r2(num(c.valor)),forma:tp==='pagar'?(c.forma||''):'',fornecedor:tp==='pagar'?f.quem.value:'',cliente:tp==='receber'?f.quem.value:''};
      if(id){bSet(bt,'contas/'+id,{...S.contas[id],...base,venc:c.venc||hoje()});commit(bt,'Salvo.');dlg.close();return}
      const n=Math.max(1,Math.min(60,Math.round(num(c.rep)||1)));const v0=c.venc||hoje();
      for(let i=0;i<n;i++){const k=newId('contas');const pg=!!c.jap&&i===0;const ct={...base,id:k,desc:n>1?`${desc} (${i+1}/${n})`:desc,venc:addMes(v0,i),pago:pg,pagoEm:pg?c.pgem||hoje():'',valorPago:pg?base.valor:null,contaFin:pg?base.contaPrev:'',criado:Date.now()};if(pg)ct.pagoPor=S.email;bSet(bt,'contas/'+k,ct);if(ct.contaFin)extPago(bt,ct)}
      commit(bt,n>1?`${n} lançamentos criados.`:'Salvo.');dlg.close()})})}

function baixaConta(id){const c=S.contas[id];if(!c)return;const rc=tipoC(c)==='receber';
  openDlg(rc?'Registrar recebimento':'Registrar pagamento',`<div class="sum"><div class="l"><span>${esc(c.desc)}</span><b>${brl(c.valor)}</b></div><div class="l"><span>Vencimento</span><b>${brDia(c.venc)}</b></div></div>
  <div class="f2"><label>Data ${rc?'do recebimento':'do pagamento'} *<input type="date" name="dt" required value="${esc(c.pagoEm||hoje())}"></label><label>Valor ${rc?'recebido':'pago'} (R$) *<input name="vp" inputmode="decimal" required value="${nf(c.valorPago!=null&&c.valorPago!==''?c.valorPago:c.valor)}"><small id="difMsg"></small></label></div>
  <label>Forma de pagamento<select name="forma">${optsLista(formasCad(),c.forma||'','—')}</select></label>
  ${c.caixa?'':`<label>${rc?'Entrou em qual conta':'Saiu de qual conta'}<select name="cfin"><option value="">Não informar</option>${lista(S.cad.contasfin).map(o=>`<option value="${esc(o.id)}" ${o.id===(c.contaFin||c.contaPrev||(rc?destFp(fpDe(c)):contaTipo('banco')?.id))?'selected':''}>${esc(o.nome)}</option>`).join('')}</select><small>O valor entra no saldo e no extrato desta conta.</small></label>`}
  <label>Observação<textarea name="obs" rows="2" placeholder="Ex.: pago com atraso, juros de 2%">${esc(c.obsPg||'')}</textarea></label>
  <div class="row"><button class="btn p" type="submit">Salvar</button></div>`,f=>{
    const dif=()=>{const d=r2(num(f.vp.value)-num(c.valor));$('#difMsg').innerHTML=!f.vp.value.trim()?'<span class="bad">Informe o valor.</span>':d>0?`<span class="bad">${brl(d)} ${rc?'a mais que o previsto':'de juros/multa'}</span>`:d<0?`<span class="ok">${brl(-d)} ${rc?'a menos que o previsto':'de desconto'}</span>`:'Igual ao valor da conta.'};
    dif();f.addEventListener('input',dif);
    f.addEventListener('submit',e=>{e.preventDefault();if(!f.dt.value){f.dt.focus();toast('Informe a data.');return}if(!f.vp.value.trim()||!(num(f.vp.value)>=0)){f.vp.focus();toast('Informe o valor.');return}
      const bt=batch();const cf=f.cfin?.value||'';bt.update(ref('contas/'+id),{pago:true,pagoEm:f.dt.value,valorPago:r2(num(f.vp.value)),forma:f.forma.value,obsPg:f.obs.value.trim(),pagoPor:S.email,contaFin:cf});if(cf)bSet(bt,'extrato/ct_'+id,{id:'ct_'+id,conta:cf,tipo:rc?'ent':'sai',valor:r2(num(f.vp.value)),data:f.dt.value,desc:(rc?'Recebido: ':'Pago: ')+c.desc,origem:'conta',ref:id,t:Date.now(),por:S.email,porNome:S.nome||S.email});else if(c.contaFin)bt.delete(ref('extrato/ct_'+id));commit(bt,rc?'Recebimento registrado.':'Pagamento registrado.');dlg.close()})})}

/* ---- pedido de venda ---- */
function openPedido(pre){const vend=x=>x.tipo==='kit'||num(x.venda)>0;let itens=pre?.itens?.length?pre.itens.filter(i=>P(i.r)).map(i=>({r:i.r,q:num(i.q)||1,p:pre.keepP?num(i.p):num(P(i.r).venda)||num(i.p)})):[{r:'',q:1,p:0}];
  const pgs=lista(S.cad.pagamentos),ens=lista(S.cad.entregas),tvs=lista(S.cad.tiposvenda),cls=lista(S.cad.clientes);
  const row=(it,n)=>`<div class="ing" data-n="${n}"><label>Produto<select data-k="r">${prodOpts(vend,it.r)}</select></label><div class="f3"><label>Quantidade<input data-k="q" inputmode="decimal" value="${nf(it.q,2)}"></label><label>Preço unitário<input data-k="p" inputmode="decimal" value="${it.p?nf(it.p):''}"></label><label>Subtotal<input data-k="s" disabled value="${brl(it.q*it.p)}"></label><button type="button" class="btn s x del" data-rm="${n}">Remover</button></div></div>`;
  const agoraHM=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  openDlg('Novo pedido de venda',`<div class="f2"><label>Cliente<select name="cli">${opts(cls,'','Sem cliente')}</select><small><a href="#cadastros" data-close>Cadastrar cliente</a></small></label><div class="f2"><label>Data<input type="date" name="dia" required value="${hoje()}"></label><label>Hora<input type="time" name="hora" required value="${agoraHM}"></label></div></div>
  <div class="grp" style="margin:0">Itens</div><div id="its" class="list">${itens.map(row).join('')}</div><div class="row"><button type="button" class="btn" id="addIt">+ Item</button></div>
  <div class="f2"><label>Tipo de venda<select name="tv" required>${opts(tvs,tvPadrao(),'Escolha…')}</select></label><label>Tabela de preço<select name="tab"><option value="">Preço normal</option>${lista(S.cad.tabelas).map(o=>`<option value="${esc(o.id)}">${esc(o.nome)}</option>`).join('')}</select></label></div>
  <div class="f2"><label>Forma de entrega<select name="ent" required>${opts(ens,ens[0]?.id,'Escolha…')}</select></label></div>
  <div class="f2"><label>Taxa de entrega (R$)<input name="taxa" inputmode="decimal" value="${nf(num(ens[0]?.taxa))}"></label></div><div class="f2"><label>Forma de pagamento<select name="pg" required>${opts(pgs,pgs[0]?.id,'Escolha…')}</select></label></div>
  <div class="f2"><label>Desconto<input name="desc" inputmode="decimal" placeholder="0"></label><label>Desconto em<select name="dt"><option value="R$">R$</option><option value="%">%</option></select></label></div>
  <label class="chk" id="voltaBox" hidden><input type="checkbox" name="volta"> Os itens voltam para o estoque (ex.: refrigerante fechado)</label>
  <label>Observação (opcional)<input name="obs" placeholder="Ex.: sem cebola, troco para 50"></label>
  <div class="sum" id="tot"></div><div class="row"><button class="btn p" type="submit">Salvar pedido</button></div>`,f=>{
    const read=()=>{itens=[...f.querySelectorAll('#its .ing')].map(el=>({r:el.querySelector('[data-k=r]').value,q:num(el.querySelector('[data-k=q]').value),p:num(el.querySelector('[data-k=p]').value)}))};
    const calc=()=>{read();const ef=efeitoTV(f.tv.value);const sub=itens.reduce((s,i)=>s+i.q*i.p,0),dv=num(f.desc.value),des=f.dt.value==='%'?sub*dv/100:dv,tx=num(f.taxa.value),tot=Math.max(0,sub-des+tx),taxaPg=num(S.cad.pagamentos[f.pg.value]?.taxa),cst=itens.reduce((s,i)=>s+i.q*custo(P(i.r)),0);if(ef==='brinde')return {ef,sub,des:0,tx:0,tot:0,taxaPg:0,cst};if(ef==='devolucao'){const v=Math.max(0,sub-Math.min(des,sub));return {ef,sub,des:r2(Math.min(des,sub)),tx:0,tot:-r2(v),taxaPg:0,cst:f.volta?.checked?-cst:0}}return {ef,sub,des:r2(Math.min(des,sub)),tx,tot:r2(tot),taxaPg:r2(tot*taxaPg/100),cst}};
    const tot=()=>{const c=calc();f.querySelectorAll('#its .ing').forEach((el,n)=>{el.querySelector('[data-k=s]').value=brl(itens[n].q*itens[n].p)});
      const vb=f.querySelector('#voltaBox');if(vb)vb.hidden=c.ef!=='devolucao';
      $('#tot').innerHTML=(c.ef==='brinde'?'<p class="note" style="margin:0 0 8px"><b>Brinde:</b> os itens saem do estoque e o custo entra como brinde, mas não entra dinheiro e não gera conta a receber.</p>':c.ef==='devolucao'?`<p class="note" style="margin:0 0 8px"><b>Devolução:</b> o valor sai do caixa (entra negativo). ${f.volta?.checked?'Os itens voltam para o estoque.':'Os itens não voltam para o estoque (comida devolvida não é vendida de novo).'}</p>`:'')+`<div class="l"><span>Subtotal</span><b>${brl(c.sub)}</b></div>${c.des?`<div class="l"><span>Desconto</span><b>− ${brl(c.des)}</b></div>`:''}${c.tx?`<div class="l"><span>Taxa de entrega</span><b>${brl(c.tx)}</b></div>`:''}<div class="l big"><span>Total</span><span>${brl(c.tot)}</span></div>${c.taxaPg?`<div class="l"><span>Taxa da maquininha (estimada)</span><b>${brl(c.taxaPg)}</b></div>`:''}${c.tot&&adm()?`<div class="l"><span>Custo dos produtos</span><b>${brl(c.cst)}</b></div><div class="l"><span>Sobra do pedido</span><b class="${c.tot-c.cst-c.taxaPg>0?'ok':'bad'}">${brl(c.tot-c.cst-c.taxaPg-c.tx)}</b></div>`:''}`};
    const trocaTab=()=>{f.querySelectorAll('#its .ing').forEach(el=>{const r=el.querySelector('[data-k=r]').value;if(r)el.querySelector('[data-k=p]').value=nf(precoT(P(r),f.tab.value))})};
    {const tb=S.cad.tiposvenda[f.tv.value]?.tabela;if(tb&&S.cad.tabelas[tb]&&!pre){f.tab.value=tb;trocaTab()}}
    if(pre){if(pre.cli&&S.cad.clientes[pre.cli])f.cli.value=pre.cli;if(pre.ent&&S.cad.entregas[pre.ent]){f.ent.value=pre.ent;f.taxa.value=nf(num(S.cad.entregas[pre.ent].taxa))}if(pre.pg&&S.cad.pagamentos[pre.pg])f.pg.value=pre.pg;if(pre.obs)f.obs.value=pre.obs;if(pre.taxa0)f.taxa.value='0';if(pre.tv&&S.cad.tiposvenda[pre.tv]){f.tv.value=pre.tv;const tb=S.cad.tiposvenda[pre.tv].tabela;if(tb&&S.cad.tabelas[tb])f.tab.value=tb}}
    tot();f.addEventListener('input',tot);
    f.addEventListener('change',e=>{if(e.target.dataset.k==='r'){const el=e.target.closest('.ing');el.querySelector('[data-k=p]').value=nf(precoT(P(e.target.value),f.tab.value))}
      if(e.target.name==='tv'){const tb=S.cad.tiposvenda[f.tv.value]?.tabela||'';if(tb!==f.tab.value){f.tab.value=S.cad.tabelas[tb]?tb:'';trocaTab()}}if(e.target.name==='tab')trocaTab();if(e.target.name==='ent')f.taxa.value=nf(num(S.cad.entregas[f.ent.value]?.taxa));tot()});
    f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      if(b.id==='addIt'){read();itens.push({r:'',q:1,p:0});$('#its').insertAdjacentHTML('beforeend',row(itens.at(-1),itens.length-1))}
      else if(b.dataset.rm!=null){read();itens.splice(+b.dataset.rm,1);$('#its').innerHTML=itens.map(row).join('');tot()}});
    f.addEventListener('submit',e=>{e.preventDefault();const c=calc();const its=itens.filter(i=>i.r&&i.q>0);if(!its.length){toast('Adicione pelo menos um produto.');return}
      const ch={};if(c.ef!=='devolucao')its.forEach(i=>baixaVenda(i.r,i.q,ch));else if(f.volta.checked){its.forEach(i=>baixaVenda(i.r,i.q,ch));Object.values(ch).forEach(x=>x.d=-x.d)}const bt=batch();bStock(bt,ch);const pid=newId('pedidos'),mid=newId('movs');
      const dia=f.dia.value||hoje(),hora=f.hora.value||agoraHM;const n=S.pedidos.filter(p=>p.data===dia).length+1;
      const fp=S.cad.pagamentos[f.pg.value],dias=Math.round(num(fp?.dias)),kr=newId('contas'),liq=r2(c.tot-c.taxaPg);
      if(c.tot>0)bSet(bt,'contas/'+kr,{id:kr,tipo:'receber',desc:`Pedido ${n}${cadNome('clientes',f.cli.value)?' · '+cadNome('clientes',f.cli.value):''}${fp?' · '+fp.nome:''}`,cliente:f.cli.value,valor:liq,bruto:c.tot,taxa:c.taxaPg,pagamento:f.pg.value,forma:fp?.nome||'',caixa:dias<=0,venc:isoDia(new Date(Date.now()+dias*864e5)),pago:dias<=0,pagoEm:dias<=0?hoje():'',valorPago:dias<=0?liq:null,pedido:pid,criado:Date.now()});
      const pdoc={id:pid,num:n,t:Date.now(),data:dia,hora,cliente:f.cli.value,itens:its,subtotal:r2(c.sub),descTipo:f.dt.value,descValor:num(f.desc.value),desconto:c.des,taxaEntrega:c.tx,total:c.tot,taxaPagamento:c.taxaPg,custo:r2(c.cst),efeito:c.ef,voltaEstoque:c.ef==='devolucao'&&f.volta.checked,entrega:f.ent.value,pagamento:f.pg.value,tipoVenda:f.tv.value,tabela:f.tab.value,obs:f.obs.value.trim(),status:'ok',prep:c.ef==='devolucao'?'entregue':'novo',prepT:Date.now(),retirada:pre?.ret||'',mov:mid,conta:kr,por:S.email,porNome:S.nome||S.email};bSet(bt,'pedidos/'+pid,pdoc);
      bSet(bt,'movs/'+mid,movDoc('venda',`Pedido ${n}: ${its.map(i=>nf(i.q,2)+'× '+P(i.r).nome).join(', ')}`,ch,{id:mid,pedido:pid}));
      if(pre?.enc)bt.update(ref('encomendas/'+pre.enc),{status:'aceito',pedido:pid,aceitoPor:S.email,aceitoEm:Date.now()});
      commit(bt,`Pedido ${n} salvo · ${brl(c.tot)}`);dlg.close()});
    if(pre?.auto)setTimeout(()=>f.requestSubmit(),50)})}
function verPedido(id){const p=S.pedidos.find(x=>x.id===id);if(!p)return;
  const txt=`*Pedido ${p.num} – Santa Jantinha*\n${brDia(p.data)} ${p.hora||''}\n${cliP(p)?'Cliente: '+cliP(p)+'\n':''}${(p.itens||[]).map(i=>`${nf(i.q,2)}× ${P(i.r)?.nome||i.nome||'?'} – ${brl(i.q*i.p)}`).join('\n')}\n${p.desconto?'Desconto: −'+brl(p.desconto)+'\n':''}${p.taxaEntrega?'Entrega: '+brl(p.taxaEntrega)+'\n':''}*Total: ${brl(p.total)}*\n${cadNome('pagamentos',p.pagamento)?'Pagamento: '+cadNome('pagamentos',p.pagamento)+'\n':''}${cadNome('entregas',p.entrega)?'Entrega: '+cadNome('entregas',p.entrega):''}${p.obs?'\nObs.: '+p.obs:''}`;
  openDlg(`Pedido ${esc(p.num)}${p.status==='cancelado'?' (cancelado)':''}`,`<div class="sum"><div class="l"><span>Cliente</span><b>${esc(cliP(p)||'Sem cliente')}</b></div><div class="l"><span>Data</span><b>${brDia(p.data)} ${esc(p.hora||'')}</b></div>
  ${(p.itens||[]).map(i=>`<div class="l"><span>${nf(i.q,2)}× ${esc(P(i.r)?.nome||i.nome||'?')}</span><b>${brl(i.q*i.p)}</b></div>`).join('')}
  <div class="l"><span>Subtotal</span><b>${brl(p.subtotal)}</b></div>${p.desconto?`<div class="l"><span>Desconto${p.descTipo==='%'?` (${nf(p.descValor,2)}%)`:''}</span><b>− ${brl(p.desconto)}</b></div>`:''}${p.taxaEntrega?`<div class="l"><span>Taxa de entrega</span><b>${brl(p.taxaEntrega)}</b></div>`:''}<div class="l big"><span>Total</span><span>${brl(p.total)}</span></div>
  <div class="l"><span>Pagamento</span><b>${esc(cadNome('pagamentos',p.pagamento)||'—')}</b></div><div class="l"><span>Entrega</span><b>${esc(cadNome('entregas',p.entrega)||'—')}</b></div><div class="l"><span>Tipo de venda</span><b>${esc(cadNome('tiposvenda',p.tipoVenda)||'—')}</b></div>${p.obs?`<div class="l"><span>Observação</span><b>${esc(p.obs)}</b></div>`:''}<div class="l"><span>Registrado por</span><b>${esc(p.porNome||'')}</b></div></div>
  ${p.conta&&S.contas[p.conta]?`<div class="grp" style="margin:0">Conta a receber</div>${cardConta(S.contas[p.conta])}`:''}
  <div class="row"><button type="button" class="btn" id="prP">Imprimir todas as vias</button><button type="button" class="btn" data-via="est">Só churrasqueira</button><button type="button" class="btn" data-via="coz">Só cozinha</button><button type="button" class="btn" data-via="cli">Só cliente</button><button type="button" class="btn" id="cpP">Copiar resumo para WhatsApp</button>${p.status!=='cancelado'&&adm()?'<button type="button" class="btn x" id="canP">Cancelar pedido (devolve o estoque)</button>':''}</div>`,f=>{
    f.querySelector('#prP').addEventListener('click',()=>imprimeVias(p));f.querySelectorAll('[data-via]').forEach(b=>b.addEventListener('click',()=>imprimeVias(p,b.dataset.via)));
    f.querySelector('#cpP').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(txt);toast('Resumo copiado.')}catch(_){toast('Não deu para copiar neste aparelho.')}});
    const c=f.querySelector('#canP');if(c)c.addEventListener('click',()=>confirmBtn(c,()=>{const m=S.movs.find(x=>x.id===p.mov);const ch=m?.ch||(()=>{const o={};(p.itens||[]).forEach(i=>baixaVenda(i.r,i.q,o));return o})();const bt=batch();bStock(bt,ch,-1);if(p.conta)bt.delete(ref('contas/'+p.conta));bt.update(ref('pedidos/'+p.id),{status:'cancelado',canceladoPor:S.email,canceladoEm:Date.now()});if(p.mov)bt.delete(ref('movs/'+p.mov));commit(bt,'Pedido cancelado.');dlg.close()}))})}

/* ---- cadastros genéricos ---- */
const FORMAS=['Dinheiro','Pix','Cartão de débito','Cartão de crédito','Cartão de crédito parcelado','Vale-refeição / alimentação','Pago no app de entrega (iFood etc.)','Transferência bancária','Boleto','Fiado (paga depois)'];
const optsLista=(arr,v,vazio='Escolha…')=>{const u=[...new Set(arr)].sort((a,b)=>a.localeCompare(b,'pt-BR'));return `<option value="">${u.length?vazio:'Nada cadastrado ainda'}</option>`+u.map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')+(v&&!u.includes(v)?`<option selected value="${esc(v)}">${esc(v)} (não cadastrado)</option>`:'')};
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function semeiaLista(c){if(!adm()||!S.cfgOk||S.cfg['lista_'+c]||Object.keys(S.cad[c]||{}).length)return;const bt=batch();
  if(c==='categorias'){const m=new Map;Object.entries(CAT).forEach(([t,a])=>a.forEach(n=>m.set(t+'|'+n,[t,n])));lista(S.prod).forEach(p=>p.cat&&m.set(p.tipo+'|'+p.cat,[p.tipo,p.cat]));
    [...m.values()].forEach(([t,n])=>{const k=slug(t+'-'+n);bSet(bt,'categorias/'+k,{id:k,nome:n,tipo:t})})}
  else if(c==='estacoes'){[['churrasqueira','Churrasqueira','parte'],['cozinha','Cozinha','final']].forEach(([k,n,pp])=>bSet(bt,'estacoes/'+k,{id:k,nome:n,papel:pp}));}
  else if(c==='contasfin'){[['caixa-diario','Caixa diário','caixa'],['tesouraria','Tesouraria','tesouraria'],['banco','Banco','banco']].forEach(([k,n,t])=>bSet(bt,'contasfin/'+k,{id:k,nome:n,tipo:t}))}
  else{const n=new Set([...CATD,...Object.values(S.contas).map(x=>x.cat).filter(Boolean)]);n.forEach(x=>{const k=slug(x);bSet(bt,'tiposdespesa/'+k,{id:k,nome:x})})}
  bt.set(ref('cfg/geral'),{['lista_'+c]:true},{merge:true});commit(bt,'')}
const formasCad=()=>lista(S.cad.pagamentos).map(x=>x.nome);
const optsF=(v,vazio='—')=>`<option value="">${vazio}</option>`+[...FORMAS,...(v&&!FORMAS.includes(v)?[v]:[])].map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('');
const REQ={clientes:['nome','tel'],fornecedores:['nome'],pagamentos:['nome'],entregas:['nome'],tiposvenda:['nome'],categorias:['nome','tipo'],tiposdespesa:['nome'],tabelas:['nome'],contasfin:['nome','tipo'],estacoes:['nome','papel']};
const UFS='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const dig=v=>String(v||'').replace(/\D/g,'');
const fmtTel=v=>{const d=soTel(v).slice(0,11);if(d.length<3)return d.length?'('+d:'';const dd=d.slice(0,2),r=d.slice(2);if(d.length<=10)return `(${dd}) ${r.slice(0,4)}${r.length>4?'-'+r.slice(4):''}`;return `(${dd}) ${r.slice(0,5)}-${r.slice(5)}`};
const fmtCep=v=>{const d=dig(v).slice(0,8);return d.length>5?d.slice(0,5)+'-'+d.slice(5):d};
const fmtDoc=v=>{const d=dig(v).slice(0,14);if(d.length<=11)return d.replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})\.(\d{3})(\d)/,'$1.$2.$3').replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/,'$1.$2.$3-$4');return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{0,2})/,'$1.$2.$3/$4-$5')};
const MASK={tel:fmtTel,cep:fmtCep,doc:fmtDoc};
const endCli=x=>[[x.rua,x.num].filter(Boolean).join(', ')+(x.comp?' – '+x.comp:''),x.bairro,[x.cidade,x.uf].filter(Boolean).join('/')].filter(Boolean).join(' · ')||x.end||'';
function editCad(c,id){const def=CADS[c],x=id?{...S.cad[c][id]}:{},rq=k=>(REQ[c]||[]).includes(k)?'required':'';if(x.end&&!x.rua)x.rua=x.end;
  const campo=([k,l,t,w,lst])=>{const v=x[k]!=null?(t==='n'?nf(x[k]):x[k]):'';const sp=w==='s'?'c2':w==='m'?'c3':w==='l'?'c4':'c6';
    if(t==='sel')return `<label class="c6">${l}<select name="${k}" ${rq(k)}>${optsF(String(v).split(' – ')[0],'Escolha…')}</select><small>Escolha da lista. Se tiver duas maquininhas, cadastre a mesma forma duas vezes com taxas diferentes.</small></label>`;
    if(t==='efeito')return `<label class="c6">${l}<select name="${k}">${Object.entries(EFEITOS).map(([a,b])=>`<option value="${a}" ${a===(v||(/brinde|cortesia/i.test(x.nome||'')?'brinde':/devolu/i.test(x.nome||'')?'devolucao':'normal'))?'selected':''}>${b}</option>`).join('')}</select></label>`;
    if(t==='dre')return `<label class="c6">${l}<select name="${k}"><option value="">Escolha…</option>${Object.entries(DRE_G).map(([a,b])=>`<option value="${a}" ${a===(v||DRE_PAD[x.nome]||'')?'selected':''}>${b}</option>`).join('')}</select><small>Em que linha da DRE esta despesa aparece.</small></label>`;
    if(t==='estacao')return `<label class="c6">${l}<select name="${k}"><option value="">Nenhuma (não precisa de preparo, ex.: bebidas)</option>${lista(S.cad.estacoes).map(o=>`<option value="${esc(o.id)}" ${o.id===(x.estacao!=null?v:estHeur(x.nome))?'selected':''}>${esc(o.nome)}</option>`).join('')}</select><small>Os itens desta categoria aparecem na tela desta estação, na aba Cozinha.</small></label>`;
    if(t==='papel')return `<label class="c6">${l}<select name="${k}" required><option value="parte" ${v!=='final'?'selected':''}>Prepara uma parte e passa adiante (ex.: Churrasqueira)</option><option value="final" ${v==='final'?'selected':''}>Monta e finaliza o pedido (ex.: Cozinha)</option></select></label>`;
    if(t==='tabela')return `<label class="c6">${l}<select name="${k}"><option value="">Preço normal (balcão, WhatsApp e cardápio)</option>${lista(S.cad.tabelas).map(o=>`<option value="${esc(o.id)}" ${o.id===v?'selected':''}>${esc(o.nome)}</option>`).join('')}</select><small>Ao escolher este tipo de venda no pedido, os preços vêm desta tabela.</small></label>`;
    if(t==='band')return `<label class="c6">${l}<select name="${k}"><option value="">Nenhuma (vale para todas)</option>${BANDS.map(b=>`<option ${b===v?'selected':''}>${b}</option>`).join('')}</select><small>Se a taxa muda por bandeira, cadastre o cartão uma vez para cada bandeira.</small></label>`;
    if(t==='contafin')return `<label class="c6">${l}<select name="${k}"><option value="">Escolha…</option>${lista(S.cad.contasfin).map(o=>`<option value="${esc(o.id)}" ${o.id===v?'selected':''}>${esc(o.nome)}</option>`).join('')}</select><small>No fechamento do caixa, o valor desta forma vai para esta conta (ex.: dinheiro → Tesouraria, Pix → Banco, cartão → conta da maquininha).</small></label>`;
    if(t==='tipofin')return `<label class="c6">${l}<select name="${k}" required><option value="">Escolha…</option>${Object.entries(TIPOFIN).map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${b}</option>`).join('')}</select></label>`;
    if(t==='tipoprod')return `<label class="c6">${l}<select name="${k}" ${rq(k)}><option value="">Escolha…</option>${Object.entries(TIPOP).map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${b}</option>`).join('')}</select></label>`;
    if(t==='uf')return `<label class="${sp}">${l}<select name="${k}"><option value="">—</option>${UFS.map(u=>`<option ${u===v?'selected':''}>${u}</option>`).join('')}</select></label>`;
    const ph={tel:'(00) 00000-0000',cep:'00000-000',doc:'Só números'}[t]||'';
    return `<label class="${sp}">${l}<input name="${k}" ${rq(k)} ${t==='n'?'inputmode="decimal"':''} ${MASK[t]?`inputmode="numeric" data-mask="${t}" autocomplete="off"`:''} placeholder="${ph}" value="${esc(v)}">${t==='cep'?'<small id="cepMsg">Digite o CEP e o endereço é preenchido sozinho.</small>':''}</label>`};
  const temEnd=def.f.some(f=>f[2]==='cep');
  const html=def.f.map((f,i)=>(temEnd&&f[2]==='cep'?'<div class="grp" style="margin:4px 0 -4px">Endereço</div>':'')+campo(f));
  openDlg((id?'Editar: ':'Adicionar: ')+def.s,`<div class="fg">${html.join('')}</div><div class="row"><button class="btn p" type="submit">Salvar</button>${id?'<button type="button" class="btn x" id="delX">Excluir</button>':''}</div>`,f=>{
    f.addEventListener('input',async e=>{const m=e.target.dataset.mask;if(!m)return;e.target.value=MASK[m](e.target.value);
      if(m==='cep'&&dig(e.target.value).length===8){const msg=f.querySelector('#cepMsg');msg.textContent='Buscando endereço…';
        try{const j=await (await fetch(`https://viacep.com.br/ws/${dig(e.target.value)}/json/`)).json();
          if(j.erro){msg.textContent='CEP não encontrado. Preencha o endereço à mão.';return}
          if(j.logradouro)f.rua.value=j.logradouro;if(j.bairro)f.bairro.value=j.bairro;if(j.localidade)f.cidade.value=j.localidade;if(j.uf)f.uf.value=j.uf;
          msg.textContent='Endereço encontrado. Confira e coloque o número.';f.num.focus()}catch(_){msg.textContent='Sem internet para buscar o CEP. Preencha à mão.'}}});
    if(f.efeito&&f.nome){f.efeito.addEventListener('change',()=>f.efeito.dataset.mexeu=1);f.nome.addEventListener('input',()=>{if(f.efeito.dataset.mexeu)return;const n=f.nome.value;f.efeito.value=/brinde|cortesia/i.test(n)?'brinde':/devolu/i.test(n)?'devolucao':'normal'})}
    f.addEventListener('submit',e=>{e.preventDefault();if(!f.nome.value.trim()){f.nome.focus();toast('Preencha o nome.');return}
      if(f.tel&&f.tel.value&&![10,11].includes(dig(f.tel.value).length)){f.tel.focus();toast('Telefone incompleto. Use DDD + número, ex.: (62) 91234-5678.');return}
      if(f.cep&&f.cep.value&&dig(f.cep.value).length!==8){f.cep.focus();toast('CEP incompleto: são 8 números.');return}
      if(f.doc&&f.doc.value&&![11,14].includes(dig(f.doc.value).length)){f.doc.focus();toast('CPF tem 11 números e CNPJ tem 14.');return}
      const dup=lista(S.cad[c]).find(o=>o.id!==id&&String(o.nome).trim().toLowerCase()===f.nome.value.trim().toLowerCase()&&(c!=='categorias'||o.tipo===f.tipo.value));if(dup&&c!=='pagamentos'){f.nome.classList.add('erro');f.nome.focus();toast('Já existe um cadastro com esse nome.');return}
      const k=id||newId(c);const d={id:k};def.f.forEach(([n,,t])=>d[n]=t==='n'?num(f[n].value):f[n].value.trim());if(c==='pagamentos'&&d.band)d.nome=d.nome+' – '+d.band;if(d.tel!=null)d.telNum=dig(d.tel);
      const bt=batch();bSet(bt,c+'/'+k,d);commit(bt,'Salvo.');dlg.close()});
    const dx=f.querySelector('#delX');if(dx)dx.addEventListener('click',()=>confirmBtn(dx,()=>{const bt=batch();bt.delete(ref(c+'/'+id));commit(bt,'Excluído.');dlg.close()}))})}

/* ================= cliques gerais ================= */
document.addEventListener('input',e=>{if(e.target.closest&&e.target.closest('#cardInfo'))cardSujo=true;if(e.target.id==='q'&&view==='produtos'){filtro.q=e.target.value;$('#lst').innerHTML=listaProd()}if(e.target.id==='dq'){filtro.dq=e.target.value;const t=document.createElement('div');t.innerHTML=vDuvidas();$('#dlst').replaceWith(t.querySelector('#dlst'))}});
document.addEventListener('change',e=>{if(e.target.id==='diaV'){filtro.dia=e.target.value||hoje();render()}
  if(e.target.closest&&e.target.closest('#cardInfo'))cardSujo=true;
  if(e.target.matches('[data-hon]'))e.target.closest('.hd').classList.toggle('on',e.target.checked);
  const d=e.target.dataset||{};if((d.cshow||d.csempre)&&adm()){const id=d.cshow||d.csempre;const bt=batch();bt.update(ref('produtos/'+id),d.cshow?{cardapio:e.target.checked}:{cardEsc:!e.target.checked});commit(bt,'Cardápio atualizado.')}});
document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;if(dlg.contains(t)){if(!(d.baixa||d.reabrir))return;dlg.close()}
  if(d.act){({pedido:openPedido,compra:()=>openCompra(d.id),op:()=>openOP(d.id),perda:()=>openAjuste('perda',d.id),contagem:()=>openAjuste('contagem'),conta:()=>editConta(),movfin:()=>openMovFin(),prodnovo:()=>editProd(),precos:()=>openPrecos()})[d.act]()}
  else if(d.caixa)openCaixa(d.caixa);
  else if(d.del)cliqueDel(t,d);
  else if(t.id==='ponteSalva')salvaPonte();
  else if(t.id==='ponteTesta')testaPonte(t);
  else if(d.encok)aceitaEnc(d.encok);
  else if(d.encno){confirmBtn(t,()=>{const bt=batch();bt.update(ref('encomendas/'+d.encno),{status:'recusado',recusadoPor:S.email,recusadoEm:Date.now()});commit(bt,'Pedido online recusado. Avise o cliente pelo WhatsApp.')})}
  else if(d.prod){if(adm())editProd(d.prod);else toast('Só quem tem acesso Total pode alterar produtos.')}
  else if(d.ped)verPedido(d.ped);
  else if(d.trazer)openTrazer();
  else if(d.comp)verCompra(d.comp);
  else if(d.cad)editCad(d.cad,d.id);
  else if(d.ftipo!=null){filtro.tipo=d.ftipo;render()}
  else if(d.fcontas){filtro.contas=d.fcontas;render()}
  else if(d.fct){filtro.ctipo=d.fct;filtro.contas='aberto';render()}
  else if(d.fconta!=null&&t.dataset.fconta!==undefined){filtro.fconta=filtro.fconta===d.fconta?'':d.fconta;render()}
  else if(d.delext){confirmBtn(t,()=>{const bt=batch();(S.ext||[]).filter(x=>(x.grupo||x.id)===d.delext).forEach(x=>bt.delete(ref('extrato/'+x.id)));commit(bt,'Movimentação excluída.')})}
  else if(d.receber)openReceber(d.receber);
  else if(d.baixa)baixaConta(d.baixa);
  else if(d.reabrir){const bt=batch();bt.update(ref('contas/'+d.reabrir),{pago:false,pagoEm:'',valorPago:null,obsPg:'',contaFin:''});if(S.contas[d.reabrir]?.contaFin)bt.delete(ref('extrato/ct_'+d.reabrir));commit(bt,'Baixa desfeita.')}
  else if(d.econta)editConta(d.econta);
  else if(d.undo){const m=S.movs.find(x=>x.id===d.undo);if(m)confirmBtn(t,()=>{const bt=batch();bStock(bt,m.ch||{},-1);bt.delete(ref('movs/'+m.id));commit(bt,'Movimento desfeito.')})}
  else if(d.modo){S.cfg={...S.cfg,modo:d.modo};document.querySelectorAll('[data-modo]').forEach(b=>b.classList.toggle('on',b===t))}
  else if(t.id==='saveCfg'){const bt=batch();bt.set(ref('cfg/geral'),{modo:S.cfg.modo,cmv:num($('#cfgCmv').value)||40,markup:num($('#cfgMk').value)||3},{merge:true});commit(bt,'Ajustes salvos.')}
  else if(t.id==='btZerar'&&adm()){if($('#zConf').value.trim().toUpperCase()!=='ZERAR'){$('#zConf').classList.add('err');toast('Escreva ZERAR para confirmar.');return}zerarTudo($('#zEst').checked)}
  else if(d.badd){BAL.cart[d.badd]=(BAL.cart[d.badd]||0)+1;render()}
  else if(d.bq){BAL.cart[d.bq]=Math.max(0,(BAL.cart[d.bq]||0)+ +d.d);if(!BAL.cart[d.bq])delete BAL.cart[d.bq];render()}
  else if(d.bcat!=null&&t.dataset.bcat!==undefined){BAL.cat=d.bcat;render()}
  else if(d.btv){BAL.tv=d.btv;render()}
  else if(d.bpg){BAL.pg=d.bpg;render()}
  else if(t.id==='balOk')balFinaliza();
  else if(t.id==='busca')openBusca();
  else if(t.id==='registrar')openRegistrar();
  else if(t.id==='menuTd')openMenu();
  else if(d.chk!=null&&t.dataset.chk!==undefined){chkSt=chkSt===d.chk?'':d.chk;render()}
  else if(t.id==='rmGo'){carregaResumo()}
  else if(d.rmm){rmSt.mes=d.rmm;rmSt.res=null;carregaResumo()}
  else if(t.id==='balLimpa'){BAL.cart={};BAL.obs='';render()}
  else if(d.cmd)imprimeVias(S.pedidos.find(x=>x.id===d.cmd),'coz');
  else if(d.cmdest)imprimeVias(S.pedidos.find(x=>x.id===d.cmdest),'est');
  else if(d.reimp){t.disabled=true;const f=impFalha.get(d.reimp),p=S.pedidos.find(x=>x.id===d.reimp);if(p)await imprimeVias(p,f?.qual);else{impFalha.delete(d.reimp);rerender()}}
  else if(t.id==='impCon'){try{await escolheImp();localStorage.setItem('sj-imp','1');impOk=true;toast('Impressora conectada. Faça um teste.');rerender()}catch(e){if(e.name!=='NotFoundError')toast('Não consegui conectar. Tente de novo.')}}
  else if(d.avalia!==undefined){t.disabled=true;await imprimeAvalia();t.disabled=false}
  else if(t.id==='medImp'){t.disabled=true;await imprimeMedidas();t.disabled=false}
  else if(t.id==='impSai'){const p=await portaImp();await p?.forget?.().catch(()=>{});localStorage.removeItem('sj-imp');impOk=false;toast('Impressora desconectada do app.');rerender()}
  else if(t.id==='impTeste'){t.disabled=true;const it=(q,nome,p)=>({q,nome,p});await imprimeVias({id:'teste',num:'TESTE',teste:true,data:hoje(),hora:new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}),cliNome:'João da Conceição',itens:[it(2,'Espeto de coração (exemplo)',10),it(1,'Jantinha completa com feijão, arroz e mandioca (exemplo)',25)],subtotal:45,total:45,obs:'Teste de impressão: sem cebola'});t.disabled=false}
  else if(d.lcp!=null&&t.dataset.lcp!==undefined){const g=listaCompras();try{await navigator.clipboard.writeText(txtLista(d.lcp,g[d.lcp]||[]));toast('Lista copiada. Cole no WhatsApp.')}catch(_){toast('Não deu para copiar neste aparelho.')}}
  else if(d.lcc!=null&&t.dataset.lcc!==undefined){openCompra('',d.lcc)}
  else if(d.prevd!=null){prevDia=+d.prevd;render()}
  else if(t.id==='rTroco')openTroco();
  else if(d.hpes!=null&&t.dataset.hpes!==undefined){histSt.pes=d.hpes;render()}
  else if(t.id==='histMais'){histSt.lim+=200;carregaHist()}
  else if(d.kest){kdsEst=d.kest===estFinal()?.id?'':d.kest;localStorage.setItem('sj-estacao',kdsEst);render()}
  else if(d.pe){const p=S.pedidos.find(x=>x.id===d.pe);if(!p)return;const bt=batch();const u={['prepE.'+d.est]:d.to,prepT:Date.now(),prepPor:S.email};if(d.to!=='novo'&&prepDe(p)==='novo'&&!p.prep)u.prep='novo';bt.update(ref('pedidos/'+d.pe),u);commit(bt,'')}
  else if(d.prep){const bt=batch();bt.update(ref('pedidos/'+d.prep),{prep:d.to,prepT:Date.now(),prepPor:S.email});commit(bt,'');avisaCanal(d.prep,d.to)}
  else if(t.id==='kdsEnt'){kdsVer=!kdsVer;render()}
  else if(t.id==='kdsFull'){document.body.classList.toggle('kfull');if(document.body.classList.contains('kfull'))document.documentElement.requestFullscreen?.().catch(()=>{});else document.exitFullscreen?.().catch(()=>{})}
  else if(t.id==='lojaTg'){const ab=(S.cfg.card||{}).aberto!==false;const bt=batch();bt.set(ref('cfg/geral'),{card:{aberto:!ab}},{merge:true});commit(bt,ab?'Restaurante fechado: o cardápio não aceita pedidos.':'Restaurante aberto para pedidos.')}
  else if(t.id==='saveCard'){const g=k=>$('#cd_'+k).value.trim();const card={whats:soTel(g('whats')),end:g('end'),horas:lerHoras(),horario:'',maps:g('maps'),pix:g('pix'),aviso:g('aviso'),ag:{on:$('#ag_on').checked,int:+$('#ag_int').value,ant:+$('#ag_ant').value,fim:+$('#ag_fim').value,dias:+$('#ag_dias').value}};const bt=batch();bt.set(ref('cfg/geral'),{card},{merge:true});cardSujo=false;commit(bt,'Cardápio salvo. Em instantes aparece no site.')}
  else if(d.hadd!=null){const ht=t.closest('.ht');t.insertAdjacentHTML('beforebegin','<span class="tp" data-k="1"><input type="time" data-ab value="11:00" aria-label="Abre"><em>às</em><input type="time" data-fe value="14:00" aria-label="Fecha"><button type="button" class="btn s x" data-hrm>Tirar</button></span>');t.remove()}
  else if(d.hrm!=null){const ht=t.closest('.ht');t.closest('.tp').remove();ht.querySelector('.fech').insertAdjacentHTML('beforebegin','<button type="button" class="btn s" data-hadd>+ 2º horário</button>')}
  else if(t.id==='hCopia'){const h=lerHoras(),pd=DORD.find(x=>h[x].on&&h[x].t.length),seg=pd!=null?h[pd]:null;if(!seg){toast('Ligue e preencha um dia primeiro.');return}const els=[...document.querySelectorAll('.hd')];const n={};DORD.forEach(x=>n[x]={on:h[x].on,t:seg.t.map(p=>({...p}))});document.querySelector('.hrs').outerHTML=horasEditor(n).replace(/<div class="row"[\s\S]*$/,'');toast('Horário copiado. Toque em Salvar.')}
  else if(t.id==='cpCard'){try{await navigator.clipboard.writeText(linkCard());toast('Link copiado.')}catch(_){toast('Não deu para copiar.')}}
  else if(t.id==='addMail'){const m=$('#novoEmail').value.trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)){toast('Digite um e-mail válido.');return}if(S.acesso.includes(m)){toast('Esse e-mail já tem acesso.');return}const bt=batch();bSet(bt,'cfg/acesso',{emails:[...S.acesso,m],niveis:{...S.niveis,[m]:$('#novoNivel').value}});$('#novoEmail').value='';$('#novoEmail').blur();commit(bt,'Acesso liberado para '+m);rerender()}
  else if(d.rmail){confirmBtn(t,()=>{const nv={...S.niveis};delete nv[d.rmail];const bt=batch();bSet(bt,'cfg/acesso',{emails:S.acesso.filter(x=>x!==d.rmail),niveis:nv});commit(bt,'Acesso removido.')})}
  else if(t.id==='sair')sair();
  else if(t.id==='copyList'){const txt='Lista de compras – Santa Jantinha ('+brDia(hoje())+')\n'+lista(S.prod).filter(p=>baixo(p)&&!temRec(p)).map(p=>`- ${p.nome}: ${fmtQ(Math.max(num(p.min)*2-num(p.estoque),0),p.un)}`).join('\n');try{await navigator.clipboard.writeText(txt);toast('Lista copiada. Cole no WhatsApp.')}catch(_){toast('Não deu para copiar neste aparelho.')}}
});

/* ================= login e dados ================= */
let unsubs=[];
function sair(){unsubs.forEach(u=>u());unsubs=[];signOut(auth)}
function telaLogin(msg){S.on=false;buzina();$('#tabs').style.display='none';$('#atu').style.display='none';$('#v').innerHTML=`<div class="wrap"><img class="loginlogo" src="logo.webp" alt="Santa Jantinha"></div>`+hero('Controle de cozinha','Entre com a sua conta Google para usar.')+`<div class="wrap"><div class="row" style="margin-top:16px"><button class="btn p" id="login">Entrar com Google</button></div>${msg?`<p class="note">${msg}</p>`:''}</div>`;
  $('#login').onclick=async()=>{try{await signInWithPopup(auth,new GoogleAuthProvider())}catch(e){if(e.code==='auth/popup-blocked')toast('O navegador bloqueou a janela de login. Permita janelas pop-up para este site e tente de novo.');else if(e.code==='auth/operation-not-supported-in-this-environment')signInWithRedirect(auth,new GoogleAuthProvider());else if(e.code!=='auth/popup-closed-by-user'&&e.code!=='auth/cancelled-popup-request')toast('Não foi possível entrar. Tente de novo.')}};$('#sync').textContent='Desconectada'}
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
let timer,rt=0;
function rerender(){if(!S.on)return;cancelAnimationFrame(rt);rt=requestAnimationFrame(()=>{const a=document.activeElement;if(view==='cardapio'&&cardSujo)return;if(a&&(a.id==='novoEmail'||a.id==='novoNivel'||a.id==='ideiaTxt'||a.id==='dq'||a.id==='cfgCmv'||a.id==='cfgMk'||a.id==='ponteUrl'||a.dataset?.delmapa||a.id==='zConf'))return;if(view==='produtos'&&a&&a.id==='q'){$('#lst').innerHTML=listaProd();return}render();badgeEnc()})}
renderTabs();
onAuthStateChanged(auth,async u=>{
  unsubs.forEach(x=>x());unsubs=[];S.ready=false;S.nuvem.clear();
  if(!u){telaLogin();return}
  S.email=(u.email||'').toLowerCase();S.nome=u.displayName||'';S.dona=(await sha(S.email))===DONA_HASH;
  $('#tabs').style.display='';$('#atu').style.display='';$('#sync').textContent='Conectando…';S.on=true;route();
  clearTimeout(timer);timer=setTimeout(()=>{$('#sync').textContent='Sem conexão'},10000);
  const negado=()=>{clearTimeout(timer);unsubs.forEach(x=>x());unsubs=[];telaLogin(`O e-mail ${esc(S.email)} ainda não tem acesso. Peça para a dona liberar em Configurações › Equipe e depois entre de novo.`)};
  const fail=e=>{if(e&&e.code==='permission-denied')negado();else $('#sync').textContent='Sem conexão'};
  let pend=new Set(['produtos','receitas']),iniciado=false;
  const done=(k,s)=>{pend.delete(k);if(!pend.size&&!S.ready){S.ready=true}if(!s.metadata.fromCache){S.nuvem.add(k);clearTimeout(timer);$('#sync').textContent=s.metadata.hasPendingWrites?'Salvando…':'Salvo na nuvem'}};
  const sub=(q,fn,k)=>unsubs.push(onSnapshot(q,{includeMetadataChanges:true},s=>{fn(s);done(k,s);if(k==='encomendas'||k==='produtos')buzina();rerender();agendaCard();agendaDel()},e=>{if(k==='extrato'){S.ext=[];return}if(k==='delivery'){S.del=[];return}fail(e)}));
  const toMap=s=>{const o={};s.docs.forEach(d=>o[d.id]={...d.data(),id:d.id});return o};
  const inicia=()=>{iniciado=true;renderTabs();route();
    sub(collection(fs,'produtos'),s=>S.prod=toMap(s),'produtos');
    sub(collection(fs,'receitas'),s=>S.rec=toMap(s),'receitas');
    sub(query(collection(fs,'movs'),orderBy('t','desc'),limit(80)),s=>S.movs=s.docs.map(d=>({...d.data(),id:d.id})),'movs');
    sub(collection(fs,'fotos'),s=>{S.fotos=toMap(s)},'fotos');
    sub(query(collection(fs,'encomendas'),orderBy('t','desc'),limit(60)),s=>{S.enc=s.docs.map(d=>({...d.data(),id:d.id}));avisaEnc()},'encomendas');
    sub(query(collection(fs,'delivery'),orderBy('t','desc'),limit(80)),s=>{S.del=s.docs.map(d=>({...d.data(),id:d.id}));avisaDel()},'delivery');
    sub(query(collection(fs,'lotes'),orderBy('t','desc'),limit(400)),s=>S.lotes=s.docs.map(d=>({...d.data(),id:d.id})),'lotes');
    sub(query(collection(fs,'caixas'),orderBy('dia','desc'),limit(90)),s=>S.caixas=toMap(s),'caixas');
    sub(collection(fs,'cardapio'),s=>{S.card=toMap(s);if(!s.metadata.fromCache)S.cardOk=true},'cardapio');
    sub(query(collection(fs,'pedidos'),orderBy('t','desc'),limit(400)),s=>{S.pedidos=s.docs.map(d=>({...d.data(),id:d.id}));avisaKds();agendaAuto()},'pedidos');
    if(adm()){sub(query(collection(fs,'compras'),orderBy('t','desc'),limit(60)),s=>S.compras=s.docs.map(d=>({...d.data(),id:d.id})),'compras');
      sub(collection(fs,'contas'),s=>S.contas=toMap(s),'contas');
      sub(collection(fs,'extrato'),s=>S.ext=s.docs.map(d=>({...d.data(),id:d.id})),'extrato')}
    Object.keys(CADS).forEach(c=>sub(collection(fs,c),s=>{S.cad[c]=toMap(s);if((c==='categorias'||c==='tiposdespesa'||c==='contasfin'||c==='estacoes')&&s.empty&&!s.metadata.fromCache)setTimeout(()=>semeiaLista(c),1500)},c));
    sub(doc(fs,'cfg/geral'),s=>{if(s.exists())S.cfg={...S.cfg,...s.data()};if(!s.metadata.fromCache)S.cfgOk=true},'cfg');
    sub(S.dona?collection(fs,'ideias'):query(collection(fs,'ideias'),where('por','==',S.email)),s=>S.ideias=s.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.t||0)-(a.t||0)),'ideias')};
  sub(doc(fs,'cfg/acesso'),s=>{const d=s.exists()?s.data():{};S.acesso=d.emails||[];S.niveis=d.niveis||{};S.inicioMap=d.inicio||{};
    const nv=S.dona?'total':(S.niveis[S.email]||'func');
    if(iniciado&&nv!==S.nivel){location.reload();return}S.nivel=nv;if(!iniciado)inicia()},'acesso');
});

/* ================= instalar como programa ================= */
let instEv=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('#inst').classList.add('show')});
$('#inst').onclick=async()=>{if(!instEv)return;instEv.prompt();await instEv.userChoice;instEv=null;$('#inst').classList.remove('show')};
addEventListener('appinstalled',()=>{$('#inst').classList.remove('show');toast('Instalado! Procure o ícone “Santa Jantinha” no computador.')});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* ================= atualizar versão e configurações ================= */
const VERSAO=__VER__;let temNova=false;
const btCfg=$('#atu');
function marcaCfg(){btCfg.classList.toggle('on',view==='ajustes');btCfg.querySelector('.dot').hidden=!temNova;btCfg.title=temNova?'Configurações (tem versão nova do app)':'Configurações'}
addEventListener('hashchange',()=>setTimeout(marcaCfg));marcaCfg();
async function atualizar(b){if(b){b.disabled=true;b.textContent='Atualizando…'}
  try{const rs=await navigator.serviceWorker?.getRegistrations();await Promise.all((rs||[]).map(r=>r.unregister()))}catch(e){}
  try{const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)))}catch(e){}
  try{await Promise.all(['./','index.html','config.js','versao.json'].map(u=>fetch(u,{cache:'reload'})))}catch(e){}
  location.replace(location.pathname+'?atualizado='+Date.now()+location.hash)}
async function checaVersao(){try{const r=await fetch('versao.json?t='+Date.now(),{cache:'no-store'});const j=await r.json();
  const n=!!(j.v&&j.v!==VERSAO);if(n!==temNova){temNova=n;marcaCfg();if(view==='ajustes')rerender()}}catch(e){}}
checaVersao();setInterval(checaVersao,3*60*1000);addEventListener('focus',checaVersao);
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.id==='btAtualizar')atualizar(t);
  else if(t.dataset.tema){localStorage.setItem('sj-tema',t.dataset.tema);aplicaAparencia();render()}
  else if(t.dataset.cor){localStorage.setItem('sj-'+t.dataset.cor,t.dataset.v);aplicaAparencia();render()}
  else if(t.id==='apPadrao'){['sj-tema','sj-fundo','sj-dest'].forEach(k=>localStorage.removeItem(k));aplicaAparencia();render()}
  else if(t.id==='addIdeia'){const x=$('#ideiaTxt'),v=x.value.trim();if(!v){x.focus();toast('Escreva a ideia.');return}const k=newId('ideias');const bt=batch();bSet(bt,'ideias/'+k,{id:k,texto:v,t:Date.now(),dia:hoje(),por:S.email,porNome:S.nome,aprovada:false,feita:false});x.value='';x.blur();commit(bt,'Ideia salva.')}
  else if(t.dataset.ideia&&S.dona){const i=(S.ideias||[]).find(z=>z.id===t.dataset.iid);if(!i)return;const v=t.dataset.ideia;const bt=batch();bt.update(ref('ideias/'+i.id),{aprovada:v!=='nova',feita:v==='feita',okPor:S.email,okEm:hoje()});commit(bt,{ok:'Ideia aprovada.',feita:'Ideia marcada como feita.',nova:'Ok retirado.'}[v])}
  else if(t.dataset.fid!=null){filtro.id=t.dataset.fid;render()}
  else if(t.dataset.ideiadel){const id=t.dataset.ideiadel;confirmBtn(t,()=>{const bt=batch();bt.delete(ref('ideias/'+id));commit(bt,'Ideia apagada.')})}
});
document.addEventListener('change',e=>{const k=e.target.dataset?.corlivre;if(k){localStorage.setItem('sj-'+k,e.target.value);aplicaAparencia();render()}});

/* bolinha de status da nuvem */
{const sy=$('#sync');const f=()=>{const t=sy.textContent;sy.className=/Salvo/.test(t)?'ok':/Sem|Descon/.test(t)?'off':'wait'};new MutationObserver(f).observe(sy,{childList:true,characterData:true,subtree:true});f()}

document.addEventListener('change',e=>{const m=e.target.dataset?.ini;if(!m)return;const bt=batch();bt.set(ref('cfg/acesso'),{inicio:{...(S.inicioMap||{}),[m]:e.target.value}},{merge:true});commit(bt,'Tela inicial de '+m+': '+(TABS_ALL.find(t=>t[0]===e.target.value)||[,''])[1])});
document.addEventListener('change',e=>{if(e.target.id==='meuIni'){if(e.target.value)localStorage.setItem('sj-inicio',e.target.value);else localStorage.removeItem('sj-inicio');toast('Pronto. Este aparelho vai abrir em: '+(e.target.selectedOptions[0]?.textContent||''))}});
document.addEventListener('change',e=>{const m=e.target.dataset?.nivel;if(!m)return;const bt=batch();bSet(bt,'cfg/acesso',{emails:S.acesso,niveis:{...S.niveis,[m]:e.target.value}});commit(bt,'Acesso alterado.')});
