// Formulaires et carte, sur une construction à part et une base temporaire. Captures dans le dossier temporaire.
import {build} from 'vite'
import {chromium} from 'playwright-core'
import {DatabaseSync} from 'node:sqlite'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdtempSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tirage} from './identite.js'
const dir=mkdtempSync(join(tmpdir(),'maracana-'))
process.env.MARACANA_DB=join(dir,'essai.sqlite')
process.env.VITE_CONTACT='essai@example.com';process.env.VITE_CONSERVATION_MOIS='12'
await build({logLevel:'error',build:{outDir:join(dir,'dist')}})
const {serveur}=await import('./server.mjs')
const app=serveur(join(dir,'dist'))
await new Promise(ok=>app.listen(5291,'127.0.0.1',ok))
const base='http://127.0.0.1:5291/'
const browser=await chromium.launch({channel:'msedge'})
const poster=(route,data)=>fetch(base+'api/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
// Le club suit avec un léger décalage : l'affichage laisse passer les gestes d'abord.
const clubChoisi=(p,nom)=>p.waitForFunction(n=>document.querySelector('#carte .liste .valeur').innerText===n,nom)
// Nos listes : ouvrir par le nom, choisir l'option exacte.
async function choisir(p,liste,option){
 await p.locator('.champ',{has:p.getByText(liste,{exact:true})}).locator('button.boite').click()
 const q=p.locator('.panneau:popover-open .chercher input')
 if(await q.count())await q.fill(option)
 await p.getByRole('option',{name:option,exact:true}).click()
 await p.waitForTimeout(400)
}
try{
 for(const width of [1440,375,768]){
 const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce',locale:'fr-FR'})
 p.setDefaultTimeout(15000)
 await p.addInitScript(()=>{
 Object.defineProperty(navigator,'canShare',{value:()=>true})
 Object.defineProperty(navigator,'share',{value:async ({files})=>{window.shared=[files[0].type,files[0].size]}})
 })
 const erreurs=[];p.on('pageerror',e=>erreurs.push(e.message));p.on('console',m=>{if(m.type()==='error')erreurs.push(m.text())})
 await p.goto(base)
 await p.locator('.exports,.cadre canvas').first().waitFor()
 // Un club choisi sur la carte de Babi suit partout.
 await p.getByRole('button',{name:'Choisir Cocody'}).click()
 assert.equal(await p.locator('.commune.on').count(),2)
 await clubChoisi(p,'Royal Cocody')
 assert.equal(await p.locator('.pitch h3').innerText(),'ROYAL COCODY')
 await p.getByRole('button',{name:'Choisir Koumassi'}).focus();await p.keyboard.press('Enter')
 await clubChoisi(p,'Jeunesse de Koumassi')
 await p.getByRole('button',{name:'Sénégal'}).click()
 assert.equal(await p.locator('.teams button').count(),8)
 await p.locator('.pagination button').last().click()
 await choisir(p,'Division','Division 2')
 await choisir(p,'Division','Toutes les divisions')
 await p.locator('input[type=search]').fill('pikine')
 await p.locator('.teams button').first().click()
 await p.locator('.pitch .btn').click()
 const club=await p.locator('#carte .liste .valeur').first().innerText()
 assert.equal(await p.locator('.exports').count(),0)
 // Liste au clavier : recherche, flèches, Entrée, Échap, retour au bouton.
 const bouton=p.locator('#carte button.boite').first()
 await bouton.focus();await p.keyboard.press('ArrowDown')
 await p.getByRole('combobox',{name:'Club ou pays'}).fill('etoile de trei')
 await p.keyboard.press('Enter')
 await clubChoisi(p,'Étoile de Treichville')
 assert(await bouton.evaluate(b=>b===document.activeElement))
 await p.keyboard.press('ArrowDown');await p.keyboard.press('Escape')
 assert(await bouton.evaluate(b=>b===document.activeElement))
 await choisir(p,'Club',club)
 await p.locator('input[name=name]').fill('Awa Diop')
 await p.locator('.exports').waitFor()
 const avant=await p.locator('.cadre canvas').getAttribute('aria-label')
 await p.locator('input[name=city]').fill('Pikine')
 await p.waitForTimeout(700)
 assert.equal(await p.locator('.cadre canvas').getAttribute('aria-label'),avant)
 for(const [format,nom] of [['Story','Maracana27-story.png'],['Publication','Maracana27.png']]){
  await p.getByRole('button',{name:new RegExp(format)}).click()
  await p.waitForTimeout(900)
  const save=p.waitForEvent('download');await p.locator('.exports button').first().click()
  assert.equal((await save).suggestedFilename(),nom)
 }
 await p.locator('#carte').screenshot({path:join(dir,'carte-'+width+'.jpg'),quality:90})
 await p.locator('.exports button').last().click()
 await p.waitForFunction(()=>window.shared?.[0]==='image/png'&&window.shared[1]>10000)
 assert.equal(await p.locator('.apply').evaluate(f=>f.checkValidity()),false)
 await p.locator('.apply input').check()
 await p.locator('.apply .btn').click()
 await p.getByText(/Candidature enregistrée/).waitFor()
 await choisir(p,'Ton retour','Critique')
 await p.locator('textarea').fill('Test critique privée')
 await p.locator('.community form .btn').click()
 await p.getByText(/ton retour est enregistré/).waitFor()
 await p.locator('footer a[href="#confidentialite"]').click()
 await p.getByText('Durée de conservation : 12 mois.').waitFor()
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
 await p.reload()
 await p.locator('.countries [aria-pressed=true]').waitFor()
 assert.equal(await p.locator('.countries [aria-pressed=true]').innerText(),'Sénégal')
 await clubChoisi(p,club)
 assert.deepEqual(erreurs,[])
 console.log(width,'OK')
 await p.close()
 }
 for(const route of ['candidatures','retours'])assert.equal((await poster(route,{consent:false})).status,422)
 // Note et image envoyées par le navigateur : ignorées.
 const faux={name:'Tricheur',city:'',nation:'ci',club:'abobo',role:'ATT',number:9,consent:true,ovr:99,stats:[99,99,99,99,99,99],png:'data:image/png;base64,AAAA'}
 assert.equal((await poster('candidatures',faux)).status,201)
 // Fichiers : vidéo par morceaux, rien hors de dist.
 const video=await fetch(base+'court.mp4',{headers:{Range:'bytes=0-99'}})
 assert.equal(video.status,206);assert.equal((await video.arrayBuffer()).byteLength,100)
 assert.equal((await fetch(base+'%2e%2e%2fessai.sqlite')).status,404)
 const db=new DatabaseSync(process.env.MARACANA_DB)
 assert.equal(db.prepare("select count(*) n from candidatures where nationalite='sn' and age is null and ville='Pikine' and club='sn_pikine' and length(carte_png)=0").get().n,3)
 assert.equal(db.prepare("select ovr from candidatures where pseudo='Tricheur'").get().ovr,tirage('Tricheur','abobo','ATT').ovr)
 assert.equal(db.prepare("select count(*) n from retours where categorie='critique'").get().n,3)
 db.close()
 console.log('Tout est bon. Captures :',dir)
}finally{await browser.close();app.closeAllConnections();app.close()}
