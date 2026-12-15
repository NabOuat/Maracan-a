// Refait les cartes des candidatures à partir des données validées : node carte.mjs [dossier], serveur lancé (ADRESSE).
import {chromium} from 'playwright-core'
import {DatabaseSync} from 'node:sqlite'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
const dossier=process.argv[2]||'cartes';mkdirSync(dossier,{recursive:true})
const db=new DatabaseSync(process.env.MARACANA_DB||join(homedir(),'.maracana27','community.sqlite'),{readOnly:true})
const browser=await chromium.launch({channel:'msedge'})
try{
 const p=await browser.newPage();await p.goto(process.env.ADRESSE||'http://127.0.0.1:5189')
 for(const c of db.prepare('select id,pseudo name,ville city,nationalite nation,club,poste role,numero number,ovr,stats from candidatures').all()){
  const png=await p.evaluate(async c=>{
   const {renderCard,enPng}=await import('/playerCard.js')
   const b=await enPng(await renderCard({...c,stats:JSON.parse(c.stats)}))
   return new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(b)})
  },{...c})
  writeFileSync(join(dossier,c.id+'.png'),Buffer.from(png,'base64'));console.log(c.id,c.name)
 }
}finally{await browser.close();db.close()}
