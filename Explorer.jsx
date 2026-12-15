import React,{useState,useEffect} from 'react'
import {ArrowLeft,ArrowRight,MapPin,Play,Search} from 'lucide-react'
import catalog from './catalog.json'
import {ecusson} from './couleurs'
import {Champ,Liste} from './Champs'
const {clubs,nations,devises}=catalog
const regions=new Intl.DisplayNames(['en'],{type:'region'}),anglais={}
export function countryLabel(k,en){
 const [name,, ,flag]=nations[k]
 if(!en)return name
 if(flag.includes('-'))return {'gb-eng':'England','gb-sct':'Scotland','gb-wls':'Wales','gb-nir':'Northern Ireland'}[flag]||name
 try{return anglais[k]??=regions.of(flag.toUpperCase())||name}catch{return name}
}
const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
function Crest({team}){return <img loading="lazy" decoding="async" src={ecusson(team)} alt=""/>}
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
 <div className="filters"><Champ clair type="search" label={t('Rechercher un club','Search clubs')} placeholder={t('Club, ville ou quartier','Club, city or district')} valeur={q} maxLength={24} autoComplete="off" onChange={e=>{search(e.target.value);tourner(0)}}/>
 <Liste clair label={t('Division','Division')} valeur={division} onChange={v=>{setD(v);tourner(0)}} options={[{v:0,n:t('Toutes les divisions','All divisions')},{v:1,n:'Division 1'},{v:2,n:'Division 2'}]}/>
 <div className="pagination"><span aria-live="polite">{list.length?page+1+'–'+Math.min(page+8,list.length)+' / ':''}{list.length} clubs</span>
 {[-8,8].map(d=><button key={d} disabled={!list[page+d]} aria-label={d<0?t('Page précédente','Previous page'):t('Page suivante','Next page')} onClick={()=>tourner(page+d)}>{d<0?<ArrowLeft/>:<ArrowRight/>}</button>)}</div></div>
 {list.length?<div className="teams">{list.slice(page,page+8).map(c=><button key={c[0]} onPointerEnter={()=>{new Image().src=c[6]}} onClick={()=>choisir(c[0])} aria-pressed={team===c}><Crest team={c}/>{c[1]}</button>)}</div>:<p className="empty">{t('Aucun club trouvé. Essaie une autre ville ou division.','No club found. Try another city or division.')}</p>}
 <div className="pitch" style={{'--c':'#'+team[8]}}><img key={team[0]} className="sol" loading="lazy" decoding="async" src={team[6]||'/goal.webp'} alt=""/>
 <div key={team[0]+'t'} className="pitchTexte">{team[9]&&<blockquote>{en?'“'+(devises[team[9]]||team[9])+'”':'« '+team[9]+' »'}</blockquote>}<h3>{team[2]}</h3><p><MapPin size={18}/>{derby>=0?derbies[derby][3]+' · ':''}{team[3]} · D{team[4]}</p>
 <div className="clubActions"><a href="#carte" className="btn">{t('Créer ma carte','Create my card')}</a>
 {derby>=0&&<button onClick={()=>watch(derbies[derby][4])}><Play size={16} fill="currentColor"/>{t('Derby contre ','Derby against ')}{derbies[derby^1][1]}</button>}</div></div>
 <img key={team[0]+'e'} className="grandEcusson" src={ecusson(team)} alt=""/>
 <div className="arrows">{[-1,1].map(d=><button key={d} aria-label={d<0?t('Club précédent','Previous club'):t('Club suivant','Next club')} onClick={()=>choisir(tous[(index+d+tous.length)%tous.length][0])}>{d<0?<ArrowLeft/>:<ArrowRight/>}</button>)}</div></div>
 </section>
}
