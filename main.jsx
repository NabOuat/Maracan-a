import React,{Suspense,lazy,useState,useRef,useEffect,useCallback} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight,ArrowDown,Globe2,X,Menu} from 'lucide-react'
import './style.css'
import './community.css'
import './universe.css'
import './champs.css'
import {Badge,Hero,Platforms} from './Play'
import {actualites,jouable,jouer} from './infos'

const Suite=lazy(()=>import('./Suite'))
function Logo(){return <a className="logo" href="#accueil"><Badge/>MARACAN’A <em>’27</em></a>}
const logo=<Logo/>
function App(){
 const [en,lang]=useState(()=>document.documentElement.lang==='en'),[opened,menu]=useState(false),[start,film]=useState(null),[active,section]=useState('accueil'),[pret,monter]=useState(false)
 const modal=useRef(),video=useRef()
 const t=useCallback((a,b)=>en?b:a,[en])
 const links=[['accueil',t('Accueil','Home')],...(actualites.length?[['actus',t('À la une','News')]]:[]),['babi','Babi'],['quartiers',t('Clubs','Clubs')],['carte',t('Ma carte','My card')],['jeu',t('Le jeu','The game')],['modes','Modes'],['medias',t('Médias','Media')],['communaute',t('Communauté','Community')]]
 const traduire=()=>{lang(!en);try{localStorage.setItem('langue',en?'fr':'en')}catch{}}
 useEffect(()=>{document.documentElement.lang=en?'en':'fr'},[en])
 useEffect(()=>{requestAnimationFrame(()=>setTimeout(()=>React.startTransition(()=>monter(true))))},[])
 useEffect(()=>{if(start!==null){modal.current.showModal();document.body.style.overflow='hidden';video.current.currentTime=start;video.current.play().catch(()=>{})}return()=>{document.body.style.overflow=''}},[start])
 const watch=useCallback((at=0)=>{menu(false);film(at)},[])
 return <>
 <header><div className="wordmark"><Logo/><b>ALPHA</b></div><nav className={opened?'open':''}>{links.map(([key,label])=><a key={key} aria-current={active===key?'location':undefined} onClick={()=>menu(false)} href={'#'+key}>{label}</a>)}</nav>
 <div className="actions"><button className="language" onClick={traduire} aria-label={t('Switch to English','Passer en français')}><Globe2 size={17}/>{t('FR','EN')}</button>{jouable?<a className="btn top" href={jouer||'#jouer'} onClick={()=>menu(false)}>{t('Jouer','Play')} {jouer?<ArrowUpRight size={18}/>:<ArrowDown size={18}/>}</a>:<a className="btn top" href="#carte" onClick={()=>menu(false)}>{t('Ma carte','My card')} <ArrowDown size={18}/></a>}<button aria-label="Menu" aria-expanded={opened} className="hamb" onClick={()=>menu(!opened)}>{opened?<X/>:<Menu/>}</button></div></header>
 <main><Hero t={t} watch={watch} blocked={start!==null}/><Platforms t={t}/>
 {pret?<Suspense fallback={<div className="attente"/>}><Suite t={t} en={en} watch={watch} section={section} logo={logo}/></Suspense>:<div className="attente"/>}</main>
 <dialog ref={modal} onClose={()=>{video.current.pause();film(null)}} onClick={e=>{if(e.target===modal.current)modal.current.close()}}><div className="player"><button aria-label={t('Fermer','Close')} onClick={()=>modal.current.close()}><X/></button><video ref={video} controls playsInline preload="none" src="/derbys.mp4"/></div></dialog>
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
