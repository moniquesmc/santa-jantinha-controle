/* Telefone do Brasil só com números: DDD + número (10 ou 11 dígitos).
   Tira o 0 da frente e o 55 do país, que muita gente digita ou o celular preenche sozinho.
   Só tira quando sobra número: DDD 55 (RS) e 0800 continuam inteiros. */
const semZero=d=>d.length>10&&!/^0[3589]00/.test(d)?d.replace(/^0+/,''):d;
export const soTel=v=>{const d=semZero(String(v??'').replace(/\D/g,''));return d.length>11&&d.startsWith('55')?semZero(d.slice(2)):d};
