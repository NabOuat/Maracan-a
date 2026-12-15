import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join,dirname} from 'node:path'
import {randomUUID} from 'node:crypto'
import {roles,tirage} from './identite.js'
const catalog=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url)))
const ids=new Set(Object.values(catalog.clubs).flat().map(x=>x[0]))
const string=(s,max,min=0)=>typeof s==='string'&&s.trim().length>=min&&s.length<=max&&!s.includes('\0')
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
export function inbox(file=process.env.MARACANA_DB||join(homedir(),'.maracana27','community.sqlite')){
 mkdirSync(dirname(file),{recursive:true,mode:0o700})
 const db=new DatabaseSync(file)
 db.exec(`PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS candidatures (
 id TEXT PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP, statut TEXT DEFAULT 'nouveau',
 pseudo TEXT NOT NULL, age INTEGER, ville TEXT, nationalite TEXT, club TEXT, poste TEXT, numero INTEGER,
 ovr INTEGER, stats TEXT, carte_png BLOB NOT NULL, consentement INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS retours (
 id TEXT PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP, statut TEXT DEFAULT 'nouveau',
 categorie TEXT, message TEXT NOT NULL);`)
 const limit=new Map()
 async function handler(req,res,next){
  const path=req.url.split('?')[0]
  if(!path.startsWith('/api/'))return next()
  function send(code,id){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({id,ok:code===201}))}
  if(path==='/api/etat'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end('{"ok":true}')}
  if(!['/api/candidatures','/api/retours'].includes(path))return send(404)
  if(req.method!=='POST')return send(405)
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return send(415)
  if(req.headers.origin&&!['http://','https://'].some(p=>req.headers.origin===p+req.headers.host))return send(403)
  const now=Date.now(),key=process.env.MARACANA_PROXY&&req.headers['x-forwarded-for']?.split(',').at(-1).trim()||req.socket.remoteAddress
  for(const [ip,v] of limit)if(v.end<now)limit.delete(ip)
  const entry=limit.get(key)||{count:0,end:now+60000}
  limit.set(key,entry)
  if(++entry.count>15)return send(429)
  let data
  try{
   let size=0,chunks=[]
   for await(const chunk of req){size+=chunk.length;if(size>16000)return send(413);chunks.push(chunk)}
   data=JSON.parse(Buffer.concat(chunks).toString())
  }catch{return send(400)}
  if(!data||typeof data!=='object')return send(400)
  const id=randomUUID()
  try{
   if(path.endsWith('retours')){
    if(!['suggestion','critique','bug','autre'].includes(data.category)||!string(data.message,2000,5))return send(422)
    db.prepare('INSERT INTO retours(id,categorie,message) VALUES(?,?,?)').run(id,data.category,data.message.trim())
   }else{
    // Note et statistiques recalculées ici. Aucune image reçue : la carte se refait avec carte.mjs.
    const {name,city,nation,club,role,number,consent}=data
    if(consent!==true||!string(name,26,1)||!string(city,32)||!string(nation,10,2)||!Object.hasOwn(catalog.nations,nation)||!ids.has(club)||!roles.includes(role)||!integer(number,1,99))return send(422)
    const {ovr,stats}=tirage(name,club,role)
    db.prepare("INSERT INTO candidatures(id,pseudo,ville,nationalite,club,poste,numero,ovr,stats,carte_png,consentement) VALUES(?,?,?,?,?,?,?,?,?,x'',1)").run(id,name.trim(),city.trim()||null,nation,club,role,number,ovr,JSON.stringify(stats))
   }
   send(201,id)
  }catch{send(500)}
 }
 return {handler,close:()=>db.close()}
}
