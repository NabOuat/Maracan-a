import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,ArrowUpRight,ArrowDown,Globe2,X,Menu,ChevronDown} from 'lucide-react'
import './style.css'
import './community.css'
import './universe.css'
import {News,Modes,Gallery} from './Universe'
import {Babi} from './Babi'
import {Pied} from './Pied'
import {actualites,jouable,jouer} from './infos'
import catalog from './catalog.json'
import {Explorer} from './Explorer'
import {Community,CardStudio} from './Community'
import {Badge,Hero,Platforms} from './Play'

const clubs=[
['abobo','Abobo','Lions d’Abobo','Grand Marché',7.5],
['adjame','Adjamé','Espoir d’Adjamé','Gare Routière',7.5],
['yopougon','Yopougon','Académie de Yopougon','Quartier Millionnaire',16.9],
['cocody','Cocody','Royal Cocody','Résidences',16.9],
['treichville','Treichville','Étoile de Treichville','Avenue 16',28.1],
['koumassi','Koumassi','Jeunesse de Koumassi','Bord de Lagune',28.1],
['marcory','Marcory','Aigles de Marcory','Zone 4',39.4],
['port_bouet','Port-Bouët','Panthères de Port-Bouët','Plage de Port-Bouët',39.4]]
function Logo(){return <a className="logo" href="#accueil"><Badge/>MARACAN’A <em>’27</em></a>}
function App(){
 const [en,lang]=useState(()=>{let l;try{l=localStorage.getItem('langue')}catch{}return (l||navigator.language||'fr').slice(0,2)!=='fr'}), [opened,menu]=useState(false),  [start,film]=useState(null),[active,section]=useState('accueil')
 const modal=useRef(),video=useRef()
 const t=(a,b)=>en?b:a
 const links=[['accueil',t('Accueil','Home')],...(actualites.length?[['actus',t('À la une','News')]]:[]),['babi','Babi'],['quartiers',t('Clubs','Clubs')],['carte',t('Ma carte','My card')],['jeu',t('Le jeu','The game')],['modes','Modes'],['medias',t('Médias','Media')],['communaute',t('Communauté','Community')]]
 // Un seul club choisi pour toute la page : carte de Babi, liste des clubs, carte de joueur.
 const trouver=id=>Object.entries(catalog.clubs).flatMap(([k,v])=>v.filter(c=>c[0]===id).map(c=>[k,c]))[0]
 const [[league,team],fixer]=useState(()=>{try{return trouver(localStorage.getItem('club'))||trouver('abobo')}catch{return trouver('abobo')}})
 const choisir=id=>{fixer(trouver(id));try{localStorage.setItem('club',id)}catch{}}
 const [api,recevoir]=useState(false)
 useEffect(()=>{fetch('/api/etat').then(r=>r.json()).then(r=>recevoir(r.ok===true)).catch(()=>{})},[])
 const traduire=()=>{lang(!en);try{localStorage.setItem('langue',en?'fr':'en')}catch{}}
 useEffect(()=>{document.documentElement.lang=en?'en':'fr'},[en])
 useEffect(()=>{
  const onScroll=()=>section([...document.querySelectorAll('section')].filter(s=>s.getBoundingClientRect().top<innerHeight*.45).at(-1)?.id||'accueil')
  window.addEventListener('scroll',onScroll);onScroll();return()=>window.removeEventListener('scroll',onScroll)
 },[])
 useEffect(()=>{if(start!==null){modal.current.showModal();document.body.style.overflow='hidden';video.current.currentTime=start;video.current.play().catch(()=>{})}return()=>{document.body.style.overflow=''}},[start])
 const watch=(at=0)=>{menu(false);film(at)}
 return <>
 <header><div className="wordmark"><Logo/><b>ALPHA</b></div><nav className={opened?'open':''}>{links.map(([key,label])=><a key={key} aria-current={active===key?'location':undefined} onClick={()=>menu(false)} href={'#'+key}>{label}</a>)}</nav>
 <div className="actions"><button className="language" onClick={traduire} aria-label={t('Switch to English','Passer en français')}><Globe2 size={17}/>{t('FR','EN')}</button>{jouable?<a className="btn top" href={jouer||'#jouer'} onClick={()=>menu(false)}>{t('Jouer','Play')} {jouer?<ArrowUpRight size={18}/>:<ArrowDown size={18}/>}</a>:<a className="btn top" href="#carte" onClick={()=>menu(false)}>{t('Ma carte','My card')} <ArrowDown size={18}/></a>}<button aria-label="Menu" aria-expanded={opened} className="hamb" onClick={()=>menu(!opened)}>{opened?<X/>:<Menu/>}</button></div></header>
 <main><Hero t={t} watch={watch} blocked={start!==null}/><Platforms t={t}/><News t={t} en={en}/>
 <Babi t={t} derbies={clubs} watch={watch} team={team} choisir={choisir}/>
 <Explorer t={t} en={en} league={league} team={team} choisir={choisir} watch={watch} derbies={clubs}/>
 <CardStudio t={t} en={en} league={league} team={team} choisir={choisir} api={api}/>
 <section id="jeu"><div><div className="kicker">{t('Le jeu','The game')}</div><h2>{t('Le maracana','Maracana')}<br/><em>{t('à l’ivoirienne.','Ivorian style.')}</em></h2></div>
 <div>{[[t('Les formats','Match formats'),t('À cinq ou à six par équipe, un joueur défend le but. Choisis ta formation avant le coup d’envoi.','Play with five or six players per team, including one goal defender. Set your formation before kick-off.')],[t('Le défenseur du but','The goal defender'),t('Il bloque debout, sans les mains et sans plonger. S’il monte, le coéquipier le plus proche vient couvrir le but.','Stay on your feet. No hands, no diving. When the defender goes forward, the closest teammate covers the goal.')],[t('Le carton bleu','The blue card'),t('Le joueur sanctionné quitte temporairement le terrain. À son équipe de tenir en infériorité numérique.','A blue card sends a player off temporarily. The rest of the team has to hold on until they return.')]].map(([a,b],j)=><details key={j} open={j===0}><summary>{a}<ChevronDown/></summary><p>{b}</p></details>)}</div></section>
 <Modes t={t} en={en}/>
 <section id="medias"><div className="kicker">{t('Médias','Media')}</div><h2>{t('La guerre des quartiers.','District rivalries.')}</h2><button className="poster" onClick={()=>watch()} aria-label={t('Lire la vidéo','Play video')}><Play fill="currentColor"/><span>01:00</span></button><Gallery t={t}/></section><Community t={t} api={api}/></main>
 <Pied t={t} logo={<Logo/>}/>
 <dialog ref={modal} onClose={()=>{video.current.pause();film(null)}} onClick={e=>{if(e.target===modal.current)modal.current.close()}}><div className="player"><button aria-label={t('Fermer','Close')} onClick={()=>modal.current.close()}><X/></button><video ref={video} controls playsInline preload="none" src="/derbys.mp4"/></div></dialog>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)

