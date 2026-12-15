// Identité fixe d'une carte : même pseudo et même club, même note. Partagé par la page et inbox.mjs.
export const roles=['ATT','MIL','DEF','DB']
export function suite(texte){
 let h=2166136261
 for(const c of texte)h=Math.imul(h^c.codePointAt(0),16777619)
 return ()=>{h=h+0x6D2B79F5|0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}
}
export function tirage(name,club,role){
 const r=suite(name.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase()+'|'+club)
 const ovr=55+Math.floor(r()*16)+Math.floor(r()*17)
 const forts={ATT:[0,1,3],MIL:[2,3],DEF:[4,5],DB:[0,1,2]}[role]
 const stats=Array.from({length:6},(_,i)=>Math.max(30,Math.min(99,ovr+Math.floor(r()*9)+(forts.includes(i)?0:-11))))
 return {ovr,stats}
}
// Mêmes paliers que les cartes du jeu : bronze, argent, or, légende.
export const rarete=ovr=>ovr<58?0:ovr<66?1:ovr<75?2:3
