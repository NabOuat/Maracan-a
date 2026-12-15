// Tout ce qui suit le premier écran : chargé et monté après l'accueil.
import React,{memo,startTransition,useCallback,useEffect,useState} from 'react'
import {Play} from 'lucide-react'
import catalog from './catalog.json'
import * as U from './Universe'
import * as B from './Babi'
import * as X from './Explorer'
import * as C from './Community'
import {Regles as R} from './Regles'
import {Pied as P} from './Pied'
const [News,Modes,Gallery,Babi,Explorer,CardStudio,Community,Regles,Pied]=[U.News,U.Modes,U.Gallery,B.Babi,X.Explorer,C.CardStudio,C.Community,R,P].map(x=>memo(x))
const derbies=[
['abobo','Abobo','Lions d’Abobo','Grand Marché',7.5],
['adjame','Adjamé','Espoir d’Adjamé','Gare Routière',7.5],
['yopougon','Yopougon','Académie de Yopougon','Quartier Millionnaire',16.9],
['cocody','Cocody','Royal Cocody','Résidences',16.9],
['treichville','Treichville','Étoile de Treichville','Avenue 16',28.1],
['koumassi','Koumassi','Jeunesse de Koumassi','Bord de Lagune',28.1],
['marcory','Marcory','Aigles de Marcory','Zone 4',39.4],
['port_bouet','Port-Bouët','Panthères de Port-Bouët','Plage de Port-Bouët',39.4]]
// Un seul club choisi pour toute la page : carte de Babi, liste des clubs, carte de joueur.
const tous=new Map(Object.entries(catalog.clubs).flatMap(([k,v])=>v.map(c=>[c[0],[k,c]])))
export default function Suite({t,en,watch,section,logo}){
 const [[league,team],fixer]=useState(()=>{try{return tous.get(localStorage.getItem('club'))||tous.get('abobo')}catch{return tous.get('abobo')}})
 const choisir=useCallback(id=>{startTransition(()=>fixer(tous.get(id)));try{localStorage.setItem('club',id)}catch{}},[])
 const [api,recevoir]=useState(false)
 // La page se monte en trois fois, pour laisser la main au visiteur entre chaque.
 const [etape,avancer]=useState(0)
 useEffect(()=>{if(etape<2){const a=setTimeout(()=>startTransition(()=>avancer(etape+1)),30);return()=>clearTimeout(a)}},[etape])
 useEffect(()=>{fetch('/api/etat').then(r=>r.json()).then(r=>recevoir(r.ok===true)).catch(()=>{})},[])
 useEffect(()=>{
  if(etape<2)return
  // Section en cours, sans écouter le défilement.
  const obs=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting&&section(e.target.id)),{rootMargin:'-45% 0px -54% 0px'})
  document.querySelectorAll('section').forEach(s=>obs.observe(s))
  if(location.hash.length>1)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
  return()=>obs.disconnect()
 },[etape])
 return <><News t={t} en={en}/>
 <Babi t={t} derbies={derbies} watch={watch} team={team} choisir={choisir}/>
 {etape>0&&<><Explorer t={t} en={en} league={league} team={team} choisir={choisir} watch={watch} derbies={derbies}/>
 <CardStudio t={t} en={en} league={league} team={team} choisir={choisir} api={api}/></>}
 {etape>1&&<><Regles t={t}/><Modes t={t} en={en}/>
 <section id="medias"><div className="kicker">{t('Médias','Media')}</div><h2>{t('La guerre des quartiers.','District rivalries.')}</h2><button className="poster" onClick={()=>watch()} aria-label={t('Lire la vidéo','Play video')}><img loading="lazy" decoding="async" src="/goal.webp" alt=""/><Play fill="currentColor"/><span>01:00</span></button><Gallery t={t}/></section>
 <Community t={t} api={api}/><Pied t={t} logo={logo}/></>}{etape<2&&<div className="attente"/>}</>
}
