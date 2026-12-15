// Formulaires sur Vercel : base Turso, par son API HTTP. Réglages : TURSO_DATABASE_URL et TURSO_AUTH_TOKEN.
import {randomUUID} from 'node:crypto'
import {valider} from './valider.mjs'
// Préfixe : la base peut servir à d'autres projets.
const tables={
 candidatures:'pseudo TEXT NOT NULL, ville TEXT, nationalite TEXT, club TEXT, poste TEXT, numero INTEGER, ovr INTEGER, stats TEXT, consentement INTEGER NOT NULL',
 retours:'categorie TEXT, message TEXT NOT NULL'}
const pretes=new Set(),limit=new Map()
export const actif=()=>!!(process.env.TURSO_DATABASE_URL&&process.env.TURSO_AUTH_TOKEN)
export const repondre=(status,corps)=>Response.json(corps,{status,headers:{'Cache-Control':'no-store'}})
const valeur=v=>v===null?{type:'null'}:typeof v==='number'?{type:'integer',value:String(v)}:{type:'text',value:v}
async function executer(requetes){
 const r=await fetch(process.env.TURSO_DATABASE_URL.trim().replace(/^libsql:/,'https:').replace(/\/$/,'')+'/v2/pipeline',{method:'POST',signal:AbortSignal.timeout(8000),
  headers:{Authorization:'Bearer '+process.env.TURSO_AUTH_TOKEN.trim(),'Content-Type':'application/json'},
  body:JSON.stringify({requests:[...requetes.map(([sql,args=[]])=>({type:'execute',stmt:{sql,args:args.map(valeur)}})),{type:'close'}]})})
 if(!r.ok)throw Error('Turso '+r.status)
 const {results}=await r.json(),faute=results.find(x=>x.type==='error')
 if(faute)throw Error(faute.error.message)
 return results.slice(0,-1).map(x=>x.response.result)
}
export async function deposer(table,request){
 const dire=(status,id)=>repondre(status,{id,ok:status===201}),h=request.headers
 if(!actif())return dire(503)
 if(h.get('content-type')?.split(';')[0]!=='application/json')return dire(415)
 const origine=h.get('origin')
 if(origine&&!['http://','https://'].some(p=>origine===p+h.get('host')))return dire(403)
 // Par visiteur, dans cette instance seulement : l'adresse n'est jamais enregistrée.
 const now=Date.now(),ip=h.get('x-real-ip')||''
 for(const [k,v] of limit)if(v.end<now)limit.delete(k)
 const entry=limit.get(ip)||{count:0,end:now+60000}
 limit.set(ip,entry)
 if(++entry.count>15)return dire(429)
 let data
 try{
  if(+h.get('content-length')>16000)return dire(413)
  const texte=await request.text()
  if(texte.length>16000)return dire(413)
  data=JSON.parse(texte)
 }catch{return dire(400)}
 const ligne=valider(table,data)
 if(!ligne)return dire(422)
 const id=randomUUID(),nom='maracana_'+table,cols=['id',...Object.keys(ligne)]
 try{
  const creer=pretes.has(table)?[]:[
   [`CREATE TABLE IF NOT EXISTS ${nom} (id TEXT PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP, statut TEXT DEFAULT 'nouveau', ${tables[table]})`],
   [`CREATE INDEX IF NOT EXISTS ${nom}_date ON ${nom}(created_at)`]]
  // Pour tout le site : 60 envois par minute au plus.
  const r=await executer([...creer,[`INSERT INTO ${nom}(${cols}) SELECT ${cols.map(()=>'?')} WHERE (SELECT count(*) FROM ${nom} WHERE created_at>datetime('now','-1 minute'))<60`,[id,...Object.values(ligne)]]])
  pretes.add(table)
  return r.at(-1).affected_row_count?dire(201,id):dire(429)
 }catch(e){console.error(e.message);return dire(500)}
}
