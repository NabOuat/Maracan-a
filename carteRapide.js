import {renderCard,enPng,teams} from './playerCard'
let travailleur,numero=0
const attentes=new Map()
function demander(message){
 if(!travailleur){
  travailleur=new Worker(new URL('./carteTravail.js',import.meta.url),{type:'module'})
  travailleur.onmessage=({data:{n,r,e}})=>{const [ok,non]=attentes.get(n);attentes.delete(n);e?non(Error(e)):ok(r)}
  travailleur.onerror=()=>{attentes.forEach(([,non])=>non(Error('carte')));attentes.clear();travailleur=null}
 }
 return new Promise((ok,non)=>{attentes.set(++numero,[ok,non]);travailleur.postMessage({n:numero,...message})})
}
// Image prête à afficher, ou PNG en pleine taille. Sans travailleur (vieux navigateur, écusson de secours en SVG), dessin dans la page.
export async function carteEn(carte,options,png){
 if(typeof OffscreenCanvas!=='undefined'&&teams.find(x=>x[0]===carte.club)[5])try{return await demander({carte,options,png})}catch{}
 const t=await renderCard(carte,options)
 return png?enPng(t):t
}
