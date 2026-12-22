/* Buzina dos pedidos: som próprio, feito aqui mesmo (nenhum arquivo de áudio).
   O toque inteiro é um trecho em repetição, sem depender de relógio da página: o navegador atrasa
   os relógios quando a janela está atrás de outra, e assim a buzina não falha. */
let ctx=null,trecho=null,tocando=null;
const TOQUES=[[0,.28],[.38,.28],[.76,.75]],CICLO=2.6;/* bi-bi-biiii e uma pausa */
function monta(c){const sr=c.sampleRate,b=c.createBuffer(1,Math.round(sr*CICLO),sr),d=b.getChannelData(0);
  for(const[ini,dur]of TOQUES){const i0=Math.round(ini*sr),n=Math.round(dur*sr);
    for(let i=0;i<n;i++){const t=i/sr;let v=0;for(const f of[415,523])for(let h=1;h<=7;h++)v+=Math.sin(2*Math.PI*f*h*t)/h;
      d[i0+i]=Math.tanh(v*1.3)*.9*Math.min(1,t/.012,(dur-t)/.03)}}
  return b}
/* o navegador só libera som depois de um toque ou clique na página */
export function preparaSom(aoMudar){if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ctx=new A();ctx.onstatechange=aoMudar}if(ctx.state!=='running')ctx.resume().catch(()=>{})}
export const somLiberado=()=>ctx?.state==='running';
export const somTocando=()=>!!tocando;
export function tocaBuzina(repete){if(!ctx||(tocando&&repete))return;if(!trecho)trecho=monta(ctx);const s=ctx.createBufferSource();s.buffer=trecho;s.loop=!!repete;s.connect(ctx.destination);s.start();if(repete)tocando=s}
export function paraBuzina(){if(tocando){try{tocando.stop()}catch(_){}tocando.disconnect();tocando=null}}
