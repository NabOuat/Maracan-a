import React,{memo,useEffect,useId,useMemo,useRef,useState} from 'react'
import {Search,Check,Minus,Plus} from 'lucide-react'
// Champs du site : la ligne du bas est une ligne de terrain, un ballon y roule.
// Tout bouge avec transform et opacity seulement, sans bibliothèque.
export const propre=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
const Ballon=memo(()=><svg className="ballon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff8e9" stroke="#16171c" strokeWidth="1.6"/><path d="M12 7.5 16.3 10.6 14.7 15.600H9.300L7.7 10.600Z" fill="#16171c"/><path d="M12 7.500V1.500M16.3 10.6 22 8.600M14.7 15.6 18.2 20.500M9.3 15.6 5.8 20.500M7.7 10.6 2 8.6" stroke="#16171c" strokeWidth="1.6"/></svg>)
const Ligne=({p=0})=><span className="ligne" style={{'--p':p}} aria-hidden="true"><i/><Ballon/></span>

export function Champ({label,large,clair,ample,valeur,onChange,maxLength,lignes,...reste}){
 const [texte,ecrire]=useState('')
 const v=valeur??texte,Balise=lignes?'textarea':'input'
 return <label className={'champ'+(large?' wide':'')+(clair?' clair':'')+(ample?' ample':'')}><span className="nom">{label}</span><span className="boite"><Balise {...reste} rows={lignes} value={v} maxLength={maxLength} onChange={e=>{ecrire(e.target.value);onChange?.(e)}}/><Ligne p={Math.min(1,v.length/maxLength)}/></span></label>
}
export const Nombre=memo(({label,valeur,onChange,min,max,moins,plus,...reste})=>{
 const n=+valeur||min,poser=x=>onChange(Math.min(max,Math.max(min,x)))
 return <div className="champ nombre"><label className="nom" htmlFor={reste.name+'-n'}>{label}</label><span className="boite"><button type="button" aria-label={moins} disabled={n<=min} onClick={()=>poser(n-1)}><Minus size={18}/></button>
 <input {...reste} id={reste.name+'-n'} type="number" inputMode="numeric" min={min} max={max} value={valeur} onChange={e=>onChange(e.target.value.slice(0,String(max).length))} onBlur={()=>poser(n)}/>
 <button type="button" aria-label={plus} disabled={n>=max} onClick={()=>poser(n+1)}><Plus size={18}/></button><Ligne p={n/max}/></span></div>
})

const Option=memo(({o,id,y,total,actif,choisi,k,survol,prendre})=><li id={id} style={{top:y}} role="option" aria-setsize={total} aria-posinset={k+1} aria-selected={choisi} className={actif?'actif':undefined} onPointerMove={e=>e.pointerType==='mouse'&&!actif&&survol(k)} onClick={()=>prendre(o.v)}>
 {o.img&&<img loading="lazy" decoding="async" src={o.img} alt=""/>}<span>{o.n}</span>{choisi&&<Check size={18}/>}{actif&&<Ballon/>}</li>)
