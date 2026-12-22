/* Dados da loja usados enquanto a aba Cardápio › Informações da loja estiver vazia. O que for salvo lá vale mais. */
const TODO_DIA={on:true,t:[{a:'19:00',f:'01:00'}]};
export const LOJA={
  end:'Rua PB11, Qd. 24, Lt. 34 - Parque Brasília 2ª Etapa, Anápolis - GO',
  whats:'62994868207',
  /* ponto da loja no mapa, enviado pela Monique (buscar pelo endereço cai em outra rua) */
  maps:'https://www.google.com/maps/search/?api=1&query=-16.3244056,-48.916885',
  horas:Object.fromEntries([0,1,2,3,4,5,6].map(d=>[d,TODO_DIA]))};
/* o mapa padrão só serve para o endereço padrão */
export const comLoja=c=>{c=c||{};const end=c.end||LOJA.end;return {...c,end,whats:c.whats||LOJA.whats,maps:c.maps||(end===LOJA.end?LOJA.maps:''),horas:c.horas||(c.horario?null:LOJA.horas)}};
/* endereço que os clientes usam (Firebase Hosting, pasta hosting/) */
export const LINK_CARDAPIO='https://santa-jantinha.web.app/';
