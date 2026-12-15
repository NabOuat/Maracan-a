// Navigation en français et en anglais sur un serveur déjà lancé : node check.mjs [adresse] [dossier des captures]
import {chromium} from 'playwright-core'
import {mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const base=process.argv[2]||'http://127.0.0.1:5189',dossier=process.argv[3]||join(tmpdir(),'maracana-captures')
mkdirSync(dossier,{recursive:true})
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
for(const [width,height] of [[1440,900],[768,1024],[375,812]])for(const locale of ['fr-FR','en-GB']){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',locale})
 const fr=locale==='fr-FR',erreurs=[]
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>erreurs.push(e.message));p.on('console',m=>{if(m.type()==='error')erreurs.push(m.text())})
 p.on('response',r=>{if(r.status()>=400)erreurs.push(r.status()+' '+r.url())})
 await p.goto(base)
 await p.getByText(fr?'Défends ton':'Defend your').first().waitFor()
 await p.evaluate(()=>document.fonts.ready)
 await p.getByLabel(fr?'Lire la vidéo de fond':'Play background').click()
 await p.waitForFunction(()=>document.querySelector('.backdrop').currentTime>0.2)
 assert.equal((await p.locator('.backdrop').getAttribute('src')),width<761?'/court-mobile.mp4':'/court.mp4')
 await p.getByLabel(fr?'Mettre en pause':'Pause',{exact:true}).click()
 // Chaque commune : zone d’au moins 44 px, proportions gardées.
 for(const pin of await p.locator('.pin circle').all()){const b=await pin.boundingBox();assert(b.width>=44&&Math.abs(b.width-b.height)<1,'cible '+b.width)}
 await p.getByRole('button',{name:fr?'Choisir Yopougon':'Choose Yopougon'}).click()
 await p.getByRole('button',{name:fr?'Derby contre Cocody':'Derby against Cocody'}).click()
 await p.waitForFunction(()=>document.querySelector('dialog video').currentTime>17)
 await p.keyboard.press('Escape')
 await p.locator('footer a[href="#credits"]').click()
 await p.getByText('game-icons.net').waitFor();await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 for(const s of await p.locator('section').all()){
  await s.scrollIntoViewIfNeeded();await p.waitForTimeout(250)
  await s.screenshot({path:join(dossier,`${await s.getAttribute('id')}-${width}-${locale.slice(0,2)}.jpg`),quality:88})
 }
 await p.getByLabel(fr?'Switch to English':'Passer en français').click()
 await p.getByText(fr?'Defend your':'Défends ton').first().waitFor()
 await p.reload();await p.getByText(fr?'Defend your':'Défends ton').first().waitFor()
 assert.deepEqual(erreurs,[])
 console.log(width,locale,'OK')
 await p.close()
}
console.log('Captures :',dossier)
}finally{await browser.close()}
