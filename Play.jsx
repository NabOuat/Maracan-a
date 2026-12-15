import React,{useRef,useState,useEffect} from 'react'
import {Play,Pause,ArrowDown,Smartphone,Monitor,Globe2,ArrowUpRight,Download} from 'lucide-react'
import {jeux,jouer,jouable,appareil} from './infos'

export function Badge(){
 return <svg width="40" height="40" viewBox="0 0 100 100" aria-hidden="true"><path fill="#355bff" d="M16 0H100L84 100H0Z"/><path stroke="white" strokeWidth="12" fill="none" d="M19 78L27 30L51 56L79 30L71 78"/><circle cx="51" cy="59" r="13" fill="white" stroke="#355bff" strokeWidth="4"/><path fill="#131321" d="M51 53l6 4-2 7h-8l-2-7Z"/></svg>
}
export function Hero({t,watch,blocked}){
 const loop=useRef(),mobile=matchMedia('(max-width:760px)').matches
 const [charge,arriver]=useState(false)
 // La vidéo attend que la page soit prête : l'affiche tient l'écran.
 useEffect(()=>{let a;const fini=()=>{a=setTimeout(()=>arriver(true),900)};if(document.readyState==='complete')fini();else addEventListener('load',fini,{once:true});return()=>{clearTimeout(a);removeEventListener('load',fini)}},[])
 const [eco,mode]=useState(()=>{try{return localStorage.getItem('data-mode')==='eco'||!!navigator.connection?.saveData||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType)}catch{return false}})
 const [playing,play]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!eco)
 function conserve(){const v=!eco;mode(v);play(!v);if(v)show(0);try{localStorage.setItem('data-mode',v?'eco':'auto')}catch{}}
 const [match,show]=useState(0)
 const names=['Abobo — Adjamé','Yopougon — Cocody','Treichville — Koumassi','Marcory — Port-Bouët']
 useEffect(()=>{
  const el=loop.current
  const obs=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting&&playing&&!blocked&&charge)el.play().catch(()=>play(false))
   else el.pause()
  })
  obs.observe(el)
  return ()=>obs.disconnect()
 },[playing,blocked,charge])
 return <section id="accueil">
 <video ref={loop} className="backdrop" aria-hidden="true" poster={mobile?'/affiche-mobile.webp':'/affiche.webp'} src={eco?undefined:mobile?'/court-mobile.mp4':'/court.mp4'} muted loop playsInline preload="none" onTimeUpdate={e=>{const s=e.currentTarget.currentTime;if(!s)return;show(s<3.2?0:s<7.8?1:s<10.2?2:3)}}/>
 <div className="heroText">
 <div className="eyebrow"><i className="flag"/>{t('Abidjan, Côte d’Ivoire','Abidjan, Ivory Coast')}</div>
 <h1>{t('Défends ton','Defend your')}<br/><em>{t('quartier.','district.')}</em></h1>
 
 <p>{t('Du béton d’Abobo aux terrains de Koumassi, joue le football de rue ivoirien en 5 contre 5 ou 6 contre 6.','From Abobo to Koumassi, take Ivorian street football to the court in 5-a-side or 6-a-side matches.')}</p>
 <div className="heroActions">{jouable?<a className="btn" href={jouer||'#jouer'}>{t('Jouer','Play')} {jouer?<ArrowUpRight size={18}/>:<ArrowDown size={18}/>}</a>:<a className="btn" href="#carte">{t('Créer ma carte','Create my card')} <ArrowDown size={18}/></a>}<button className="trailer" onClick={()=>watch()}><Play size={18} fill="currentColor"/>{t('Bande-annonce','Trailer')}</button></div>
 {jouable?<a className="heroCard" href="#carte">{t('Créer ma carte de joueur','Create my player card')} <ArrowUpRight size={17}/></a>:<a className="heroCard" href="#jouer">{t('Jeu en développement : versions prévues','Game in development: planned versions')} <ArrowDown size={17}/></a>}
 </div>
 <div className="live"><button className="eco" aria-pressed={eco} onClick={conserve}>{t('Éco données','Data saver')} · {eco?'ON':'OFF'}</button><div><small>{t('Images du jeu','Gameplay')}</small>{names[match]}</div><button aria-label={playing?t('Mettre en pause','Pause'):t('Lire la vidéo de fond','Play background')} onClick={()=>eco?conserve():play(!playing)}>{playing?<Pause size={16} fill="white"/>:<Play size={16} fill="white"/>}</button></div>
 </section>
}
export function Platforms({t}){
 const device={android:0,ios:1,pc:2}[appareil]
 const items=[
 [Smartphone,'Android',jeux.android,t('Télécharger l’APK','Download APK'),t('APK en préparation','APK in preparation')],
 [Globe2,t('Navigateur','Browser'),jeux.web,t('Jouer à la version Lite','Play Lite'),t('Version Lite en préparation','Lite in development')],
 [Monitor,'PC',jeux.pc,t('Accéder à itch.io','Visit itch.io'),t('Bientôt sur itch.io','Coming to itch.io')]]
 return <section id="jouer">
 <div className="kicker">{t('Jouer','Play')}</div>
 <div className="platformHead"><h2>{jouable?t('Entre sur le terrain.','Step onto the court.'):t('Bientôt sur le terrain.','Coming to the court.')}</h2><span>{t('Version alpha · En développement','Alpha · In development')}</span></div>
 <div className="platforms">{[device,...[0,1,2].filter(j=>j!==device)].map(idx=>{
 const [Icon,title,url,label,status]=items[idx]
 const Tag=url?'a':'div'
 return <Tag key={title} href={url||undefined} download={url&&idx===0?'Maracana27.apk':undefined}>
 <Icon size={34} strokeWidth={1.6}/><div>{url&&jouer===url&&<b>{t('Pour cet appareil','On this device')}</b>}<strong>{title}</strong><span>{url?label:status}</span>{idx===1&&<small>{t('Sans installation','No installation')}</small>}</div>
 {url&&(idx===0?<Download/>:<ArrowUpRight/>)}</Tag>})}</div></section>
}
