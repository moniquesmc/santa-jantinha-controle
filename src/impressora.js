/* Impressora térmica Bematech MP-4200 TH ligada no USB: o Chrome/Edge conversa direto com ela (porta serial USB),
   sem janela de impressão e sem instalar programa. Bobina de 80 mm = 42 letras por linha (fonte padrão no modo ESC/POS). */
import {LOGO_BITS,LOGO_X,LOGO_Y,ESTRELA_BITS} from './logo-imp.js';
export const COLS=42;
export const temSerial=()=>'serial' in navigator;

/* ---- texto em CP850 (acentos do português) ---- */
const CP={'á':0xA0,'à':0x85,'â':0x83,'ã':0xC6,'ä':0x84,'é':0x82,'è':0x8A,'ê':0x88,'í':0xA1,'ó':0xA2,'ô':0x93,'õ':0xE4,'ö':0x94,'ú':0xA3,'ü':0x81,'ç':0x87,'ñ':0xA4,
  'Á':0xB5,'À':0xB7,'Â':0xB6,'Ã':0xC7,'É':0x90,'Ê':0xD2,'Í':0xD6,'Ó':0xE0,'Ô':0xE2,'Õ':0xE5,'Ú':0xE9,'Ü':0x9A,'Ç':0x80,'Ñ':0xA5,'º':0xA7,'ª':0xA6,'°':0xF8,'·':0xFA,'½':0xAB,'¼':0xAC};
const limpa=s=>String(s??'').normalize('NFC').replace(/[\u00a0\u202f\u2009]/g,' ').replace(/[–—−]/g,'-').replace(/×/g,'x').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/…/g,'...').replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,'').replace(/[\x00-\x1f\x7f]/g,' ');
export function cp850(s){return [...limpa(s)].map(c=>{const n=c.codePointAt(0);if(n<128)return n;if(CP[c])return CP[c];const b=c.normalize('NFD').codePointAt(0);return b<128?b:63})}

/* ---- quebra de linha por palavra ---- */
export function quebra(s,larg){const out=[];let l='';for(let w of limpa(s).split(/\s+/).filter(Boolean)){
    while(w.length>larg){if(l){out.push(l);l=''}out.push(w.slice(0,larg));w=w.slice(larg)}
    if(!w)continue;if(!l)l=w;else if(l.length+1+w.length<=larg)l+=' '+w;else{out.push(l);l=w}}
  if(l||!out.length)out.push(l);return out}

/* Linhas da notinha: {t:texto, c:centro, b:negrito, w:largura 1-3, h:altura 1-3} | {e:esquerda, d:direita, b, w, h} | {hr:1} | {logo:1} | {estrelas:1} */
/* Cada via sai solta: no modo ESC/POS a MP-4200 só faz corte parcial (fica presa por uma pontinha), então o corte
   total é pedido no modo ESC/Bema (GS F9 20 0 + ESC i). Os dois modos são temporários, não gravam na impressora. */
export function escpos(vias){const o=[];
  const linha=(t,{c,b,w=1,h=1}={})=>{o.push(0x1B,0x61,c?1:0,0x1B,0x45,b?1:0,0x1D,0x21,((w-1)<<4)|(h-1),...cp850(t),10)};
  const figura=(x,y,bits)=>{o.push(0x1B,0x61,1,0x1D,0x2A,x,y);for(const c of bits)o.push(c.charCodeAt(0));o.push(0x1D,0x2F,0)};
  for(const v of vias){o.push(0x1D,0xF9,0x20,1,0x1B,0x40,0x1B,0x74,2);for(const l of v){
      if(l.logo)figura(LOGO_X,LOGO_Y,atob(LOGO_BITS));
      else if(l.estrelas)figura(30,6,atob(ESTRELA_BITS).repeat(5));
      else if(l.hr)linha('-'.repeat(COLS));
      else if(l.e!=null){const n=Math.floor(COLS/(l.w||1)),d=limpa(l.d),ls=quebra(l.e,n-d.length-1),u=ls.pop();ls.forEach(x=>linha(x,l));linha(u.padEnd(n-d.length)+d,l)}
      else quebra(l.t,Math.floor(COLS/(l.w||1))).forEach(x=>linha(x,l))}
    o.push(0x1D,0x21,0,0x1B,0x45,0,0x1B,0x64,5,0x1D,0xF9,0x20,0,0x1B,0x69)}
  o.push(0x1D,0xF9,0x20,1); /* devolve a impressora em ESC/POS: é o modo que o programa do iFood usa (no ESC/Bema ele sai cheio de "B!!") */
  return new Uint8Array(o)}

/* ---- conversa com a impressora ---- */
const espera=(p,ms,msg)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error(msg)),ms)})]).finally(()=>clearTimeout(t))};
export async function portaImp(){if(!temSerial())return null;return (await navigator.serial.getPorts())[0]||null}
/* precisa ser chamada direto do toque num botão (regra do navegador) */
export async function escolheImp(){const nova=await navigator.serial.requestPort();
  for(const p of await navigator.serial.getPorts())if(p!==nova)await p.forget?.().catch(()=>{});return nova}

/* pergunta de estado (DLE EOT n): devolve o byte ou null se a impressora não responder */
async function pergunta(port,n){const w=port.writable.getWriter();try{await espera(w.write(new Uint8Array([0x10,4,n])),3000,'parada')}finally{w.releaseLock()}
  const r=port.readable.getReader();let t;try{t=setTimeout(()=>r.cancel().catch(()=>{}),700);const {value}=await r.read();const b=value?.[value.length-1];return b!=null&&(b&0x93)===0x12?b:null}catch(_){return null}finally{clearTimeout(t);r.releaseLock()}}

async function manda(dados){const port=await portaImp();if(!port)throw new Error('A impressora está desligada ou fora do cabo USB.');
  try{await port.open({baudRate:115200})}catch(e){throw new Error('Não consegui falar com a impressora. Veja se ela está ligada e se outro programa não está usando.')}
  try{await port.setSignals({dataTerminalReady:true,requestToSend:true}).catch(()=>{});
    const off=await pergunta(port,2);
    if(off!=null&&off&4)throw new Error('A tampa da impressora está aberta.');
    if(off!=null&&off&0x20)throw new Error('Acabou o papel da impressora.');
    const w=port.writable.getWriter();
    try{await espera(w.write(dados).then(()=>w.close()),10000,'A impressora não respondeu. Veja se está ligada e com papel.')}catch(e){w.abort().catch(()=>{});throw e}
  }finally{await espera(port.close(),3000,'').catch(()=>{})}}
/* uma impressão por vez, mesmo com o app aberto em mais de uma janela */
export const imprimeSerial=dados=>navigator.locks.request('sj-impressora',()=>manda(dados));
