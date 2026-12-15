import React,{memo,useEffect,useState} from 'react'
import {ArrowUpRight,Play,ArrowLeft,ArrowRight} from 'lucide-react'
import carte from './babi.json'
import catalog from './catalog.json'
import {texteSur} from './couleurs'

const places={abobo:[330,140],attecoube:[178,322],adjame:[318,404],yopougon:[92,520],cocody:[560,372],plateau:[318,570],treichville:[366,690],marcory:[486,716],koumassi:[622,690],port_bouet:[590,846]}
const club=id=>catalog.clubs.ci.find(c=>c[0]===id)
const noms=Object.fromEntries(Object.keys(places).map(id=>[id,{plateau:'Le Plateau',attecoube:'Attécoubé',adjame:'Adjamé',port_bouet:'Port-Bouët'}[id]||id[0].toUpperCase()+id.slice(1)]))
// Eau, terre et ponts : un seul dessin, refait seulement quand le duo change.
const Fond=memo(({duo,choisir})=><svg viewBox="0 0 840 1010" aria-hidden="true">
 <defs><pattern id="vagues" width="84" height="34" patternUnits="userSpaceOnUse"><path d="M0 17q10.5-9 21 0t21 0" fill="none" stroke="#ffffff26" strokeWidth="3" strokeLinecap="round"/></pattern></defs>
 <rect x="-1500" y="-1500" width="4000" height="4000" fill="#ead3a4"/>
 {Object.entries(carte.communes).map(([k,d])=><path key={k} d={d} className={'commune'+(duo.split(',').includes(k)?' on':'')} style={{'--c':'#'+club(k)[8]}} onClick={()=>choisir(k)}/>)}
 <path d={carte.lagune} fill="#2b9d95" fillRule="evenodd"/><path d={carte.lagune} fill="url(#vagues)" fillRule="evenodd"/>
 <path d={carte.ocean} fill="#0b4a5e"/><path d={carte.ocean} fill="url(#vagues)"/><path d={carte.cote} fill="none" stroke="#fff3d6" strokeWidth="9"/>
 {carte.ponts.map(d=><g key={d} fill="none" strokeLinecap="round"><path d={d} stroke="#16171c" strokeWidth="13"/><path d={d} stroke="#fff8e9" strokeWidth="6"/></g>)}
 </svg>)
export function Babi({t,derbies,watch,team,choisir}){
 const [id,voir]=useState(places[team[0]]?team[0]:'abobo')
 useEffect(()=>{if(places[team[0]])voir(team[0])},[team])
 const i=derbies.findIndex(d=>d[0]===id),derby=derbies[i],rival=derbies[i^1]
 const duo=derby?[id,rival[0]]:[id]
 const moi=club(id)
 const pas=n=>choisir(derbies[((i<0?0:i-i%2)+n*2+8)%8][0])
 const [a,b]=duo.map(k=>places[k])
 return <section id="babi">
 <div className="atlas">
 <div className="mapTitle kicker">{t('La carte de Babi','The Babi map')}</div>
 <div className="plan"><Fond duo={duo.join()} choisir={choisir}/>
 {b&&<svg className="trait" key={id} viewBox="0 0 840 1010" aria-hidden="true"><path d={`M${a}L${b}`} stroke="#16171c" strokeWidth="17"/><path d={`M${a}L${b}`} stroke="#ff681e" strokeWidth="9" strokeDasharray="20 12"/></svg>}
 <svg className="reperes" viewBox="0 0 840 1010" role="group" aria-label={t('Carte des communes d’Abidjan','Map of Abidjan’s communes')}>
 <g className="eaux"><text x="14" y="664">{t('Lagune Ébrié','Ébrié Lagoon')}</text><text x="40" y="970">{t('Océan Atlantique','Atlantic Ocean')}</text></g>
 {Object.entries(places).sort(([x],[y])=>duo.includes(x)-duo.includes(y)).map(([k,[x,y]])=>{
 const on=duo.includes(k),petit=k==='plateau'||k==='attecoube',r=on?46:petit?20:33
 return <g key={k} className={'pin'+(on?' on':'')} role="button" tabIndex="0" aria-pressed={id===k} aria-label={t('Choisir ','Choose ')+noms[k]} transform={`translate(${x} ${y})`} onClick={()=>choisir(k)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choisir(k)}}}>
 <circle r="56" fill="transparent"/><image href={club(k)[5]} x={-r} y={-r} width={r*2} height={r*2}/>
 <text y={r+25}>{noms[k]}</text></g>})}
 </svg></div>
 <small className="source">{t('Carte simplifiée · Données','Simplified map · Data')} © OpenStreetMap</small>
 </div>
 <article className="fixture">
 <div className="sols" key={id}>{duo.map(k=><img key={k} loading="lazy" decoding="async" src={club(k)[6]} alt=""/>)}</div>
 <div className="fixtureTop"><span>{derby?t('Derby de quartier','District derby'):t('Club d’Abidjan','Abidjan club')}</span><div>{[-1,1].map(n=><button key={n} onClick={()=>pas(n)} aria-label={n<0?t('Derby précédent','Previous derby'):t('Derby suivant','Next derby')}>{n<0?<ArrowLeft/>:<ArrowRight/>}</button>)}</div></div>
 <div className="duo">{duo.map((k,j)=><React.Fragment key={k}>{j>0&&<i>VS</i>}<img src={club(k)[5]} alt={club(k)[2]}/></React.Fragment>)}</div>
 <h2>{noms[id]}{derby&&<> <em>×</em> {noms[rival[0]]}</>}</h2>
 {(derby?[derby,rival]:[]).map(d=><p key={d[0]}><b style={{background:'#'+club(d[0])[8],color:texteSur(club(d[0])[8])}}>{club(d[0])[7]}</b>{d[3]}</p>)}
 {!derby&&<p>{moi[2]}</p>}
 <div className="clubActions">{derby?<button className="btn" onClick={()=>watch(derby[4])}><Play size={17} fill="currentColor"/>{t('Voir le derby','Watch derby')}</button>:null}<a href="#quartiers">{t('Voir le club','View club')} <ArrowUpRight size={17}/></a></div>
 </article></section>
}
