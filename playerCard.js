import catalog from './catalog.json'
import {rarete,suite} from './identite'
import {ecusson,lum,surClair,sombre,texteSur} from './couleurs'
export const teams=Object.values(catalog.clubs).flat()
const ICONES=['sprint','soccer-kick','energy-arrow','soccer-ball','cross-shield','muscle-up']
const STATS=[['VIT','TIR','PAS','DRI','DEF','PHY'],['PAC','SHO','PAS','DRI','DEF','PHY']]
const STATS_DB=[['RÉF','ANT','PLA','SFR','REL','PHY'],['REF','ANT','POS','COM','DIS','PHY']]
const POSTES={ATT:['Attaquant','Forward'],MIL:['Milieu','Midfielder'],DEF:['Défenseur','Defender'],DB:['Défenseur du but','Goal defender']}
export const RARETES=[['Bronze','Bronze','#c8834c'],['Argent','Silver','#c3ccd6'],['Or','Gold','#f4c332'],['Légende du quartier','Neighbourhood legend','#b44dff']]
const ENCRE='#16171c',GRIS='#6c7180',ORANGE='#ff681e',CRAIE='#fff8e9'
// Le même code dessine dans la page ou dans le travailleur (`carteTravail.js`), hors du fil d'affichage.
const travail=typeof document==='undefined'
let polices
function chargerPolices(){
 if(!travail)return Promise.all(['900 80px Outfit','800 28px Outfit','700 28px Outfit','400 46px Score'].map(f=>document.fonts.load(f,'MARACAN’A É 27')))
 return polices??=Promise.all([['Outfit','outfit',{weight:'100 900'}],['Score','score',{}]].map(([nom,f,o])=>{const p=new FontFace(nom,'url(/'+f+'.woff2)',o);self.fonts.add(p);return p.load()}))
}
const images=new Map()
function load(src){
 if(!images.has(src)){
  if(travail)images.set(src,fetch(src).then(r=>r.blob()).then(createImageBitmap))
  else{const img=new Image();img.src=src;images.set(src,img.decode().then(()=>img))}
 }
 return images.get(src)
}
function toile(w,h,o){const c=travail?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});return [c,c.getContext('2d',o)]}
function poly(ctx,color,...p){ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()}
function texte(ctx,t,x,y,taille,color,{max=820,align='left',poids=900,police='Outfit'}={}){
 ctx.textAlign=align;ctx.fillStyle=color
 ctx.font=poids+' '+taille+'px '+police
 const w=ctx.measureText(t).width
 if(w>max)ctx.font=poids+' '+Math.max(14,taille*max/w)+'px '+police
 ctx.fillText(t,x,y)
}
function remplir(ctx,img,x,y,w,h){
 const k=Math.max(w/img.width,h/img.height)
 ctx.drawImage(img,x+(w-img.width*k)/2,y+(h-img.height*k)/2,img.width*k,img.height*k)
}
function logo(ctx,x,y,taille,color,align='right'){
 ctx.textAlign='left';ctx.font='400 '+taille+'px Score'
 const a=ctx.measureText('MARACAN’A ').width,b=ctx.measureText('’27').width,x0=align==='right'?x-a-b:x-(a+b)/2
 ctx.fillStyle=color;ctx.fillText('MARACAN’A ',x0,y);ctx.fillStyle=ORANGE;ctx.fillText('’27',x0+a,y)
}
// Murs, numéros, terrains et écussons gardés en mémoire : écrire un pseudo ne redessine que le texte.
const memoire=new Map()
function garder(cle,w,h,faire,o){
 if(!memoire.has(cle)){
  if(memoire.size>40)memoire.delete(memoire.keys().next().value)
  const [c,p]=toile(w,h,o);faire(p);memoire.set(cle,c)
 }
 return memoire.get(cle)
}
// Mur de parpaings du quartier.
function mur(ctx,r,fond){
 ctx.fillStyle=fond;ctx.fillRect(0,0,900,560)
 for(let y=0,l=0;y<560;y+=82,l++)for(let x=-(l%2)*84;x<900;x+=168){ctx.fillStyle=`rgba(${r()>.5?'255,250,238':'120,98,70'},${r()*(lum(fond)>.5?.16:.09)})`;ctx.fillRect(x+3,y+3,162,76)}
 ctx.fillStyle='#9d8e7540'
 for(let y=0,l=0;y<560;y+=82,l++){ctx.fillRect(0,y,900,4);for(let x=-(l%2)*84;x<900;x+=168)ctx.fillRect(x,y,4,82)}
 for(let i=0;i<900;i++){ctx.fillStyle=r()>.5?'#6b5a4128':'#ffffff3a';const t=1+r()*3;ctx.fillRect(r()*900,r()*560,t,t)}
}
// Numéro passé à la peinture : coulures et manques.
function numero(p,n,color,r){
 p.save()
 p.translate(300,395);p.rotate(-.075)
 p.textAlign='center';p.fillStyle=color;p.strokeStyle=color;p.lineWidth=10;p.lineJoin='round'
 let t=450;do p.font='900 '+t+'px Outfit';while(p.measureText(n).width>530&&(t-=10))
 p.strokeText(n,0,0);p.fillText(n,0,0)
 const w=p.measureText(n).width
 p.resetTransform()
 const d=p.getImageData(0,0,620,560).data
 for(let i=0;i<9;i++){
  const x=Math.round(300-w/2+w*r());let y=480;while(y>0&&!d[(y*620+x)*4+3])y--
  if(y<250)continue
  const l=3+r()*5,h=20+r()*70;p.fillRect(x,y-6,l,h);p.beginPath();p.arc(x+l/2,y+h-6,l*.75,0,7);p.fill()
 }
 p.globalCompositeOperation='destination-out'
 for(let i=0;i<1500;i++){p.globalAlpha=r()*.7;const t=1+r()*r()*7;p.fillRect(r()*620,r()*560,t*(1+r()*2),t*.7)}
 p.restore()
}
// Les quatre images lourdes de la carte.
const couleurs=c=>{const club='#'+teams.find(x=>x[0]===c.club)[8],clair=lum(club)>.5;return {club,fonce:surClair(club),clair,peint:clair?club:surClair(club)}}
const fondMur=clair=>garder('mur'+clair,1080,672,p=>{p.scale(1.2,1.2);mur(p,suite('mur'),clair?'#4b443d':'#d8ccb8')})
const fondNumero=(n,peint)=>garder(n+peint,620,560,p=>numero(p,String(n),peint,suite(n+peint)),{willReadFrequently:true})
const fondTerrain=(cle,img)=>garder('t'+cle,480,564,p=>remplir(p,img,0,0,480,564))
const fondBadge=(club,img)=>garder('e'+club,320,320,p=>{p.shadowColor='#0008';p.shadowBlur=24;p.shadowOffsetY=9;p.drawImage(img,32,32,256,256)})
// Rend la main au navigateur entre deux morceaux : le défilement reste fluide pendant le dessin.
const souffler=()=>new Promise(ok=>setTimeout(ok))
function dessiner(ctx,c,en,{badge,flag,terrain,icones}){
 const team=teams.find(x=>x[0]===c.club),l=en?1:0
 // Club très clair : mur foncé, pour garder la vraie couleur du club.
 const {club,fonce,clair,peint}=couleurs(c),bord=sombre(fonce,.55)
 ctx.drawImage(fondMur(clair),0,0,900,560)
 ctx.drawImage(fondNumero(c.number,peint),0,0)
 ctx.save();ctx.beginPath();for(const [x,y] of [[640,0],[900,0],[900,560],[500,560]])ctx.lineTo(x,y);ctx.closePath();ctx.clip()
 ctx.drawImage(fondTerrain(team[6],terrain),500,-10,400,470);ctx.restore()
 poly(ctx,CRAIE,628,0,642,0,502,560,488,560)
 // Bandeau du club en diagonale, coin sombre comme sur les cartes du jeu.
 poly(ctx,club,0,478,900,358,900,570,0,570)
 for(let i=0;i<7;i++)poly(ctx,texteSur(club)===ENCRE?'#ffffff3d':'#ffffff22',470+i*44,600,488+i*44,600,570+i*44,340,552+i*44,340)
 poly(ctx,bord,0,570,900,470,900,570)
 ctx.fillStyle='#fff';ctx.fillRect(0,566,900,559)
 ctx.save();ctx.translate(40,536);ctx.rotate(-.1326)
 texte(ctx,POSTES[c.role][l].toUpperCase(),0,0,50,texteSur(club),{max:560});ctx.restore()
 ctx.drawImage(fondBadge(c.club,badge),643,265,250,250)
 // Corps clair.
 texte(ctx,c.name.toUpperCase(),40,668,96,ENCRE)
 ctx.fillStyle='#dfe2e9';ctx.fillRect(39,695,56,39);ctx.drawImage(flag,41,697,52,35)
 texte(ctx,[team[2],c.city].filter(Boolean).join('  ·  '),112,726,32,GRIS,{max:748,poids:700})
 ctx.fillStyle='#dfe2e9';ctx.fillRect(40,758,820,3)
 const noms=(c.role==='DB'?STATS_DB:STATS)[l]
 c.stats.forEach((v,j)=>{
  const x=40+Math.floor(j/3)*430,y=806+j%3*66,ton=surClair(v>=75?'#35d07f':v>=65?'#a6e35a':v>=55?'#ffd23c':'#ff6b5b',.4)
  const k=garder('i'+j+fonce,96,96,q=>{q.drawImage(icones[j],0,0,96,96);q.globalCompositeOperation='source-in';q.fillStyle=fonce;q.fillRect(0,0,96,96)})
  ctx.drawImage(k,x,y-27,48,48)
  texte(ctx,v,x+62,y+16,48,ton);texte(ctx,noms[j],x+132,y+13,28,GRIS,{poids:700})
  ctx.fillStyle='#eef0f4';ctx.beginPath();ctx.roundRect(x+204,y-7,186,14,7);ctx.fill()
  ctx.fillStyle=ton;ctx.beginPath();ctx.roundRect(x+204,y-7,186*v/99,14,7);ctx.fill()
 })
 ctx.fillStyle='#dfe2e9';ctx.fillRect(40,982,820,3)
 if(team[9])texte(ctx,en?'“'+(catalog.devises[team[9]]||team[9])+'”':'« '+team[9]+' »',40,1030,32,fonce,{poids:800})
 const [fr,an,ton]=RARETES[rarete(c.ovr)],nom=(en?an:fr).toUpperCase()+'  '+c.ovr
 ctx.font='800 28px Outfit';const w=ctx.measureText(nom).width+44
 ctx.fillStyle=ton;ctx.beginPath();ctx.roundRect(40,1052,w,48,24);ctx.fill()
 texte(ctx,nom,62,1086,28,texteSur(ton),{poids:800})
 logo(ctx,860,1092,46,ENCRE)
}
// Formats : 4:5 pour une publication, 9:16 pour une story. `k` : 1,2 pour l'image à partager, moins pour l'aperçu.
export async function renderCard(c,{en=false,story=false,k=1.2}={}){
 const team=teams.find(x=>x[0]===c.club)
 const [badge,flag,terrain,...icones]=await Promise.all([ecusson(team),catalog.nations[c.nation][2],team[6]||'/goal.webp',...ICONES.map(k=>'/icones/'+k+'.png')].map(load))
 await chargerPolices()
 const {clair,peint}=couleurs(c)
 for(const faire of [()=>fondMur(clair),()=>fondNumero(c.number,peint),()=>fondTerrain(team[6],terrain),()=>fondBadge(c.club,badge)]){await souffler();faire()}
 await souffler()
 const [canvas,ctx]=toile(900*k,(story?1600:1125)*k)
 ctx.scale(k,k)
 if(!story)dessiner(ctx,c,en,{badge,flag,terrain,icones})
 else{
  const club=surClair('#'+team[8],.3)
  ctx.filter='blur(5px)';remplir(ctx,terrain,-20,-20,940,1640);ctx.filter='none'
  const v=ctx.createLinearGradient(0,0,0,1600);v.addColorStop(0,sombre(club,.6)+'f2');v.addColorStop(.5,club+'99');v.addColorStop(1,sombre(club,.7)+'fa')
  ctx.fillStyle=v;ctx.fillRect(0,0,900,1600)
  logo(ctx,450,205,96,CRAIE,'center')
  const [carte,p]=toile(900*k,1125*k);p.scale(k,k);dessiner(p,c,en,{badge,flag,terrain,icones})
  ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=50;ctx.shadowOffsetY=18;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(70,275,760,950,34);ctx.fill();ctx.restore()
  ctx.save();ctx.beginPath();ctx.roundRect(70,275,760,950,34);ctx.clip();ctx.drawImage(carte,70,275,760,950);ctx.restore()
  texte(ctx,en?'Which neighbourhood':'Et toi, tu défends',450,1335,62,CRAIE,{align:'center'})
  texte(ctx,en?'do you defend?':'quel quartier ?',450,1405,62,ORANGE,{align:'center'})
 }
 return canvas
}
export const enPng=canvas=>new Promise((ok,non)=>canvas.toBlob(b=>b?ok(b):non(Error()),'image/png'))
