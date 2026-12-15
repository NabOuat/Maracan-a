// API Vercel contre une fausse base Turso : SQLite en mémoire derrière la même API HTTP.
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {tirage} from './identite.js'
const db=new DatabaseSync(':memory:')
const faux=createServer(async(req,res)=>{
 let t='';for await(const c of req)t+=c
 if(req.url!=='/v2/pipeline'||req.headers.authorization!=='Bearer essai'){res.writeHead(401);return res.end()}
 const results=JSON.parse(t).requests.map(q=>{
  if(q.type==='close')return {type:'ok',response:{type:'close'}}
  try{const r=db.prepare(q.stmt.sql).run(...q.stmt.args.map(a=>a.type==='null'?null:a.type==='integer'?+a.value:a.value));return {type:'ok',response:{type:'execute',result:{affected_row_count:Number(r.changes)}}}}
  catch(e){return {type:'error',error:{message:e.message}}}
 })
 res.end(JSON.stringify({results}))
})
await new Promise(ok=>faux.listen(0,'127.0.0.1',ok))
const etat=await import('./api/etat.js'),routes={candidatures:await import('./api/candidatures.js'),retours:await import('./api/retours.js')}
let ip=0
const envoyer=(route,corps,entetes={})=>routes[route].POST(new Request('https://site.test/api/'+route,{method:'POST',headers:{host:'site.test','content-type':'application/json','x-real-ip':'a'+ip++,...entetes},body:typeof corps==='string'?corps:JSON.stringify(corps)})).then(r=>r.status)
const joueur={name:'Awa Diop',city:'',nation:'ci',club:'abobo',role:'ATT',number:9,consent:true,ovr:99},retour={category:'bug',message:'Essai de retour'}
delete process.env.TURSO_DATABASE_URL;delete process.env.TURSO_AUTH_TOKEN
assert.deepEqual(await etat.GET().json(),{ok:false})
assert.equal(await envoyer('retours',retour),503)
process.env.TURSO_DATABASE_URL='http://127.0.0.1:'+faux.address().port;process.env.TURSO_AUTH_TOKEN='essai'
assert.deepEqual(await etat.GET().json(),{ok:true})
assert.equal(await envoyer('candidatures',joueur),201)
assert.equal(await envoyer('retours',retour,{origin:'https://site.test'}),201)
assert.equal(await envoyer('retours',retour,{origin:'https://ailleurs.test'}),403)
assert.equal(await envoyer('retours',retour,{'content-type':'text/plain'}),415)
assert.equal(await envoyer('retours','{'),400)
assert.equal(await envoyer('retours','x'.repeat(16001)),413)
assert.equal(await envoyer('candidatures',{...joueur,consent:false}),422)
assert.equal(await envoyer('candidatures',{...joueur,club:"x'; DROP TABLE y"}),422)
const c=db.prepare('select * from maracana_candidatures').all()
assert.equal(c.length,1);assert.equal(c[0].ville,null);assert.equal(c[0].ovr,tirage('Awa Diop','abobo','ATT').ovr);assert(c[0].created_at)
const suite=[];for(let i=0;i<16;i++)suite.push(await envoyer('retours',retour,{'x-real-ip':'meme'}))
assert.equal(suite[14],201);assert.equal(suite[15],429)
let dernier;for(let i=0;i<50;i++)dernier=await envoyer('retours',retour)
assert.equal(dernier,429);assert.equal(db.prepare('select count(*) n from maracana_retours').get().n,60)
process.env.TURSO_AUTH_TOKEN='faux';console.error=()=>{}
assert.equal(await envoyer('candidatures',joueur),500)
faux.closeAllConnections();faux.close()
console.log('API Vercel : OK')
