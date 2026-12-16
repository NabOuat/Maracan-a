// Version Lite jouable sur le site. Deux usages :
//  node lite.mjs preparer : compresse et découpe l'export Godot (../build/itch/lite) dans public/lite, et écrit lite.json ;
//  node lite.mjs : avant chaque construction, récupère les fichiers manquants (branche « lite » du dépôt) et écrit la page.
// Les fichiers lourds ne sont pas dans la branche du site : son historique grossirait de 80 Mo à chaque version.
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const ici=f=>new URL(f,import.meta.url),SOURCE='https://raw.githubusercontent.com/NabOuat/Maracan-a/lite/'
const MORCEAU=40e6,SIMPLES=['index.js','index.audio.worklet.js','index.audio.position.worklet.js']
const empreinte=b=>createHash('sha256').update(b).digest('hex')
if(process.argv[2]==='preparer'){
 const lire=f=>readFileSync(ici('../build/itch/lite/'+f)),page=lire('index.html').toString()
 const config=JSON.parse(/const GODOT_CONFIG = (\{.*\});/.exec(page)[1]),correctif=/<script>\s*(\/\/ Deux lenteurs[\s\S]*?)<\/script>/.exec(page)[1]
 const version='v-'+empreinte(Buffer.concat([lire('index.pck'),lire('index.wasm'),lire('index.js')])).slice(0,10)
 const fichiers={},lourds={},dossier=ici('public/lite/'+version+'/')
 rmSync(ici('public/lite/'),{recursive:true,force:true});mkdirSync(dossier,{recursive:true})
 const garder=(nom,b)=>{writeFileSync(new URL(nom,dossier),b);fichiers[nom]=empreinte(b)}
 for(const f of SIMPLES)garder(f,lire(f))
 for(const f of ['index.pck','index.wasm']){
  const b=gzipSync(lire(f),{level:9});lourds[f]=[]
  for(let i=0;i*MORCEAU<b.length;i++){const nom=f+'.'+i+'.bin';garder(nom,b.subarray(i*MORCEAU,(i+1)*MORCEAU));lourds[f].push(nom)}
  lourds[f+':poids']=b.length
 }
 const poids=lourds['index.pck:poids']+lourds['index.wasm:poids']
 writeFileSync(ici('lite.json'),JSON.stringify({version,poids,fichiers,morceaux:{'index.pck':lourds['index.pck'],'index.wasm':lourds['index.wasm']},config,correctif},null,1)+'\n')
 console.log('Version Lite',version,(poids/1e6).toFixed(1)+' Mo')
}
const lite=JSON.parse(readFileSync(ici('lite.json'))),dossier=ici('public/lite/'+lite.version+'/')
mkdirSync(dossier,{recursive:true})
for(const [nom,attendu] of Object.entries(lite.fichiers)){
 const f=new URL(nom,dossier)
 if(existsSync(f)&&empreinte(readFileSync(f))===attendu)continue
 const r=await fetch(SOURCE+lite.version+'/'+nom)
 if(!r.ok)throw Error('Version Lite : '+nom+' introuvable ('+r.status+')')
 const b=Buffer.from(await r.arrayBuffer())
 if(empreinte(b)!==attendu)throw Error('Version Lite : '+nom+' abîmé')
 writeFileSync(f,b)
}
const base='/lite/'+lite.version+'/'
const donnees={poids:Math.round(lite.poids/1e6),morceaux:Object.fromEntries(Object.entries(lite.morceaux).map(([f,l])=>[base+f,l.map(n=>base+n)])),
 config:{...lite.config,executable:base+'index',fileSizes:Object.fromEntries(Object.entries(lite.config.fileSizes).map(([f,n])=>[base+f,n]))}}
writeFileSync(ici('public/lite/index.html'),readFileSync(ici('lite.html'),'utf8')
 .replace('/*CORRECTIF*/',()=>lite.correctif).replace('/*DONNEES*/null',()=>JSON.stringify(donnees)).replace('__MOTEUR__',base+'index.js'))
