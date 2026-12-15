import React,{useState,useEffect} from 'react'
import {ArrowLeft,ArrowRight,MapPin,Play,Search} from 'lucide-react'
import catalog from './catalog.json'
import {ecusson,surClair} from './couleurs'
const {clubs,nations,devises}=catalog
export function countryLabel(k,en){
 const [name,, ,flag]=nations[k]
 if(!en)return name
 if(flag.includes('-'))return {'gb-eng':'England','gb-sct':'Scotland','gb-wls':'Wales','gb-nir':'Northern Ireland'}[flag]||name
 try{return new Intl.DisplayNames(['en'],{type:'region'}).of(flag.toUpperCase())||name}catch{return name}
}
const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
function Crest({team}){return <img loading="lazy" src={ecusson(team)} alt=""/>}
export function Explorer({t,en,league,team,choisir,watch,derbies}){
 const [q,search]=useState(''),[division,setD]=useState(0),[page,tourner]=useState(0)
 const tous=clubs[league],index=tous.indexOf(team)
 const list=tous.filter(c=>(!division||division===c[4])&&clean(c.slice(1,4).join(' ')).includes(clean(q.trim())))
 const derby=derbies.findIndex(c=>c[0]===team[0])
 useEffect(()=>{const i=list.indexOf(team);if(i>=0)tourner(Math.floor(i/8)*8);else{search('');setD(0);tourner(Math.floor(index/8)*8)}},[team])
 const change=k=>choisir(clubs[k][0][0])
 return <section id="quartiers" className="explore">
 <div className="kicker">{t('Les clubs','Clubs')}</div>
 <h2>{league==='ci'?t('Choisis ton camp.','Pick your side.'):countryLabel(league,en)}</h2>
 <div className="countries">{Object.keys(clubs).map(k=><button key={k} onClick={()=>change(k)} aria-pressed={league===k}><img src={nations[k][2]} alt=""/>{countryLabel(k,en)}</button>)}</div>
 <div className="filters"><label><Search size={18}/><input type="search" aria-label={t('Rechercher un club','Search clubs')} placeholder={t('Club, ville ou quartier','Club, city or district')} value={q} onChange={e=>{search(e.target.value);tourner(0)}}/></label>
 <select aria-label="Division" value={division} onChange={e=>{setD(+e.target.value);tourner(0)}}><option value="0">{t('Toutes les divisions','All divisions')}</option><option value="1">Division 1</option><option value="2">Division 2</option></select>
 <div className="pagination"><span aria-live="polite">{list.length?page+1+'–'+Math.min(page+8,list.length)+' / ':''}{list.length} clubs</span>
 {[-8,8].map(d=><button key={d} disabled={!list[page+d]} aria-label={d<0?t('Page précédente','Previous page'):t('Page suivante','Next page')} onClick={()=>tourner(page+d)}>{d<0?<ArrowLeft/>:<ArrowRight/>}</button>)}</div></div>
 {list.length?<div className="teams">{list.slice(page,page+8).map(c=><button key={c[0]} onClick={()=>choisir(c[0])} aria-pressed={team===c}><Crest team={c}/>{c[1]}</button>)}</div>:<p className="empty">{t('Aucun club trouvé. Essaie une autre ville ou division.','No club found. Try another city or division.')}</p>}
 <div key={team[0]} className="pitch" style={{backgroundImage:'linear-gradient(90deg,#080912f7,#10101042),url('+(team[6]||'/goal.jpg')+')'}}>
 <div><Crest team={team}/>{team[9]&&<blockquote>{en?'“'+(devises[team[9]]||team[9])+'”':'« '+team[9]+' »'}</blockquote>}<h3>{team[2]}</h3><p><MapPin size={18}/>{derby>=0?derbies[derby][3]+' · ':''}{team[3]} · D{team[4]}</p>
 <div className="clubActions"><a href="#carte" className="btn">{t('Créer ma carte','Create my card')}</a>
 {derby>=0&&<button onClick={()=>watch(derbies[derby][4])}><Play size={16} fill="currentColor"/>{t('Derby contre ','Derby against ')}{derbies[derby^1][1]}</button>}</div></div>
 <svg aria-hidden="true" className="strip" viewBox="0 0 250 245">
 <path d="M88 13L48 29 4 91 46 125 66 100 60 232H190L184 100 204 125 246 91 202 29 162 13Q125 54 88 13Z" fill={surClair(team[8],.5)} stroke="#fff7" strokeWidth="2"/>
 <path d="M88 13Q125 54 162 13L171 17Q125 72 79 17Z M4 91L10 83 52 117 46 125Z M246 91L240 83 198 117 204 125Z" fill="white"/>
 <path d="M65 104L186 67V89L64 126ZM62 167L188 133V151L61 185Z" fill="#0002"/>
 <text x="125" y="174" fill="white" textAnchor="middle" fontFamily="Score" fontSize="112">27</text>
 </svg>
 <div className="arrows">{[-1,1].map(d=><button key={d} aria-label={d<0?t('Club précédent','Previous club'):t('Club suivant','Next club')} onClick={()=>choisir(tous[(index+d+tous.length)%tous.length][0])}>{d<0?<ArrowLeft/>:<ArrowRight/>}</button>)}</div></div>
 </section>
}