export const Liste=memo(({label,large,clair,ample,valeur,options,onChange,name,recherche})=>{
 const id=useId(),bouton=useRef(),panneau=useRef(),saisie=useRef(),table=useRef(),frappe=useRef({t:0,s:''})
 const [ouvert,ouvrir]=useState(false),[q,chercher]=useState(''),[i,viser]=useState(0),[haut,defiler]=useState(0)
 const choix=options.find(o=>o.v===valeur)||options[0]
 const vus=useMemo(()=>{const c=propre(q);return !ouvert?[]:c?options.filter(o=>propre(o.n+' '+(o.g||'')).includes(c)):options},[ouvert,q,options])
 // Seules les lignes visibles existent dans la page : 256 clubs s'ouvrent aussi vite que 4 postes.
 const H=innerWidth<=760?52:46,G=36
 const [lignes,ys,hauteur]=useMemo(()=>{
  const l=[],ys=[];let y=6
  vus.forEach((o,k)=>{if(o.g&&o.g!==vus[k-1]?.g){l.push({g:o.g,y});y+=G}ys.push(y);l.push({o,k,y});y+=H})
  return [l,ys,vus.length?y+6:56]
 },[vus,H])
 const fermer=()=>panneau.current.hidePopover()
 // Fonctions gardées d'un rendu à l'autre : seules les deux lignes concernées se redessinent.
 const derniere=useRef();derniere.current=onChange
 const prendre=useRef(v=>{derniere.current(v);panneau.current.hidePopover();bouton.current.focus({preventScroll:true})}).current
 function preparer(){
  const n=Math.max(0,options.indexOf(choix))
  ouvrir(true);chercher('');viser(n);defiler(Math.max(0,n*H-200))
  const p=panneau.current.style,r=bouton.current.getBoundingClientRect()
  if(innerWidth<=760){p.cssText='';return}
  const bas=innerHeight-r.bottom-16,haut=r.top-90,dessus=bas<Math.min(300,options.length*H+20)&&haut>bas
  p.cssText=`left:${Math.min(r.left,innerWidth-Math.max(r.width,250)-8)}px;width:${Math.max(r.width,250)}px;max-height:${Math.min(400,dessus?haut:bas)}px;`+(dessus?`bottom:${innerHeight-r.top+6}px`:`top:${r.bottom+6}px`)
 }
 const suivre=useRef()
 // Une fois le panneau affiché : le clavier y entre, le choix actuel est centré.
 function bascule(e){
  if(suivre.current){removeEventListener('scroll',suivre.current);suivre.current=null}
  if(e.newState==='closed')return ouvrir(false)
  const cible=recherche&&!matchMedia('(pointer:coarse)').matches?saisie:table
  cible.current.focus({preventScroll:true})
  table.current.scrollTop=ys[i]-table.current.clientHeight/2+H/2
  if(innerWidth<=760)return
  const y=scrollY;suivre.current=()=>{if(Math.abs(scrollY-y)>40)fermer()}
  addEventListener('scroll',suivre.current,{passive:true})
 }
 useEffect(()=>()=>{if(suivre.current)removeEventListener('scroll',suivre.current)},[])
 function aller(k){
  k=Math.max(0,Math.min(vus.length-1,k));viser(k)
  const t=table.current,y=ys[k]
  if(y<t.scrollTop+G)t.scrollTop=y-G;else if(y+H>t.scrollTop+t.clientHeight)t.scrollTop=y+H-t.clientHeight+6
 }
 function touche(e){
  const pas={ArrowDown:1,ArrowUp:-1,PageDown:7,PageUp:-7}[e.key]
  if(pas){e.preventDefault();aller(i+pas)}
  else if(e.key==='Enter'||e.key===' '&&e.target!==saisie.current){e.preventDefault();if(vus[i])prendre(vus[i].v)}
  else if(e.key==='Tab')fermer()
  else if(e.target!==saisie.current){
   if(e.key==='Home'||e.key==='End'){e.preventDefault();aller(e.key==='Home'?0:vus.length-1)}
   else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){
    const f=frappe.current,n=Date.now();f.s=n-f.t<700?f.s+e.key:e.key;f.t=n
    const k=vus.findIndex(o=>propre(o.n).startsWith(propre(f.s)));if(k>=0)aller(k)
   }
  }
 }
 const actif=vus[i]&&id+'o'+i
 return <div className={'champ liste'+(large?' wide':'')+(clair?' clair':'')+(ample?' ample':'')}>
 <span className="nom" id={id+'l'}>{label}</span>
 <button type="button" ref={bouton} className="boite" popoverTarget={id+'p'} aria-haspopup="listbox" aria-expanded={ouvert} aria-labelledby={id+'l '+id+'v'} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();panneau.current.showPopover()}}}>
 <span className="valeur" id={id+'v'} key={valeur}>{choix.img&&<img src={choix.img} alt=""/>}<span>{choix.n}</span></span><Ligne p={ouvert?0:1}/></button>
 {name&&<input type="hidden" name={name} value={valeur}/>}
 <div ref={panneau} id={id+'p'} popover="auto" className={'panneau'+(clair?' clair':'')} onBeforeToggle={e=>{if(e.newState==='open')preparer()}} onToggle={bascule} onKeyDown={touche}>
 <div className="cadrePanneau"><b>{label}</b>
 {recherche&&<label className="chercher"><Search size={18}/><input ref={saisie} role="combobox" aria-expanded="true" aria-controls={id+'t'} aria-activedescendant={actif} aria-label={recherche} placeholder={recherche} value={q} autoComplete="off" onChange={e=>{chercher(e.target.value);viser(0);defiler(0);table.current.scrollTop=0}}/></label>}
 <ul ref={table} id={id+'t'} role="listbox" tabIndex="-1" onScroll={e=>defiler(Math.floor(e.currentTarget.scrollTop/(H*4))*H*4)} aria-labelledby={id+'l'} aria-activedescendant={actif}>
 {lignes.map(l=>l.y<haut-H*2||l.y>haut+560+H*3?null:l.g?<li key={l.g} role="presentation" className="groupe" style={{top:l.y}}>{l.g}</li>:<Option key={l.o.v} o={l.o} id={id+'o'+l.k} y={l.y} total={vus.length} k={l.k} actif={i===l.k} choisi={l.o.v===valeur} survol={viser} prendre={prendre}/>)}
 <li role="presentation" className="fond" style={{height:hauteur}}/>
 {ouvert&&!vus.length&&<li role="presentation" className="rien" style={{top:6}}>{document.documentElement.lang==='en'?'No results':'Aucun résultat'}</li>}</ul></div></div></div>
})
