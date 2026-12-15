import React,{useState,useRef} from 'react'
import {ArrowUpRight,X,ZoomIn,ArrowLeft,ArrowRight,Download} from 'lucide-react'
import {SiTelegram,SiTiktok,SiFacebook,SiX,SiInstagram,SiYoutube} from 'react-icons/si'
import {reseaux,actualites} from './infos'

// Seuls les réseaux ouverts sont affichés.
export function Social(){
 const ouverts=[['telegram',SiTelegram,'Telegram','#42b9fa'],['tiktok',SiTiktok,'TikTok','#fff'],['facebook',SiFacebook,'Facebook','#4795ff'],['x',SiX,'X','#fff'],['instagram',SiInstagram,'Instagram','#ff659a'],['youtube',SiYoutube,'YouTube','#ff3939']].filter(([k])=>reseaux[k])
 return ouverts.length>0&&<div className="social">{ouverts.map(([k,Icon,name,tint])=><a key={k} href={reseaux[k]} target="_blank" rel="noreferrer"><Icon aria-hidden size={22} color={tint}/>{name}</a>)}</div>
}
export function News({t,en}){
 return actualites.length>0&&<section id="actus"><div className="kicker">{t('Actualités','News')}</div><h2>{t('À la une','Headlines')}</h2><div>{actualites.slice(0,3).map(({date,titre,texte,image,lien})=><a key={date+titre[0]} href={lien}><img loading="lazy" src={image} alt=""/><small><time dateTime={date}>{new Date(date).toLocaleDateString(en?'en-GB':'fr-FR',{day:'numeric',month:'long',year:'numeric'})}</time></small><strong>{titre[+en]}<ArrowUpRight/></strong><p>{texte[+en]}</p></a>)}</div></section>
}
const modes=[
 ['rapide','Match rapide','Quick match','Choisis ton terrain et ton équipe parmi 256 clubs de 8 pays.','Pick a court and a team from 256 clubs in 8 countries.'],
 ['underdog','Underdog Rising','Underdog Rising','Crée ton club ou prends-en un. Mercato, formation, tactique, saison après saison.','Create a club or take one over. Transfers, youth, tactics, season after season.'],
 ['my_pro','My Pro','My Pro','Crée ton joueur et gagne ta place, match après match.','Create your player and earn your place, match after match.'],
 ['babi_city','Babi City','Babi City','La ville de My Pro : des lieux, des rencontres et des matchs de quartier.','The My Pro city: places, encounters and street matches.'],
 ['histoire','Histoire','Story','« Du sable aux lumières » : trois actes, tes choix, cinq fins.','“From Sand to Floodlights”: three acts, your choices, five endings.'],
 ['elite','Maracana Élite','Maracana Élite','Compose ton équipe de cartes avec des pièces gagnées en jouant.','Build your card squad with coins earned by playing.'],
 ['coupe','Coupe','Cup','Choisis ton pays, puis ton club. Tirage, tableau et finale.','Pick your country, then your club. Draw, bracket and final.'],
 ['entrainement','Entraînement','Training','Tirs, passes, centres, têtes : répète tes gestes.','Shots, passes, crosses, headers: practise your moves.']]
export function Modes({t,en}){
 return <section id="modes"><div className="kicker">{t('Les modes','Game modes')}</div><h2>{t('Huit façons de jouer.','Eight ways to play.')}</h2>
 <div className="modes">{modes.map(([k,fr,an,texte,text])=><article key={k}><img loading="lazy" src={'/modes/'+k+'.webp'} alt="" decoding="async" width="640" height="360"/><h3>{en?an:fr}</h3><p>{en?text:texte}</p></article>)}</div></section>
}
const photos=[['m_tacle.webp','Treichville × Koumassi'],['contact.webp','Abobo × Adjamé'],['m_but.webp','Yopougon × Cocody'],['nuit.webp','Marcory × Port-Bouët'],['m_passe.webp','Abobo × Adjamé'],['m_duel.webp','Yopougon × Cocody'],['m_penalty.webp','Marcory × Port-Bouët'],['volley.webp','Marcory × Port-Bouët']]
export function Gallery({t}){
 const dialog=useRef()
 const [i,set]=useState(0)
 const [src,label]=photos[i]
 const step=n=>set(x=>(x+n+photos.length)%photos.length)
 return <><div className="shots">{photos.map(([key,name],j)=><button key={key} aria-label={t('Agrandir ','Enlarge ')+name+' '+(j+1)} onClick={()=>{set(j);dialog.current.showModal()}}><img loading="lazy" decoding="async" width="480" height="270" alt={name} src={'/vignettes/'+key}/><ZoomIn size={19}/></button>)}</div>
 <dialog className="gallery" ref={dialog} onKeyDown={e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}}><div><button aria-label={t('Fermer','Close')} onClick={()=>dialog.current.close()}><X/></button>
 <img loading="lazy" src={'/'+src} alt={label}/><div><button aria-label={t('Avant','Previous')} onClick={()=>step(-1)}><ArrowLeft/></button><span>{label}</span><a download href={'/'+src} aria-label={t('Télécharger','Download')}><Download/></a><button aria-label={t('Après','Next')} onClick={()=>step(1)}><ArrowRight/></button></div></div></dialog></>
}
