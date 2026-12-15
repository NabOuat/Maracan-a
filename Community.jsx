import {Social} from './Universe'
import React,{useEffect,useRef,useState} from 'react'
import {Download,Share2,Send,MessageSquare,ArrowDown} from 'lucide-react'
import {renderCard,RARETES} from './playerCard'
import {roles,tirage,rarete} from './identite'
import {confidentialite} from './infos'
import {countryLabel} from './Explorer'
import catalog from './catalog.json'
async function submit(endpoint,data,t){
 const r=await fetch('/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(r.status===429)throw Error(t('Patiente une minute avant de réessayer.','Wait one minute before retrying.'))
 if(!r.ok||!(await r.json()).ok)throw Error()
}
function failure(e,t){return e.message?.startsWith('Patiente')||e.message?.startsWith('Wait ')?e.message:t('Envoi impossible. Réessaie plus tard.','Could not send. Try again later.')}
export function CardStudio({t,en,team,league,choisir,api}){
 const [nation,setNation]=useState(null),[fiche,setFiche]=useState({name:'',city:'',number:10,role:'ATT'})
 const [story,setStory]=useState(false),[image,setImage]=useState(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false)
 const preview=useRef()
 const name=fiche.name.trim(),club=team[0],pays=nation||league
 const number=Math.min(99,Math.max(1,Math.round(+fiche.number)||1))
 const carte={...fiche,name:name||'Kouamé',city:fiche.city.trim(),number,club,nation:pays,...tirage(name||'Kouamé',club,fiche.role)}
 const cle=JSON.stringify(carte)
 // La carte suit le formulaire : même pseudo et même club, même note.
 useEffect(()=>{setSent(false);setStatus('')},[cle])
 useEffect(()=>{
  let fini=false,url
  const attente=setTimeout(()=>renderCard(carte,{en,story}).then(blob=>{if(!fini)setImage({blob,url:url=URL.createObjectURL(blob)})}).catch(()=>{if(!fini)setStatus(t('Carte indisponible.','Card unavailable.'))}),180)
  return()=>{fini=true;clearTimeout(attente);if(url)setTimeout(()=>URL.revokeObjectURL(url),1000)}
 },[cle,en,story])
 const champ=e=>setFiche({...fiche,[e.target.name]:e.target.value})
 const fichier='Maracana27'+(story?'-story':'')+'.png'
 async function share(){
  try{
   const file=new File([image.blob],fichier,{type:'image/png'})
   if(!navigator.canShare?.({files:[file]})){setStatus(t('Télécharge le PNG puis joins-le à ta publication.','Download the PNG and attach it to your post.'));return}
   await navigator.share({files:[file],title:'Maracan’a ’27'})
  }catch(e){if(e.name!=='AbortError')setStatus(t('Partage indisponible, utilise le PNG.','Share unavailable. Use the PNG.'))}
 }
 async function apply(e){
  e.preventDefault();setBusy(true)
  const {ovr,stats,...envoi}=carte
  try{await submit('candidatures',{...envoi,consent:true},t);setSent(true);setStatus(t('Candidature enregistrée. Merci !','Application saved. Thank you!'))}
  catch(err){setStatus(failure(err,t))}finally{setBusy(false)}
 }
 return <section id="carte" className="studio"><div>
 <div className="kicker">{t('Carte de joueur','Player card')}</div><h2>{t('Ton nom sur le mur.','Your name on the wall.')}</h2>
 <p>{t('Écris ton pseudo : ta carte apparaît aux couleurs de ton club. La note dépend du pseudo et du club. Elle ne change pas d’un jour à l’autre.','Type your nickname and your card appears in your club colours. The rating comes from your nickname and club. It stays the same every day.')}</p>
 <form onSubmit={e=>{e.preventDefault();preview.current.scrollIntoView({block:'center'})}}>
 <fieldset disabled={busy}>
 <label className="wide">{t('Nom ou pseudo','Name or nickname')}<input name="name" value={fiche.name} onChange={champ} required maxLength="26" placeholder="Kouamé" autoComplete="off"/></label>
 <label className="wide">Club<select value={club} onChange={e=>choisir(e.target.value)}>{Object.entries(catalog.clubs).map(([k,v])=><optgroup label={countryLabel(k,en)} key={k}>{v.map(c=><option key={c[0]} value={c[0]}>{c[2]}</option>)}</optgroup>)}</select></label>
 <label>{t('Poste','Position')}<select name="role" value={fiche.role} onChange={champ}>{roles.map((r,j)=><option key={r} value={r}>{t(['Attaque','Milieu','Défense','Défenseur du but'][j],['Forward','Midfield','Defence','Goal defender'][j])}</option>)}</select></label>
 <label>{t('Numéro','Number')}<input name="number" type="number" min="1" max="99" value={fiche.number} onChange={champ} required/></label>
 <label>{t('Nationalité','Nationality')}<select value={pays} onChange={e=>setNation(e.target.value)}>{Object.keys(catalog.nations).sort((a,b)=>countryLabel(a,en).localeCompare(countryLabel(b,en))).map(k=><option key={k} value={k}>{countryLabel(k,en)}</option>)}</select></label>
 <label>{t('Ville (facultatif)','City (optional)')}<input name="city" value={fiche.city} onChange={champ} maxLength="32" placeholder="—" autoComplete="off"/></label>
 <button className="btn wide voir">{t('Voir ma carte','See my card')} <ArrowDown size={18}/></button>
 </fieldset></form>
 <small>{t('La carte est dessinée sur ton appareil.','Your card is drawn on your device.')}</small></div>
 <div className="previewCard" ref={preview}>
 <div className="formats" role="group" aria-label={t('Format de l’image','Image format')}>{[[false,t('Publication','Post')+' 4:5'],[true,'Story 9:16']].map(([v,nom])=><button key={nom} aria-pressed={story===v} onClick={()=>setStory(v)}>{nom}</button>)}</div>
 <div className="cadre">{image&&<img src={image.url} alt={carte.name+' · '+team[2]+' · '+RARETES[rarete(carte.ovr)][+en]+' '+carte.ovr}/>}</div>
 {!name&&<small>{t('Exemple de carte : écris ton pseudo pour avoir la tienne.','Sample card: type your nickname to get yours.')}</small>}
 {image&&name&&<>
 <div className="exports"><a download={fichier} href={image.url}><Download size={18}/> PNG</a><button onClick={share}><Share2 size={18}/>{t('Partager','Share')}</button></div>
 {api&&confidentialite&&!sent&&<form onSubmit={apply} key={cle} className="apply">
 <label><input type="checkbox" required/><span>{t('J’autorise l’équipe à conserver ces informations pour étudier ma candidature. Ma présence dans le jeu n’est pas garantie.','I agree to the team storing these details to consider my application. Inclusion in the game is not guaranteed.')} <a href="#confidentialite">{t('Confidentialité','Privacy')}</a></span></label>
 <button disabled={busy} className="btn"><Send size={16}/>{t('Proposer ma carte au jeu','Submit my card')}</button></form>}</>}
 <div role="status">{status}</div></div></section>
}
export function Community({t,api}){
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false)
 async function send(e){
  e.preventDefault();const form=e.currentTarget
  setBusy(true);setStatus('')
  try{await submit('retours',Object.fromEntries(new FormData(form)),t);form.reset();setStatus(t('Merci, ton retour est enregistré.','Thank you. Feedback saved.'))}
  catch(err){setStatus(failure(err,t))}finally{setBusy(false)}
 }
 return <section id="communaute" className="community">
 <div><div className="kicker">{t('Communauté','Community')}</div><h2>{t('Le jeu est en','The game is in')} <em>alpha.</em></h2>
 <p>{t('Les équipes, les animations et les règles évoluent encore. Dis-nous ce que tu aimerais voir changer.','Teams, animations and rules are still evolving. Tell us what you want to see change.')}</p>
 <Social/></div>
 {api&&<form onSubmit={send}><label>{t('Ton retour','Your feedback')}<select name="category">{['suggestion','critique','bug','autre'].map((k,j)=><option value={k} key={k}>{t(['Suggestion','Critique','Signaler un bug','Autre'][j],['Suggestion','Review','Report a bug','Other'][j])}</option>)}</select></label>
 <label>Message<textarea name="message" required minLength="5" maxLength="2000" rows="5" placeholder={t('Décris ton idée ou ce qui s’est passé…','Describe your idea or what happened…')}/></label>
 <small>{t('Message privé enregistré par l’équipe. Évite les coordonnées personnelles.','Private message saved by the team. Leave out personal contact details.')}</small>
 <button className="btn" disabled={busy}><MessageSquare size={18}/>{t('Envoyer mon retour','Send feedback')}</button><div role="status">{status}</div></form>}
 </section>
}
