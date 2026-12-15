import {Social} from './Universe'
import React,{startTransition,useCallback,useEffect,useMemo,useRef,useState} from 'react'
import {Download,Share2,Send,MessageSquare,ArrowDown} from 'lucide-react'
import {RARETES} from './playerCard'
import {carteEn} from './carteRapide'
import {roles,tirage,rarete} from './identite'
import {confidentialite} from './infos'
import {countryLabel} from './Explorer'
import {Champ,Liste,Nombre} from './Champs'
import {ecusson,surClair,texteSur} from './couleurs'
import catalog from './catalog.json'
async function submit(endpoint,data,t){
 const r=await fetch('/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(r.status===429)throw Error(t('Patiente une minute avant de réessayer.','Wait one minute before retrying.'))
 if(!r.ok||!(await r.json()).ok)throw Error()
}
function failure(e,t){return e.message?.startsWith('Patiente')||e.message?.startsWith('Wait ')?e.message:t('Envoi impossible. Réessaie plus tard.','Could not send. Try again later.')}
export function CardStudio({t,en,team,league,choisir,api}){
 const [nation,setNation]=useState(null),[fiche,setFiche]=useState({name:'',city:'',number:10,role:'ATT'})
 const [story,setStory]=useState(false),[dessinee,setDessinee]=useState(false),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[sent,setSent]=useState(false)
 const preview=useRef(),toile=useRef(),[proche,approcher]=useState(false)
 const name=fiche.name.trim(),club=team[0],pays=nation||league
 const number=Math.min(99,Math.max(1,Math.round(+fiche.number)||1))
 const carte={...fiche,name:name||'Kouamé',city:fiche.city.trim(),number,club,nation:pays,...tirage(name||'Kouamé',club,fiche.role)}
 const cle=JSON.stringify(carte)
 // La carte suit le formulaire : même pseudo et même club, même note.
 useEffect(()=>{setSent(false);setStatus('')},[cle])
 // La carte n'est dessinée que lorsqu'elle approche de l'écran.
 useEffect(()=>{const o=new IntersectionObserver(([e])=>approcher(e.isIntersecting),{rootMargin:'1200px'});o.observe(preview.current);return()=>o.disconnect()},[])
 useEffect(()=>{
  if(!proche)return
  let fini=false
  const attente=setTimeout(()=>carteEn(carte,{en,story,k:.8}).then(c=>{
   if(fini||!toile.current)return
   const v=toile.current;v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);setDessinee(true)
  }).catch(()=>{if(!fini)setStatus(t('Carte indisponible.','Card unavailable.'))}),dessinee?140:0)
  return()=>{fini=true;clearTimeout(attente)}
 },[cle,en,story,proche])
 // Le champ s'affiche tout de suite, le reste du formulaire suit quand le navigateur est libre.
 const champ=e=>{const {name,value}=e.target;startTransition(()=>setFiche(f=>({...f,[name]:value})))}
 const choisirPoste=useCallback(role=>setFiche(f=>({...f,role})),[]),choisirNumero=useCallback(number=>setFiche(f=>({...f,number})),[])
 const postes=useMemo(()=>roles.map((r,j)=>({v:r,n:t(['Attaque','Milieu','Défense','Défenseur du but'][j],['Forward','Midfield','Defence','Goal defender'][j])})),[t])
 const pays_=useMemo(()=>Object.keys(catalog.nations).map(k=>({v:k,n:countryLabel(k,en),img:catalog.nations[k][2]})).sort((a,b)=>a.n.localeCompare(b.n)),[en])
 const clubs=useMemo(()=>Object.entries(catalog.clubs).flatMap(([k,v])=>v.map(c=>({v:c[0],n:c[2],img:ecusson(c),g:countryLabel(k,en)}))),[en])
 const fichier='Maracana27'+(story?'-story':'')+'.png'
 // L'image en pleine taille n'est fabriquée qu'au moment de la prendre.
 const image=async()=>carteEn(carte,{en,story},true)
 async function telecharger(){
  const a=document.createElement('a');a.href=URL.createObjectURL(await image());a.download=fichier;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 async function share(){
  try{
   const file=new File([await image()],fichier,{type:'image/png'})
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
 return <section id="carte" className="studio" style={{'--accent':'#'+team[8],'--surAccent':texteSur(team[8])}}><div>
 <div className="kicker">{t('Carte de joueur','Player card')}</div><h2>{t('Ton nom sur le mur.','Your name on the wall.')}</h2>
 <p>{t('Écris ton pseudo : ta carte apparaît aux couleurs de ton club. La note dépend du pseudo et du club. Elle ne change pas d’un jour à l’autre.','Type your nickname and your card appears in your club colours. The rating comes from your nickname and club. It stays the same every day.')}</p>
 <form onSubmit={e=>{e.preventDefault();preview.current.scrollIntoView({block:'center'})}}>
 <fieldset disabled={busy}>
 <Champ large label={t('Nom ou pseudo','Name or nickname')} name="name" onChange={champ} required maxLength={26} placeholder="Kouamé" autoComplete="off"/>
 <Liste large label="Club" valeur={club} options={clubs} onChange={choisir} recherche={t('Club ou pays','Club or country')}/>
 <Liste label={t('Poste','Position')} valeur={fiche.role} onChange={choisirPoste} options={postes}/>
 <Nombre label={t('Numéro','Number')} name="number" min={1} max={99} valeur={fiche.number} onChange={choisirNumero} moins={t('Numéro précédent','Previous number')} plus={t('Numéro suivant','Next number')}/>
 <Liste ample label={t('Nationalité','Nationality')} valeur={pays} options={pays_} onChange={setNation} recherche={t('Chercher un pays','Search countries')}/>
 <Champ ample label={t('Ville (facultatif)','City (optional)')} name="city" onChange={champ} maxLength={32} placeholder="—" autoComplete="off"/>
 <button className="btn wide voir">{t('Voir ma carte','See my card')} <ArrowDown size={18}/></button>
 </fieldset></form>
 <small>{t('La carte est dessinée sur ton appareil.','Your card is drawn on your device.')}</small></div>
 <div className="previewCard" ref={preview}>
 <div className="formats" role="group" aria-label={t('Format de l’image','Image format')}>{[[false,t('Publication','Post')+' 4:5'],[true,'Story 9:16']].map(([v,nom])=><button key={nom} aria-pressed={story===v} onClick={()=>setStory(v)}>{nom}</button>)}</div>
 <div className="cadre"><canvas ref={toile} className={story?'story':undefined} role="img" aria-label={carte.name+' · '+team[2]+' · '+RARETES[rarete(carte.ovr)][+en]+' '+carte.ovr}/></div>
 {!name&&<small>{t('Exemple de carte : écris ton pseudo pour avoir la tienne.','Sample card: type your nickname to get yours.')}</small>}
 {dessinee&&name&&<>
 <div className="exports"><button onClick={telecharger}><Download size={18}/> PNG</button><button onClick={share}><Share2 size={18}/>{t('Partager','Share')}</button></div>
 {api&&confidentialite&&!sent&&<form onSubmit={apply} key={cle} className="apply">
 <label><input className="case" type="checkbox" required/><span>{t('J’autorise l’équipe à conserver ces informations pour étudier ma candidature. Ma présence dans le jeu n’est pas garantie.','I agree to the team storing these details to consider my application. Inclusion in the game is not guaranteed.')} <a href="#confidentialite">{t('Confidentialité','Privacy')}</a></span></label>
 <button disabled={busy} className="btn"><Send size={16}/>{t('Proposer ma carte au jeu','Submit my card')}</button></form>}</>}
 <div role="status">{status}</div></div></section>
}
export function Community({t,api}){
 const [status,setStatus]=useState(''),[busy,setBusy]=useState(false),[sujet,choisirSujet]=useState('suggestion'),[envoi,compter]=useState(0)
 async function send(e){
  e.preventDefault();const form=e.currentTarget
  setBusy(true);setStatus('')
  try{await submit('retours',Object.fromEntries(new FormData(form)),t);compter(n=>n+1);setStatus(t('Merci, ton retour est enregistré.','Thank you. Feedback saved.'))}
  catch(err){setStatus(failure(err,t))}finally{setBusy(false)}
 }
 return <section id="communaute" className="community">
 <div><div className="kicker">{t('Communauté','Community')}</div><h2>{t('Le jeu est en','The game is in')} <em>alpha.</em></h2>
 <p>{t('Les équipes, les animations et les règles évoluent encore. Dis-nous ce que tu aimerais voir changer.','Teams, animations and rules are still evolving. Tell us what you want to see change.')}</p>
 <Social/></div>
 {api&&<form onSubmit={send}><Liste name="category" label={t('Ton retour','Your feedback')} valeur={sujet} onChange={choisirSujet} options={['suggestion','critique','bug','autre'].map((k,j)=>({v:k,n:t(['Suggestion','Critique','Signaler un bug','Autre'][j],['Suggestion','Review','Report a bug','Other'][j])}))}/>
 <Champ key={envoi} label="Message" name="message" required minLength={5} maxLength={2000} lignes={5} placeholder={t('Décris ton idée ou ce qui s’est passé…','Describe your idea or what happened…')}/>
 <small>{t('Message privé enregistré par l’équipe. Évite les coordonnées personnelles.','Private message saved by the team. Leave out personal contact details.')}</small>
 <button className="btn" disabled={busy}><MessageSquare size={18}/>{t('Envoyer mon retour','Send feedback')}</button><div role="status">{status}</div></form>}
 </section>
}
