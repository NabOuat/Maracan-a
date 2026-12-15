import {readFileSync} from 'node:fs'
import {roles,tirage} from './identite.js'
const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url)))
const ids=new Set(Object.values(catalog.clubs).flat().map(x=>x[0]))
const string=(s,max,min=0)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max&&!s.includes('\0')
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
// Envoi vérifié, en colonnes prêtes à enregistrer, ou null. Partagé par inbox.mjs (SQLite) et depot.mjs (Turso).
export function valider(table,data){
 if(!data||typeof data!=='object')return null
 if(table==='retours'){
  if(!['suggestion','critique','bug','autre'].includes(data.category)||!string(data.message,2000,5))return null
  return {categorie:data.category,message:data.message.trim()}
 }
 // Note et statistiques recalculées ici. Aucune image reçue : la carte se refait avec carte.mjs.
 const {name,city,nation,club,role,number,consent}=data
 if(consent!==true||!string(name,26,1)||!string(city,32)||!string(nation,10,2)||!Object.hasOwn(catalog.nations,nation)||!ids.has(club)||!roles.includes(role)||!integer(number,1,99))return null
 const {ovr,stats}=tirage(name,club,role)
 return {pseudo:name.trim(),ville:city.trim()||null,nationalite:nation,club,poste:role,numero:number,ovr,stats:JSON.stringify(stats),consentement:1}
}
