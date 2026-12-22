/* Dados da loja usados enquanto a aba Cardápio › Informações da loja estiver vazia. O que for salvo lá vale mais. */
const TODO_DIA={on:true,t:[{a:'19:00',f:'01:00'}]};
export const LOJA={
  end:'Rua PB11, Qd. 24, Lt. 34 - Parque Brasília 2ª Etapa, Anápolis - GO',
  whats:'62994868207',
  /* busca pela rua e CEP: com quadra e lote o Google Maps cai em outra rua (PB 48) */
  maps:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent('Rua PB 11, Parque Brasília 2ª Etapa, Anápolis - GO, 75093-783'),
  horas:Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,TODO_DIA]))};
/* o mapa padrão só serve para o endereço padrão */
export const comLoja=c=>{c=c||{};const end=c.end||LOJA.end;return {...c,end,whats:c.whats||LOJA.whats,maps:c.maps||(end===LOJA.end?LOJA.maps:''),horas:c.horas||(c.horario?null:LOJA.horas)}};
