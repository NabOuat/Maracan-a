// Fluidité sur un téléphone moyen simulé (processeur ÷4, 4G lente).
// node mesure.mjs [passages] adresse [autre adresse] : passages en alternance, médianes.
import {chromium} from 'playwright-core'
const passages=+process.argv[2]||5,bases=process.argv.slice(3)
if(!bases.length)bases.push('http://127.0.0.1:8080')
const browser=await chromium.launch({channel:'msedge'}),tout={}
const noter=(base,nom,v)=>((tout[nom]??={})[base]??=[]).push(v)
async function passer(base){
 const ctx=await browser.newContext({viewport:{width:375,height:812},locale:'fr-FR',deviceScaleFactor:2,isMobile:true,hasTouch:true}),p=await ctx.newPage(),c=await ctx.newCDPSession(p)
 await c.send('Network.enable');await c.send('Performance.enable');await c.send('Emulation.setCPUThrottlingRate',{rate:4})
 await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:250000,uploadThroughput:94000})
 let poids=0;const types=new Map()
 c.on('Network.responseReceived',e=>types.set(e.requestId,e.type));c.on('Network.loadingFinished',e=>{if(types.get(e.requestId)!=='Media')poids+=e.encodedDataLength/1024})
 await p.addInitScript(()=>{window.m={long:[],lcp:0,inp:[]}
  new PerformanceObserver(l=>l.getEntries().forEach(e=>m.long.push(e.duration))).observe({type:'longtask',buffered:true})
  new PerformanceObserver(l=>l.getEntries().forEach(e=>m.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true})
  new PerformanceObserver(l=>l.getEntries().forEach(e=>e.interactionId&&m.inp.push(e.duration))).observe({type:'event',durationThreshold:16,buffered:true})})
 const lire=()=>p.evaluate(()=>{const r={bloque:m.long.reduce((a,x)=>a+Math.max(0,x-50),0),inp:Math.max(0,...m.inp),lcp:m.lcp};m.long=[];m.inp=[];return r})
 const agir=async(nom,fn)=>{await lire();await fn();await p.waitForTimeout(1200);noter(base,nom+' (ms)',(await lire()).inp)}
 await p.goto(base);await p.waitForTimeout(7000)
 const d=await lire();noter(base,'affichage principal (ms)',d.lcp);noter(base,'blocage au chargement (ms)',d.bloque);noter(base,'poids sans vidéo (Ko)',poids)
 const f=await p.evaluate(()=>new Promise(ok=>{
  document.documentElement.style.scrollBehavior='auto';const d=[];let t=performance.now(),y=0;const h=document.documentElement.scrollHeight
  const pas=n=>{d.push(n-t);t=n;y+=22;scrollTo(0,y);y<h?requestAnimationFrame(pas):ok(d.slice(2))};requestAnimationFrame(pas)}))
 noter(base,'images lentes au défilement (%)',f.filter(x=>x>34).length/f.length*100);noter(base,'pire image au défilement (ms)',Math.max(...f))
 await agir('choix d’une commune',()=>p.locator('.pin').nth(4).click())
 await p.locator('input[name=name]').scrollIntoViewIfNeeded();await p.waitForTimeout(800)
 await agir('saisie du pseudo',()=>p.locator('input[name=name]').pressSequentially('Awa Diop',{delay:90}))
 if(await p.locator('#carte button.boite').count()){
  await agir('ouverture des 256 clubs',()=>p.locator('#carte button.boite').first().click())
  await agir('recherche d’un club',async()=>{await p.locator('.panneau:popover-open input').focus();await p.keyboard.type('lions',{delay:90})})
  await p.keyboard.press('Escape')
 }
 await p.locator('#babi').scrollIntoViewIfNeeded();await p.waitForTimeout(1500)
 const tache=async()=>(await c.send('Performance.getMetrics')).metrics.find(x=>x.name==='TaskDuration').value
 const a=await tache();await p.waitForTimeout(3000);noter(base,'processeur au repos sur la carte (%)',(await tache()-a)/3*100)
 await ctx.close()
}
for(let i=0;i<passages;i++)for(const b of bases)await passer(b)
await browser.close()
for(const [nom,r] of Object.entries(tout))console.log(nom.padEnd(40),bases.map(b=>{const v=(r[b]||[]).sort((a,b)=>a-b);return v.length?`${v[v.length>>1].toFixed(nom.includes('%')?1:0)} (${v[0].toFixed(0)}–${v.at(-1).toFixed(0)})`:'—'}).join('   |   '))
